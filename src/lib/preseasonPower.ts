import type { SleeperPlayer, SleeperRoster, SleeperTransaction } from './sleeper/types';

const ELIGIBLE: Record<string, string[]> = {
  QB: ['QB'],
  RB: ['RB'],
  WR: ['WR'],
  TE: ['TE'],
  FLEX: ['RB', 'WR', 'TE'],
  SUPER_FLEX: ['QB', 'RB', 'WR', 'TE'],
};
const SLOT_ORDER = ['QB', 'RB', 'WR', 'TE', 'FLEX', 'SUPER_FLEX'];
const BENCH_COUNT = 6;
const BENCH_WEIGHT = 0.25;

/** Sleeper's overall player rank, turned into a value: rank 1 is about 98, rank 60 is 50, rank 300 is 17. */
const valueOf = (p: SleeperPlayer | undefined) => 100 / (1 + (p?.search_rank ?? 9_999_999) / 60);

/**
 * Rosters as they stood when the draft finished: today's rosters with every completed transaction after
 * `cutoff` undone, newest first (an add comes off the roster, a drop goes back on).
 */
export function rostersAtCutoff(rosters: SleeperRoster[], transactions: SleeperTransaction[], cutoff: number): Map<number, Set<string>> {
  const out = new Map<number, Set<string>>(rosters.map(r => [r.roster_id, new Set(r.players ?? [])]));
  transactions
    .filter(t => t.status === 'complete' && t.created > cutoff)
    .sort((a, b) => b.created - a.created)
    .forEach(t => {
      for (const [pid, rid] of Object.entries(t.adds ?? {})) out.get(rid)?.delete(pid);
      for (const [pid, rid] of Object.entries(t.drops ?? {})) out.get(rid)?.add(pid);
    });
  return out;
}

/** Roster strength: best lineup the league's starting slots allow, plus a quarter of the next few bench players. */
export function rosterStrength(ids: Iterable<string>, players: Record<string, SleeperPlayer>, rosterPositions: string[]): number {
  const pool = [...ids]
    .map(id => ({ pos: players[id]?.position ?? '', value: valueOf(players[id]) }))
    .sort((a, b) => b.value - a.value);
  const used = new Set<number>();
  let total = 0;
  const slots = rosterPositions.filter(s => s in ELIGIBLE).sort((a, b) => SLOT_ORDER.indexOf(a) - SLOT_ORDER.indexOf(b));
  for (const slot of slots) {
    const i = pool.findIndex((p, idx) => !used.has(idx) && ELIGIBLE[slot].includes(p.pos));
    if (i === -1) continue;
    used.add(i);
    total += pool[i].value;
  }
  const bench = pool.filter((_, idx) => !used.has(idx)).slice(0, BENCH_COUNT);
  return total + bench.reduce((a, p) => a + p.value, 0) * BENCH_WEIGHT;
}

/** rosterId -> 1-based preseason rank. */
export function preseasonRanks(rosters: Map<number, Set<string>>, players: Record<string, SleeperPlayer>, rosterPositions: string[]): Map<number, number> {
  const scored = [...rosters].map(([id, set]) => ({ id, score: rosterStrength(set, players, rosterPositions) })).sort((a, b) => b.score - a.score);
  return new Map(scored.map((s, i) => [s.id, i + 1]));
}
