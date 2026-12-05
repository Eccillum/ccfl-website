import { createHmac, randomBytes } from 'node:crypto';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';

type Option = { id: string; label: string };
type Poll = { question: string; options: Option[]; deadline: Timestamp; anonymous: boolean; showResults: 'afterClose' | 'live'; closedAt?: Timestamp };

export type PollResults = {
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
  return { email, isCommissioner: boot || user?.role === 'commissioner' };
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
  const { email } = await caller(req);
  const { id, poll } = await loadPoll(req.data?.pollId);
  if (isClosed(poll)) throw new HttpsError('failed-precondition', 'This poll is closed.');
  const optionId = req.data?.optionId;
  if (!poll.options.some(o => o.id === optionId)) throw new HttpsError('invalid-argument', 'Pick one of the options.');
  const db = getFirestore();
  const key = poll.anonymous ? createHmac('sha256', await voteKey()).update(`${id}|${email}`).digest('hex').slice(0, 32) : email;
  const batch = db.batch();
  // The ballot records that this person voted; the vote records what. For anonymous polls nothing links the two.
  batch.set(db.collection('pollBallots').doc(`${id}__${email}`), { pollId: id, email, votedAt: Timestamp.now() });
  batch.set(db.collection('pollVotes').doc(`${id}__${key}`), { pollId: id, optionId, updatedAt: Timestamp.now(), ...(poll.anonymous ? {} : { email }) });
  await batch.commit();
  return { ok: true };
}

export async function pollResults(req: CallableRequest<{ pollId?: string }>): Promise<PollResults> {
  const { email, isCommissioner } = await caller(req);
  const { id, poll } = await loadPoll(req.data?.pollId);
  const db = getFirestore();
  const closed = isClosed(poll);
  const visible = isCommissioner || closed || poll.showResults === 'live';
  const [ballots, votes] = await Promise.all([
    db.collection('pollBallots').where('pollId', '==', id).get(),
    db.collection('pollVotes').where('pollId', '==', id).get(),
  ]);
  const out: PollResults = { closed, visible, turnout: ballots.size };
  if (poll.anonymous) {
    const key = createHmac('sha256', await voteKey()).update(`${id}|${email}`).digest('hex').slice(0, 32);
    out.myVote = votes.docs.find(d => d.id === `${id}__${key}`)?.data().optionId;
  } else {
    out.myVote = votes.docs.find(d => d.id === `${id}__${email}`)?.data().optionId;
  }
  if (visible) {
    const counts: Record<string, number> = Object.fromEntries(poll.options.map(o => [o.id, 0]));
    for (const v of votes.docs) { const o = v.data().optionId as string; if (o in counts) counts[o]++; }
    out.counts = counts;
    if (isCommissioner && !poll.anonymous) out.voters = votes.docs.map(v => ({ email: String(v.data().email), optionId: String(v.data().optionId) }));
  }
  return out;
}
