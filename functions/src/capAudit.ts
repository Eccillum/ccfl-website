// The public cap audit: an append-only, hash-chained log of every change to contracts and cap settings.
// It is written only by these functions, from Firestore triggers, so it records a change whoever made it: the admin
// tool, a Cloud Function (negotiation, option, restructure) or an edit in the Firebase console. Each entry carries the
// hash of the one before it, so changing or removing an old entry breaks every hash after it. A daily checkpoint saves
// the chain head and each team's committed salary, and posts the head to the league's Discord channel.
import { createHash } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, type DocumentData } from 'firebase-admin/firestore';
import { onDocumentWrittenWithAuthContext } from 'firebase-functions/v2/firestore';
import { mergeConfig } from '../../src/lib/cap/config';
import { salaryInSeason, type Contract } from '../../src/lib/cap/engine';
import { currentLeague } from './sleeper';

// One writer at a time, retried on failure: the chain is a single sequence, and a bulk import must not drop entries to contention.
const SERIAL = { maxInstances: 1, concurrency: 1, retry: true } as const;

const GENESIS = '0'.repeat(64);
const sha = (s: string) => createHash('sha256').update(s).digest('hex');

/** Drops bookkeeping fields so only real changes are recorded. */
const clean = (d?: DocumentData) => {
  if (!d) return null;
  const { updatedAt: _u, ...rest } = d;
  return rest;
};

async function actorOf(authType?: string, authId?: string) {
  if (!authId || authType === 'service_account' || authType === 'system' || authType === 'unknown' || authType === 'unauthenticated') {
    return { type: 'server', label: 'Server (Cloud Function or Firebase console)' };
  }
  try {
    const u = await getAuth().getUser(authId);
    return { type: 'user', label: u.email ?? authId };
  } catch {
    return { type: 'user', label: authId };
  }
}

type Entry = { kind: string; playerId?: string; playerName?: string; rosterId?: number; docId: string; before: unknown; after: unknown; actor: { type: string; label: string }; extra?: Record<string, unknown> };

/** Appends one entry to the chain. Idempotent per trigger event, so a retried delivery never doubles an entry. */
async function append(eventId: string, e: Entry) {
  const db = getFirestore();
  await db.runTransaction(async tx => {
    const seen = db.collection('capAuditEvents').doc(eventId);
    const headRef = db.collection('capAuditMeta').doc('head');
    const [s, h] = await Promise.all([tx.get(seen), tx.get(headRef)]);
    if (s.exists) return;
    const seq = ((h.data()?.seq as number | undefined) ?? 0) + 1;
    const prevHash = (h.data()?.hash as string | undefined) ?? GENESIS;
    const at = Date.now();
    const payload = JSON.stringify({ seq, at, kind: e.kind, docId: e.docId, playerId: e.playerId ?? null, playerName: e.playerName ?? null, rosterId: e.rosterId ?? null, actor: e.actor, before: e.before, after: e.after, ...(e.extra ?? {}) });
    const hash = sha(`${prevHash}\n${payload}`);
    tx.set(db.collection('capAudit').doc(String(seq).padStart(8, '0')), { seq, at, kind: e.kind, rosterId: e.rosterId ?? null, playerId: e.playerId ?? null, payload, prevHash, hash });
    tx.set(headRef, { seq, hash, at });
    tx.set(seen, { seq, at });
  });
}

async function playerName(playerId: string): Promise<string | undefined> {
  const snap = await getFirestore().collection('capMarket').doc('public').get();
  return (snap.data()?.players as Record<string, { name?: string }> | undefined)?.[playerId]?.name;
}

/** Every contract created, changed or removed. */
export const auditContracts = onDocumentWrittenWithAuthContext({ document: 'capContracts/{playerId}', memory: '256MiB', ...SERIAL }, async event => {
  const before = clean(event.data?.before.data());
  const after = clean(event.data?.after.data());
  if (JSON.stringify(before) === JSON.stringify(after)) return;
  const playerId = event.params.playerId;
  const c = (after ?? before) as Partial<Contract> | null;
  await append(event.id, {
    kind: !before ? 'contract-created' : !after ? 'contract-removed' : 'contract-changed',
    docId: playerId, playerId, playerName: await playerName(playerId), rosterId: typeof c?.rosterId === 'number' ? c.rosterId : undefined,
    before, after, actor: await actorOf(event.authType, event.authId),
  });
});

/** Every change to the cap settings (the cap, minimum salary, rookie scale, negotiation rules and the rest). */
export const auditCapConfig = onDocumentWrittenWithAuthContext({ document: 'capConfig/{docId}', memory: '256MiB', ...SERIAL }, async event => {
  const before = clean(event.data?.before.data());
  const after = clean(event.data?.after.data());
  if (JSON.stringify(before) === JSON.stringify(after)) return;
  await append(event.id, { kind: 'config-changed', docId: event.params.docId, before, after, actor: await actorOf(event.authType, event.authId) });
});

/** Player pricing refreshes. The prices stay private; the log keeps a fingerprint of them, so a later change to a price shows. */
export const auditMarket = onDocumentWrittenWithAuthContext({ document: 'capMarket/current', memory: '512MiB', ...SERIAL }, async event => {
  const a = event.data?.after.data() as { players?: Record<string, { salary?: number }>; updatedAt?: number } | undefined;
  if (!a?.players) return;
  const prices = Object.entries(a.players).sort(([x], [y]) => (x < y ? -1 : 1)).map(([id, p]) => `${id}:${p.salary ?? 0}`).join(',');
  await append(event.id, {
    kind: 'market-refreshed', docId: 'current', before: null, after: null, actor: await actorOf(event.authType, event.authId),
    extra: { playerCount: Object.keys(a.players).length, priceFingerprint: sha(prices) },
  });
});

/** Saves today's checkpoint: the chain head plus each team's committed salary, and returns a Discord message for it. */
export async function dailyCheckpoint(): Promise<string> {
  const db = getFirestore();
  const [head, contracts, cfgSnap, { season }] = await Promise.all([
    db.collection('capAuditMeta').doc('head').get(),
    db.collection('capContracts').get(),
    db.collection('capConfig').doc('current').get(),
    currentLeague(),
  ]);
  const cfg = mergeConfig(cfgSnap.exists ? cfgSnap.data() : undefined);
  const n = Number(season);
  const byRoster = new Map<number, { count: number; committed: number }>();
  for (const d of contracts.docs) {
    const c = d.data() as Contract;
    if (n < c.startSeason || n >= c.startSeason + c.years) continue;
    const t = byRoster.get(c.rosterId) ?? { count: 0, committed: 0 };
    t.count += 1;
    t.committed += salaryInSeason(c, n);
    byRoster.set(c.rosterId, t);
  }
  const seq = (head.data()?.seq as number | undefined) ?? 0;
  const hash = (head.data()?.hash as string | undefined) ?? GENESIS;
  const date = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  await db.collection('capAuditDaily').doc(date).set({
    date, season: n, cap: cfg.cap, seq, headHash: hash, at: Date.now(),
    teams: [...byRoster.entries()].sort(([a], [b]) => a - b).map(([rosterId, t]) => ({ rosterId, ...t })),
  });
  return `CCFL cap audit checkpoint, ${date}: ${seq} entries logged. Chain head ${hash}. Anyone can verify it at https://ccfl.football/contracts/audit`;
}
