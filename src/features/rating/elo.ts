import type { SleeperMatchup } from '../../lib/sleeper/types';

// The league's power rating: an Elo rating where each week's result is mostly how many teams you outscored.
export const RATING = {
  start: 1500,
  /** Most a rating can move is about half of this in an even week. */
  k: 60,
  /** Share of a week's result that comes from outscoring the field; the rest is the matchup itself. */
  fieldWeight: 0.75,
  /** How far every rating moves back to the start before a new season. */
  seasonReset: 0.4,
};

export type RatingWeek = SleeperMatchup[];
/** Rating after a season's last counted week, and how much that week moved it. Keyed by roster id. */
export type SeasonRatings = Map<number, { rating: number; change: number }>;

const chance = (mine: number, theirs: number) => 1 / (1 + 10 ** ((theirs - mine) / 400));
const outcome = (mine: number, theirs: number) => (mine > theirs ? 1 : mine < theirs ? 0 : 0.5);
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

/** Ratings at the end of each season, oldest first. Each season is its played weeks in order. */
export function powerRatings(
  seasons: Array<{ season: string; weeks: RatingWeek[] }>,
  /** Called going into each season and after each of its weeks, for drawing the history. */
  onPoint?: (season: string, week: number, ratings: ReadonlyMap<number, number>) => void,
): Map<string, SeasonRatings> {
  const ratings = new Map<number, number>();
  const bySeason = new Map<string, SeasonRatings>();
  seasons.forEach(({ season, weeks }, index) => {
    if (index > 0) for (const [id, r] of ratings) ratings.set(id, RATING.start + (r - RATING.start) * (1 - RATING.seasonReset));
    let changes = new Map<number, number>();
    let played = 0;
    onPoint?.(season, played, ratings);
    for (const week of weeks) {
      const scored = week.filter(m => m.points > 0);
      if (scored.length < 2) continue;
      for (const m of scored) if (!ratings.has(m.roster_id)) ratings.set(m.roster_id, RATING.start);
      // Every change is worked out from the ratings going into the week, then applied together.
      changes = new Map(scored.map(me => {
        const mine = ratings.get(me.roster_id)!;
        const others = scored.filter(o => o.roster_id !== me.roster_id);
        const rival = me.matchup_id == null ? undefined : others.find(o => o.matchup_id === me.matchup_id);
        const field = mean(others.map(o => outcome(me.points, o.points) - chance(mine, ratings.get(o.roster_id)!)));
        // A playoff bye has no matchup, so only the field share moves the rating.
        const head = rival ? outcome(me.points, rival.points) - chance(mine, ratings.get(rival.roster_id)!) : 0;
        return [me.roster_id, RATING.k * (RATING.fieldWeight * field + (1 - RATING.fieldWeight) * head)] as const;
      }));
      for (const [id, change] of changes) ratings.set(id, ratings.get(id)! + change);
      onPoint?.(season, ++played, ratings);
    }
    bySeason.set(season, new Map([...ratings].map(([id, rating]) => [id, { rating, change: changes.get(id) ?? 0 }])));
  });
  return bySeason;
}
