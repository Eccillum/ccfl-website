// Turns weekly Sleeper matchups into per-player season points and starts-versus-bench counts.
// Pure, so the website and the Cloud Functions compute it the same way.
import type { SleeperMatchup } from '../sleeper/types';
import type { Usage } from './engine';

/**
 * `weeks[seasonIndex]` is that season's list of weeks, each a list of matchups. Seasons are most recent first, so
 * index 0 lines up with the pricing weights. A week only counts as a start or a benching if the player scored.
 */
export function aggregateHistory(weeks: Array<Array<SleeperMatchup[] | undefined>>) {
  const points = new Map<string, Array<number | null>>();
  const usage = new Map<string, Array<Usage | null>>();
  /** Games played per season: weeks the player scored. Byes and injured weeks score nothing and are not games. */
  const games = new Map<string, Array<number | null>>();
  const n = weeks.length;
  weeks.forEach((season, si) => {
    const totals = new Map<string, number>();
    for (const week of season) {
      for (const m of week ?? []) {
        const starters = new Set(m.starters ?? []);
        for (const [pid, p] of Object.entries(m.players_points ?? {})) {
          totals.set(pid, (totals.get(pid) ?? 0) + p);
          if (p === 0) continue;
          const g = games.get(pid) ?? Array.from({ length: n }, () => null as number | null);
          g[si] = (g[si] ?? 0) + 1;
          games.set(pid, g);
          const row = usage.get(pid) ?? Array.from({ length: n }, () => null as Usage | null);
          const u = row[si] ?? { started: 0, benched: 0 };
          if (starters.has(pid)) u.started += 1;
          else u.benched += 1;
          row[si] = u;
          usage.set(pid, row);
        }
      }
    }
    for (const [pid, total] of totals) {
      const row = points.get(pid) ?? Array.from({ length: n }, () => null as number | null);
      row[si] = Math.round(total * 100) / 100;
      points.set(pid, row);
    }
  });
  return { points, usage, games };
}
