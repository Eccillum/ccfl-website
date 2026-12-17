import { useNflState } from '../../hooks/useSleeper';
import type { SeasonInput } from '../profile/teamGames';
import { RATING, powerRatings, type RatingWeek, type SeasonRatings } from './elo';

export type RatingHistory = { starts: Array<{ year: string; i: number }>; byRoster: Map<number, number[]> };

/** Ratings by season, and week by week, from the loaded scores; undefined until every week has arrived. */
export function usePowerRatings(seasons: SeasonInput[] | undefined): { bySeason: Map<string, SeasonRatings>; history: RatingHistory } | undefined {
  const { data: nfl } = useNflState();
  if (!nfl || !seasons || seasons.some(s => s.weeks.some(w => !w))) return undefined;
  const weekly = seasons.map(s => {
    // The week being played has partial scores, so it waits until Sleeper moves on. (Sleeper restarts
    // its week count in the NFL postseason, when every fantasy week is already over.)
    const finished = s.season === nfl.season && nfl.season_type === 'regular' ? Math.max(0, nfl.week - 1) : s.weeks.length;
    return { season: s.season, weeks: s.weeks.slice(0, Math.min(finished, 17)) as RatingWeek[] };
  });
  const points: Array<{ season: string; week: number; ratings: Map<number, number> }> = [];
  const bySeason = powerRatings(weekly, (season, week, ratings) => points.push({ season, week, ratings: new Map(ratings) }));
  const ids = [...(points[points.length - 1]?.ratings.keys() ?? [])];
  return {
    bySeason,
    history: {
      starts: points.flatMap((p, i) => (p.week === 0 ? [{ year: p.season, i }] : [])),
      byRoster: new Map(ids.map(id => [id, points.map(p => Math.round(p.ratings.get(id) ?? RATING.start))])),
    },
  };
}
