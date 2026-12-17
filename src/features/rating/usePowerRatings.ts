import { useNflState } from '../../hooks/useSleeper';
import type { SeasonInput } from '../profile/teamGames';
import { powerRatings, type RatingWeek, type SeasonRatings } from './elo';

/** Ratings by season from the loaded weekly scores; undefined until every week has arrived. */
export function usePowerRatings(seasons: SeasonInput[] | undefined): Map<string, SeasonRatings> | undefined {
  const { data: nfl } = useNflState();
  if (!nfl || !seasons || seasons.some(s => s.weeks.some(w => !w))) return undefined;
  return powerRatings(seasons.map(s => {
    // The week being played has partial scores, so it waits until Sleeper moves on. (Sleeper restarts
    // its week count in the NFL postseason, when every fantasy week is already over.)
    const finished = s.season === nfl.season && nfl.season_type === 'regular' ? Math.max(0, nfl.week - 1) : s.weeks.length;
    return { season: s.season, weeks: s.weeks.slice(0, Math.min(finished, 17)) as RatingWeek[] };
  }));
}
