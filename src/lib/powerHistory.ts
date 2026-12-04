import type { SleeperMatchup } from './sleeper/types';
import type { Team } from './league';

export type PowerWeek = { week: number; /** rosterId -> 1-based rank */ ranks: Map<number, number> };

/**
 * Week-by-week power rank, computed from real matchup results: 60% cumulative win percentage,
 * 40% cumulative points against the league's top scorer (same formula as powerRankings).
 * Weeks with no scoring yet are skipped.
 */
export function powerHistory(teams: Team[], weeks: Array<SleeperMatchup[] | undefined>): PowerWeek[] {
  const wins = new Map<number, number>();
  const games = new Map<number, number>();
  const pf = new Map<number, number>();
  teams.forEach(t => { wins.set(t.rosterId, 0); games.set(t.rosterId, 0); pf.set(t.rosterId, 0); });
  const out: PowerWeek[] = [];

  weeks.forEach((matchups, i) => {
    if (!matchups || !matchups.some(m => m.points > 0)) return;
    const byId = new Map<number, SleeperMatchup[]>();
    for (const m of matchups) {
      if (m.matchup_id == null) continue;
      byId.set(m.matchup_id, [...(byId.get(m.matchup_id) ?? []), m]);
    }
    for (const m of matchups) pf.set(m.roster_id, (pf.get(m.roster_id) ?? 0) + m.points);
    for (const pair of byId.values()) {
      if (pair.length !== 2) continue;
      const [a, b] = pair;
      games.set(a.roster_id, (games.get(a.roster_id) ?? 0) + 1);
      games.set(b.roster_id, (games.get(b.roster_id) ?? 0) + 1);
      if (a.points === b.points) {
        wins.set(a.roster_id, (wins.get(a.roster_id) ?? 0) + 0.5);
        wins.set(b.roster_id, (wins.get(b.roster_id) ?? 0) + 0.5);
      } else {
        const w = a.points > b.points ? a : b;
        wins.set(w.roster_id, (wins.get(w.roster_id) ?? 0) + 1);
      }
    }
    const maxPf = Math.max(1, ...teams.map(t => pf.get(t.rosterId) ?? 0));
    const scored = teams
      .map(t => {
        const g = games.get(t.rosterId) ?? 0;
        const wp = g ? (wins.get(t.rosterId) ?? 0) / g : 0;
        return { id: t.rosterId, score: wp * 0.6 + ((pf.get(t.rosterId) ?? 0) / maxPf) * 0.4 };
      })
      .sort((x, y) => y.score - x.score);
    out.push({ week: i + 1, ranks: new Map(scored.map((s, r) => [s.id, r + 1])) });
  });
  return out;
}
