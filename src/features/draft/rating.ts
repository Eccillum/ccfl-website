import type { SleeperDraftPick } from '../../lib/sleeper/types';

export type RatedPick = { pick: SleeperDraftPick; season: string; rating: number; points: number };

/** Percentile rank (0 = lowest, 1 = highest) with ties sharing their average rank. */
function percentiles(values: number[]): number[] {
  const n = values.length;
  if (n < 2) return values.map(() => 0.5);
  const sorted = [...values].sort((a, b) => a - b);
  return values.map(v => {
    const lo = sorted.indexOf(v);
    const hi = sorted.lastIndexOf(v);
    return (lo + hi) / 2 / (n - 1);
  });
}

const SEASONS_COUNTED = 3; // a pick is judged on the draft season plus the next two

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * Pick grade out of 10: how a player's production compares with where he was taken.
 * Production is fantasy points over the first three seasons, measured against the median drafted player at the same position
 * (so a quarterback isn't graded against a running back), then ranked within that draft.
 * 5 means he produced about as expected for his slot; 10 is a late-round star; 0 is a top pick who did nothing.
 */
export function ratePicks(season: string, picks: SleeperDraftPick[], pointsBySeason: Map<string, Map<string, number>>): RatedPick[] {
  const seasons = [...pointsBySeason.keys()].filter(s => s >= season).sort().slice(0, SEASONS_COUNTED);
  const totals = picks.map(p => seasons.reduce((sum, s) => sum + (pointsBySeason.get(s)?.get(p.player_id) ?? 0), 0));
  if (totals.every(t => t === 0)) return []; // no games played yet: nothing to grade
  const byPos = new Map<string, number[]>();
  picks.forEach((p, i) => { const pos = p.metadata.position ?? ''; byPos.set(pos, [...(byPos.get(pos) ?? []), totals[i]]); });
  const base = new Map([...byPos].map(([pos, xs]) => [pos, xs.length >= 4 ? median(xs) : 0]));
  const over = picks.map((p, i) => totals[i] - (base.get(p.metadata.position ?? '') ?? 0));
  const prod = percentiles(over);
  const n = picks.length;
  return picks.map((pick, i) => {
    const slot = n > 1 ? 1 - i / (n - 1) : 0.5; // earlier pick = higher expectation
    const rating = Math.max(0, Math.min(10, 5 + 5 * (prod[i] - slot)));
    return { pick, season, rating: Math.round(rating * 10) / 10, points: totals[i] };
  });
}
