import { createHmac, randomBytes } from 'node:crypto';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';

type Option = { id: string; label: string };
/** An official vote under Charter 1.6: needs a quorum of owners, then a share of the Yes + No ballots (abstentions count toward quorum only). */
type LeagueVote = { quorum: number; threshold: number };
type Poll = { question: string; options: Option[]; deadline: Timestamp; anonymous: boolean; showResults: 'afterClose' | 'live'; closedAt?: Timestamp; leagueVote?: LeagueVote };

export type Outcome = { result: 'passed' | 'failed' | 'noquorum'; yes: number; no: number; abstain: number; share: number };

export type PollResults = {
  /** League votes only, and only once the poll has closed. */
  outcome?: Outcome;
  closed: boolean;
  /** Owners only see tallies once the poll is closed (or if the commissioner chose live results). */
  visible: boolean;
  turnout: number;
  counts?: Record<string, number>;
  myVote?: string;
  /** Commissioner only, and only for polls that are not anonymous. */
  voters?: Array<{ email: string; optionId: string }>;
};

async function caller(req: CallableRequest) {
  const email = req.auth?.token.email?.toLowerCase();
  if (!email) throw new HttpsError('unauthenticated', 'Sign in first.');
  const user = (await getFirestore().collection('approvedUsers').doc(email).get()).data();
  const boot = email === 'newt0nmatth3w@gmail.com';
  if (!user && !boot) throw new HttpsError('permission-denied', 'Only league members can use polls.');
  return { email, isCommissioner: boot || user?.role === 'commissioner', isManager: typeof user?.rosterId === 'number' && user.rosterId >= 0, rosterId: typeof user?.rosterId === 'number' ? user.rosterId : -1 };
}

async function loadPoll(pollId: unknown): Promise<{ id: string; poll: Poll }> {
  if (typeof pollId !== 'string' || !pollId) throw new HttpsError('invalid-argument', 'Missing poll.');
  const snap = await getFirestore().collection('polls').doc(pollId).get();
  if (!snap.exists) throw new HttpsError('not-found', 'That poll does not exist.');
  return { id: snap.id, poll: snap.data() as Poll };
}

const isClosed = (p: Poll) => !!p.closedAt || p.deadline.toMillis() <= Date.now();

/** Secret that makes anonymous vote ids unguessable. Lives in a collection no browser can read. */
async function voteKey(): Promise<string> {
  const ref = getFirestore().collection('pollSecrets').doc('key');
  const snap = await ref.get();
  if (snap.exists) return String(snap.data()?.value);
  const value = randomBytes(32).toString('hex');
  try { await ref.create({ value }); return value; } catch { return String((await ref.get()).data()?.value); }
}

export async function castVote(req: CallableRequest<{ pollId?: string; optionId?: string }>) {
  const { email, isManager, rosterId } = await caller(req);
  // Only managers (accounts linked to a team) vote, so a vote is one team's vote.
  if (!isManager) throw new HttpsError('permission-denied', 'Only team managers can vote.');
  const { id, poll } = await loadPoll(req.data?.pollId);
  if (isClosed(poll)) throw new HttpsError('failed-precondition', 'This poll is closed.');
  const optionId = req.data?.optionId;
  if (!poll.options.some(o => o.id === optionId)) throw new HttpsError('invalid-argument', 'Pick one of the options.');
  const db = getFirestore();
  // A vote is final, and each team votes once even if two accounts are linked to it.
  const prior = await db.collection('pollBallots').where('pollId', '==', id).where('rosterId', '==', rosterId).limit(1).get();
  if (!prior.empty || (await db.collection('pollBallots').doc(`${id}__${email}`).get()).exists) throw new HttpsError('already-exists', 'Your vote is already in. Votes are final.');
  const key = poll.anonymous ? createHmac('sha256', await voteKey()).update(`${id}|${email}`).digest('hex').slice(0, 32) : email;
  const batch = db.batch();
  // The ballot records that this person voted; the vote records what. For anonymous polls nothing links the two.
  batch.set(db.collection('pollBallots').doc(`${id}__${email}`), { pollId: id, email, rosterId, votedAt: Timestamp.now() });
  batch.set(db.collection('pollVotes').doc(`${id}__${key}`), { pollId: id, optionId, updatedAt: Timestamp.now(), ...(poll.anonymous ? {} : { email }) });
  await batch.commit();
  return { ok: true };
}

export async function pollResults(req: CallableRequest<{ pollId?: string }>): Promise<PollResults> {
  // Polls are public to watch. A visitor who is not signed in gets the same tallies a manager would, but no vote of their own.
  const signedIn = !!req.auth?.token.email;
  const who = signedIn ? await caller(req).catch(() => null) : null; // signed in but not approved: treated as a visitor
  const email = who?.email ?? '';
  const isCommissioner = who?.isCommissioner ?? false;
  const { id, poll } = await loadPoll(req.data?.pollId);
  const db = getFirestore();
  const closed = isClosed(poll);
  const visible = isCommissioner || closed || poll.showResults === 'live';
  const [ballots, votes] = await Promise.all([
    db.collection('pollBallots').where('pollId', '==', id).get(),
    db.collection('pollVotes').where('pollId', '==', id).get(),
  ]);
  const out: PollResults = { closed, visible, turnout: ballots.size };
  if (!email) {
    // Not signed in: no vote of their own to report.
  } else if (poll.anonymous) {
    const key = createHmac('sha256', await voteKey()).update(`${id}|${email}`).digest('hex').slice(0, 32);
    out.myVote = votes.docs.find(d => d.id === `${id}__${key}`)?.data().optionId;
  } else {
    out.myVote = votes.docs.find(d => d.id === `${id}__${email}`)?.data().optionId;
  }
  if (poll.leagueVote && closed) {
    const n = (o: string) => votes.docs.filter(v => v.data().optionId === o).length;
    const yes = n('yes'), no = n('no'), abstain = n('abstain');
    const share = yes + no > 0 ? yes / (yes + no) : 0;
    const result = ballots.size < poll.leagueVote.quorum ? 'noquorum' : share >= poll.leagueVote.threshold - 1e-9 && yes + no > 0 ? 'passed' : 'failed';
    out.outcome = { result, yes, no, abstain, share };
  }
  if (visible) {
    const counts: Record<string, number> = Object.fromEntries(poll.options.map(o => [o.id, 0]));
    for (const v of votes.docs) { const o = v.data().optionId as string; if (o in counts) counts[o]++; }
    out.counts = counts;
    if (isCommissioner && !poll.anonymous) out.voters = votes.docs.map(v => ({ email: String(v.data().email), optionId: String(v.data().optionId) }));
  }
  return out;
}
