import { useQueries } from '@tanstack/react-query';
import { SEASONS, leagueIdForSeason } from '../../data/leagues';
import { useAllSeasonTeams } from '../../hooks/useSleeper';
import { sleeperApi } from '../../lib/sleeper/api';
import { buildLeagueGames, type LeagueGames, type SeasonInput } from './teamGames';

const WEEKS = Array.from({ length: 18 }, (_, i) => i + 1);

/** Weekly results for every configured season (past seasons are cached for the session). */
export function useLeagueGames(): { data?: LeagueGames; seasons?: SeasonInput[]; isLoading: boolean } {
  const all = useAllSeasonTeams();
  const jobs = SEASONS.flatMap(season => WEEKS.map(week => ({ season, week })));
  const results = useQueries({
    queries: jobs.map(({ season, week }) => {
      const id = leagueIdForSeason(season)!;
      return {
        queryKey: ['sleeper', 'matchups', id, week],
        queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.matchups(id, week, signal),
        staleTime: season === SEASONS[SEASONS.length - 1] ? 60_000 : 24 * 60 * 60_000,
      };
    }),
  });
  const meta = useQueries({
    queries: SEASONS.map(season => {
      const id = leagueIdForSeason(season)!;
      return {
        queryKey: ['sleeper', 'season-meta', id],
        queryFn: async ({ signal }: { signal: AbortSignal }) => {
          const [league, winners] = await Promise.all([sleeperApi.league(id, signal), sleeperApi.winnersBracket(id, signal)]);
          return { playoffStart: Number(league.settings?.playoff_week_start) || 15, winners: winners ?? [] };
        },
        staleTime: 60 * 60_000,
      };
    }),
  });
  const isLoading = all.isLoading || results.some(r => r.isLoading) || meta.some(r => r.isLoading);
  if (isLoading) return { isLoading };
  const seasons = all.seasons.map((s, i) => ({
    season: s.season,
    playoffStart: meta[i].data?.playoffStart ?? 15,
    winners: meta[i].data?.winners ?? [],
    teams: s.teams,
    weeks: WEEKS.map(w => results[jobs.findIndex(j => j.season === s.season && j.week === w)]?.data),
  }));
  return { data: buildLeagueGames(seasons), seasons, isLoading };
}
