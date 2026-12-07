import { getFirestore, Timestamp } from 'firebase-admin/firestore';

// Posts "7 of 12 have voted, closes tomorrow" to the league's Discord channel through a channel webhook.
// Counts only: it never names who has or hasn't voted, and it never sends DMs.

type PollDoc = { question: string; deadline: Timestamp; closedAt?: Timestamp; remindedDay?: boolean; remindedNight?: boolean };

const HOUR = 3_600_000;
const SITE = 'https://ccfl.football/polls';

const when = (ms: number) => (ms <= 3 * HOUR ? 'closes tonight' : ms <= 24 * HOUR ? 'closes tomorrow' : 'closes soon');

async function post(webhook: string, content: string) {
  const res = await fetch(webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content, allowed_mentions: { parse: [] } }) });
  if (!res.ok) throw new Error(`Discord webhook failed (${res.status})`);
}

/** Runs hourly. Each open poll gets at most two reminders: about a day out, and a few hours out. */
export async function sendVoteReminders(webhook: string): Promise<number> {
  const db = getFirestore();
  const now = Date.now();
  const [polls, users] = await Promise.all([
    db.collection('polls').where('deadline', '>', Timestamp.fromMillis(now)).get(),
    db.collection('approvedUsers').get(),
  ]);
  // Only teams with a linked manager can vote, so those are the teams we wait on.
  const managers = new Set<number>();
  for (const u of users.docs) { const r = u.data().rosterId; if (typeof r === 'number' && r >= 0) managers.add(r); }
  if (managers.size === 0) return 0;

  let sent = 0;
  for (const p of polls.docs) {
    const poll = p.data() as PollDoc;
    if (poll.closedAt) continue;
    const left = poll.deadline.toMillis() - now;
    const night = left <= 3 * HOUR;
    const day = left <= 24 * HOUR;
    if (!day || (night ? poll.remindedNight : poll.remindedDay)) continue;
    const voted = new Set((await db.collection('pollBallots').where('pollId', '==', p.id).get()).docs.map(b => b.data().rosterId as number));
    const have = [...voted].filter(r => managers.has(r)).length;
    if (have < managers.size) {
      await post(webhook, `Vote reminder: ${have} of ${managers.size} have voted on "${poll.question}", ${when(left)}. Cast yours at ${SITE}`);
      sent++;
    }
    // A late reminder covers the earlier one too, so a poll created with a short window isn't pinged twice in a row.
    await p.ref.update(night ? { remindedDay: true, remindedNight: true } : { remindedDay: true });
  }
  return sent;
}
