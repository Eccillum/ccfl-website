// Polls. The poll itself is a Firestore document; votes never are read by the browser: the Cloud Functions
// record them and hand back tallies only when the poll's rules allow it (see functions/src/polls.ts).
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, Timestamp, updateDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, fns } from '../../lib/firebase';

/** An official vote under Charter 1.6: a quorum of owners, then a share of the Yes + No ballots. */
export type LeagueVote = { quorum: number; threshold: number };
export type Outcome = { result: 'passed' | 'failed' | 'noquorum'; yes: number; no: number; abstain: number; share: number };
/** Pass levels from the Charter: two-thirds normally, three-quarters for scoring, payouts, dues and dissolving the league. */
export const VOTE_LEVELS = { standard: { label: 'Standard: two-thirds (67%)', threshold: 0.67 }, major: { label: 'Scoring, payouts, dues or dissolve: three-quarters (75%)', threshold: 0.75 } } as const;
export const LEAGUE_QUORUM = 9;
export const MIN_VOTE_HOURS = 72;
export const LEAGUE_OPTIONS = ['Yes', 'No', 'Abstain'];

export type PollOption = { id: string; label: string };
export type Poll = {
  id: string;
  question: string;
  options: PollOption[];
  deadline: Timestamp;
  anonymous: boolean;
  /** 'afterClose': owners see results once voting ends. 'live': they see them as votes come in. */
  showResults: 'afterClose' | 'live';
  closedAt?: Timestamp;
  leagueVote?: LeagueVote;
  createdAt?: Timestamp;
};
export type PollResults = {
  outcome?: Outcome;
  closed: boolean;
  visible: boolean;
  turnout: number;
  counts?: Record<string, number>;
  myVote?: string;
  voters?: Array<{ email: string; optionId: string }>;
};
export type NewPoll = { question: string; options: string[]; deadline: Date; anonymous: boolean; showResults: Poll['showResults']; leagueVote?: LeagueVote };

const requireDb = () => { if (!db) throw new Error('Firebase is not configured.'); return db; };

export const isPollClosed = (p: Poll, now = Date.now()) => !!p.closedAt || p.deadline.toMillis() <= now;

export async function listPolls(): Promise<Poll[]> {
  const snap = await getDocs(query(collection(requireDb(), 'polls'), orderBy('createdAt', 'desc')));
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Poll, 'id'>) }));
}

export async function createPoll(p: NewPoll): Promise<string> {
  // League votes use fixed ids so the server can tally them: yes, no, abstain.
  const options = p.leagueVote
    ? LEAGUE_OPTIONS.map(label => ({ id: label.toLowerCase(), label }))
    : p.options.map(o => o.trim()).filter(Boolean).map((label, i) => ({ id: `o${i + 1}`, label }));
  const ref = await addDoc(collection(requireDb(), 'polls'), {
    question: p.question.trim(),
    options,
    deadline: Timestamp.fromDate(p.deadline),
    anonymous: p.anonymous,
    showResults: p.showResults,
    ...(p.leagueVote ? { leagueVote: p.leagueVote } : {}),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export const closePoll = (id: string) => updateDoc(doc(requireDb(), 'polls', id), { closedAt: serverTimestamp() });
export const deletePoll = (id: string) => deleteDoc(doc(requireDb(), 'polls', id));

async function call<I, O>(name: string, data: I): Promise<O> {
  if (!fns) throw new Error('Firebase is not configured.');
  return (await httpsCallable<I, O>(fns, name)(data)).data;
}
export const castVote = (pollId: string, optionId: string) => call<{ pollId: string; optionId: string }, { ok: true }>('castPollVote', { pollId, optionId });
export const fetchResults = (pollId: string) => call<{ pollId: string }, PollResults>('getPollResults', { pollId });

/** Ready-made option sets for quick polls. */
export const POLL_TEMPLATES = {
  reaction: { question: 'What do you think of this move?', options: ['Love it', 'Fair', 'Hate it'] },
  yesNo: { question: '', options: ['Yes', 'No'] },
  /** One button, no tally that matters: the commissioner sees who has tapped it. */
  acknowledge: { question: '', options: ['I have read this and acknowledge it'] },
} as const;
