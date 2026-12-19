import type { SeasonInput } from '../profile/teamGames';
import type { SleeperMatchup } from '../../lib/sleeper/types';

export type Rec = { w: number; l: number; t: number };
export const emptyRec = (): Rec => ({ w: 0, l: 0, t: 0 });
const add = (a: Rec, b: Rec): Rec => ({ w: a.w + b.w, l: a.l + b.l, t: a.t + b.t });
const cmp = (mine: number, theirs: number): Rec => ({ w: mine > theirs ? 1 : 0, l: mine < theirs ? 1 : 0, t: mine === theirs ? 1 : 0 });

/** "7-6", or "7-6-1" when there was a tie. */
export const fmtRec = (r?: Rec) => (r ? `${r.w}-${r.l}${r.t ? `-${r.t}` : ''}` : '–');

export type LuckTeam = { id: string; rosterId: number };
export type LuckColumn = { key: string; label: string };

export type ScheduleLuck = {
  /** Team ids that appear in the tables (the league's own franchises). */
  teamIds: string[];
  /** Columns of the all-play table: weeks for one season, seasons for all-time. */
  columns: LuckColumn[];
  /** teamId -> column key -> record against the whole league that week or season. */
  allPlay: Map<string, Map<string, Rec>>;
  allPlayTotal: Map<string, Rec>;
  /** teamId -> schedule owner's id -> that team's results played against that schedule. The diagonal is the real record. */
  swap: Map<string, Map<string, Rec>>;
  /** teamId -> column key -> record against that week's league median score (a win means scoring above it). */
  median: Map<string, Map<string, Rec>>;
  medianTotal: Map<string, Rec>;
  /** teamId -> column key -> the real head-to-head result, and the real record in total. */
  actual: Map<string, Map<string, Rec>>;
  actualTotal: Map<string, Rec>;
  /** Week number -> the league's median score that week (one season only). */
  medianScore: Map<string, number>;
};

const medianOf = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

/** Regular-season weeks with a finished result for every team. A week still being played is left out. */
function playedWeeks(s: SeasonInput, live?: number) {
  const out: Array<{ week: number; ms: SleeperMatchup[] }> = [];
  for (let w = 1; w < s.playoffStart; w++) {
    if (live === w) continue;
    const ms = (s.weeks[w - 1] ?? []).filter(m => m.points > 0);
    if (ms.length >= 2) out.push({ week: w, ms });
  }
  return out;
}

/**
 * Two ways to take luck out of a season: each week's record against every other team (all-play), and each team's scores
 * replayed against every other team's schedule. `season` is one season, or undefined for every season added together.
 */
export function scheduleLuck(seasons: SeasonInput[], season: string | undefined, liveSeason?: { season: string; week: number }): ScheduleLuck {
  const chosen = season ? seasons.filter(s => s.season === season) : seasons;
  const ids = new Set<string>();
  const columns: LuckColumn[] = [];
  const allPlay = new Map<string, Map<string, Rec>>();
  const allPlayTotal = new Map<string, Rec>();
  const swap = new Map<string, Map<string, Rec>>();
  const median = new Map<string, Map<string, Rec>>();
  const medianTotal = new Map<string, Rec>();
  const actual = new Map<string, Map<string, Rec>>();
  const actualTotal = new Map<string, Rec>();
  const medianScore = new Map<string, number>();
  const bump = <K>(map: Map<string, Map<K & string, Rec>>, row: string, col: K & string, r: Rec) => {
    const inner = map.get(row) ?? new Map<K & string, Rec>();
    inner.set(col, add(inner.get(col) ?? emptyRec(), r));
    map.set(row, inner);
  };

  for (const s of chosen) {
    const idOf = new Map(s.teams.filter(t => t.franchise).map(t => [t.rosterId, t.id] as const));
    for (const id of idOf.values()) ids.add(id);
    const weeks = playedWeeks(s, liveSeason?.season === s.season ? liveSeason.week : undefined);
    if (season === undefined && weeks.length) columns.push({ key: s.season, label: s.season });
    for (const { week, ms } of weeks) {
      const key = season === undefined ? s.season : String(week);
      const med = medianOf(ms.map(m => m.points));
      if (season !== undefined) medianScore.set(key, med);
      if (season !== undefined) columns.push({ key, label: String(week) });
      for (const me of ms) {
        const id = idOf.get(me.roster_id);
        if (!id) continue;
        // All-play: this week against every other team.
        let rec = emptyRec();
        for (const o of ms) if (o !== me) rec = add(rec, cmp(me.points, o.points));
        bump(allPlay, id, key, rec);
        allPlayTotal.set(id, add(allPlayTotal.get(id) ?? emptyRec(), rec));
        const vsMedian = cmp(me.points, med);
        bump(median, id, key, vsMedian);
        medianTotal.set(id, add(medianTotal.get(id) ?? emptyRec(), vsMedian));
        const foe = me.matchup_id == null ? undefined : ms.find(o => o.matchup_id === me.matchup_id && o.roster_id !== me.roster_id);
        if (foe) {
          const real = cmp(me.points, foe.points);
          bump(actual, id, key, real);
          actualTotal.set(id, add(actualTotal.get(id) ?? emptyRec(), real));
        }
        // Schedule swap: my score against whoever each other team faced this week.
        for (const sched of ms) {
          const owner = idOf.get(sched.roster_id);
          if (!owner || sched.matchup_id == null) continue;
          const opp = ms.find(o => o.matchup_id === sched.matchup_id && o.roster_id !== sched.roster_id);
          if (!opp) continue;
          // In the weeks that schedule's owner played me there is no one to face, so I am measured against the week's median score.
          const theirs = opp.roster_id === me.roster_id ? med : opp.points;
          bump(swap, id, owner, cmp(me.points, theirs));
        }
      }
    }
  }
  return { teamIds: [...ids], columns, allPlay, allPlayTotal, swap, median, medianTotal, actual, actualTotal, medianScore };
}
