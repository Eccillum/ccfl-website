// Lineup accuracy: how many of the points a manager could have scored did they actually start? Each week the best
// possible lineup is built from everyone on the roster, and the manager's real starters are compared against it.
// Pure, so the website and the Cloud Functions agree.
import type { SleeperMatchup } from '../sleeper/types';

const ELIGIBLE: Record<string, string[]> = {
  QB: ['QB'], RB: ['RB'], WR: ['WR'], TE: ['TE'], K: ['K'], DEF: ['DEF'],
  FLEX: ['RB', 'WR', 'TE'], WRRB_FLEX: ['RB', 'WR'], REC_FLEX: ['WR', 'TE'], SUPER_FLEX: ['QB', 'RB', 'WR', 'TE'],
};

/** The most points a roster could have started, filling the narrowest slots first. */
export function optimalPoints(pool: Array<{ position: string; points: number }>, slots: string[]): number {
  const order = slots.filter(s => ELIGIBLE[s]).sort((a, b) => ELIGIBLE[a].length - ELIGIBLE[b].length);
  const left = [...pool].sort((a, b) => b.points - a.points);
  let total = 0;
  for (const slot of order) {
    const i = left.findIndex(p => ELIGIBLE[slot].includes(p.position));
    if (i >= 0) total += left.splice(i, 1)[0].points;
  }
  return total;
}

export type Accuracy = { actual: number; optimal: number };

/**
 * `weeks` is one season's weeks. Weeks with no points (not played yet) are skipped. Returns per season roster id.
 * `positions` maps a Sleeper player id to his position.
 */
export function seasonAccuracy(weeks: Array<SleeperMatchup[] | undefined>, positions: Map<string, string> | Record<string, string>, slots: string[]): Map<number, Accuracy> {
  const pos = (id: string) => (positions instanceof Map ? positions.get(id) : positions[id]);
  const out = new Map<number, Accuracy>();
  for (const week of weeks) {
    for (const m of week ?? []) {
      if (!m.starters?.length || !m.points) continue;
      const pool = Object.entries(m.players_points ?? {}).flatMap(([id, points]) => { const position = pos(id); return position ? [{ position, points }] : []; });
      const optimal = optimalPoints(pool, slots);
      const actual = (m.starters ?? []).reduce((a, id) => a + (m.players_points?.[id] ?? 0), 0);
      const row = out.get(m.roster_id) ?? { actual: 0, optimal: 0 };
      row.actual += actual; row.optimal += optimal;
      out.set(m.roster_id, row);
    }
  }
  return out;
}

export const accuracyRatio = (a?: Accuracy) => (a && a.optimal > 0 ? Math.min(1, a.actual / a.optimal) : null);
