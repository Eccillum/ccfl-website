import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { db } from '../../lib/firebase';
import { formatMoney } from '../../lib/cap/engine';

// The public cap audit. Entries are written only by Cloud Functions (see functions/src/capAudit.ts). Each entry's hash is
// sha256(previous hash + "\n" + payload), so the whole log can be re-checked right here in the browser.

export type AuditDoc = { seq: number; at: number; kind: string; rosterId: number | null; playerId: string | null; payload: string; prevHash: string; hash: string };
export type AuditPayload = {
  seq: number; at: number; kind: string; docId: string; playerId: string | null; playerName: string | null; rosterId: number | null;
  actor: { type: string; label: string }; before: Record<string, unknown> | null; after: Record<string, unknown> | null;
  playerCount?: number; priceFingerprint?: string;
};
export type Checkpoint = { date: string; season: number; cap: number; seq: number; headHash: string; at: number; teams: Array<{ rosterId: number; count: number; committed: number }> };

export const GENESIS = '0'.repeat(64);
const requireDb = () => { if (!db) throw new Error('Firebase is not configured.'); return db; };

export const parsePayload = (d: AuditDoc): AuditPayload => JSON.parse(d.payload) as AuditPayload;

export const sha256 = async (s: string) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
};

export type Verification = { ok: boolean; checked: number; message: string; head?: string };

/** Re-checks the whole chain: numbering has no gaps, every entry points at the one before it, and every hash matches its contents. */
export async function verifyChain(): Promise<Verification> {
  const [snap, head] = await Promise.all([
    getDocs(query(collection(requireDb(), 'capAudit'), orderBy('seq', 'asc'))),
    getDoc(doc(requireDb(), 'capAuditMeta', 'head')),
  ]);
  let prev = GENESIS;
  let n = 0;
  for (const s of snap.docs) {
    const d = s.data() as AuditDoc;
    n += 1;
    if (d.seq !== n) return { ok: false, checked: n, message: `Entry ${n} is missing: the log jumps to #${d.seq}.` };
    if (d.prevHash !== prev) return { ok: false, checked: n, message: `Entry #${d.seq} does not link to the one before it.` };
    if ((await sha256(`${d.prevHash}\n${d.payload}`)) !== d.hash) return { ok: false, checked: n, message: `Entry #${d.seq} was altered: its contents no longer match its hash.` };
    prev = d.hash;
  }
  const h = head.data() as { seq: number; hash: string } | undefined;
  if (h && (h.seq !== n || h.hash !== prev)) return { ok: false, checked: n, message: `The log ends at #${n} but the recorded head is #${h.seq}. Entries are missing from the end.`, head: prev };
  return { ok: true, checked: n, message: n === 0 ? 'Nothing has been logged yet.' : `All ${n} entries check out. The chain is unbroken.`, head: prev };
}

const PAGE = 50;
export function useAuditPage(count: number) {
  return useQuery({
    queryKey: ['cap', 'audit', count],
    staleTime: 60_000,
    queryFn: async () => (await getDocs(query(collection(requireDb(), 'capAudit'), orderBy('seq', 'desc'), limit(count)))).docs.map(d => d.data() as AuditDoc),
  });
}
export const AUDIT_PAGE = PAGE;

export function useCheckpoints() {
  return useQuery({
    queryKey: ['cap', 'audit-daily'],
    staleTime: 5 * 60_000,
    queryFn: async () => (await getDocs(query(collection(requireDb(), 'capAuditDaily'), orderBy('date', 'desc'), limit(30)))).docs.map(d => d.data() as Checkpoint),
  });
}

const flat = (v: unknown, path = ''): Array<[string, unknown]> =>
  v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v).flatMap(([k, x]) => flat(x, path ? `${path}.${k}` : k)) : [[path, v]];

const MONEY = /(total|guaranteed|salary|cap|bonus|first|last)$/i;
const show = (path: string, v: unknown) => (v === undefined || v === null ? 'none' : typeof v === 'number' && MONEY.test(path) && Math.abs(v) >= 10_000 ? formatMoney(v) : Array.isArray(v) ? JSON.stringify(v) : String(v));
const nice = (path: string) => path.replace(/([A-Z])/g, ' $1').replace(/\./g, ' › ').toLowerCase();

/** Field-by-field changes between two versions. */
export function changes(before: Record<string, unknown> | null, after: Record<string, unknown> | null): Array<{ field: string; from: string; to: string }> {
  const b = new Map(flat(before ?? {}));
  const a = new Map(flat(after ?? {}));
  return [...new Set([...b.keys(), ...a.keys()])].filter(k => JSON.stringify(b.get(k)) !== JSON.stringify(a.get(k))).map(k => ({ field: nice(k), from: show(k, b.get(k)), to: show(k, a.get(k)) }));
}

export const KIND_LABEL: Record<string, string> = {
  'contract-created': 'Contract entered',
  'contract-changed': 'Contract changed',
  'contract-removed': 'Contract removed',
  'config-changed': 'Cap settings changed',
  'market-refreshed': 'Player pricing refreshed',
};

/** One plain sentence for an entry. */
export function summarize(p: AuditPayload, teamName: (rosterId: number) => string): string {
  const who = p.playerName ?? p.playerId ?? 'a player';
  const team = p.rosterId != null ? teamName(p.rosterId) : 'a team';
  const c = (p.after ?? p.before) as { total?: number; years?: number; guaranteed?: number } | null;
  const terms = c?.total ? `${formatMoney(c.total)} over ${c.years ?? '?'} yr${c.years === 1 ? '' : 's'}, ${formatMoney(c.guaranteed ?? 0)} guaranteed` : '';
  switch (p.kind) {
    case 'contract-created': return `${team}: ${who}, ${terms}`;
    case 'contract-removed': return `${team}: ${who}'s contract removed (${terms})`;
    case 'contract-changed': {
      const before = p.before as { rosterId?: number } | null;
      const moved = before && p.rosterId != null && before.rosterId !== p.rosterId ? ` (moved from ${teamName(before.rosterId!)})` : '';
      return `${team}: ${who} changed${moved}`;
    }
    case 'config-changed': return 'League cap settings were edited';
    case 'market-refreshed': return `Player pricing refreshed for ${p.playerCount ?? '?'} players (prices stay private; their fingerprint is recorded)`;
    default: return p.kind;
  }
}

export const csvOf = (rows: AuditDoc[], teamName: (r: number) => string) => {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return ['seq,date,kind,team,player,by,summary,hash,previous_hash', ...rows.map(d => {
    const p = parsePayload(d);
    return [d.seq, new Date(d.at).toISOString(), p.kind, p.rosterId != null ? q(teamName(p.rosterId)) : '', q(p.playerName ?? ''), q(p.actor.label), q(summarize(p, teamName)), d.hash, d.prevHash].join(',');
  })].join('\n');
};
