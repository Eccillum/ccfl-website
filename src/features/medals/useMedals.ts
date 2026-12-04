import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { SEASONS, leagueIdForSeason } from '../../data/leagues';
import { useAllSeasonTeams, useCurrentLeague, usePlayers } from '../../hooks/useSleeper';
import { sleeperApi } from '../../lib/sleeper/api';
import { buildMedals, type Medal } from './derive';

const WEEKS = Array.from({ length: 18 }, (_, i) => i + 1);

/** Medal winners for every configured season. Shares the weekly matchup cache with the profile and records pages. */
export function useMedals(): { medals?: Medal[]; isLoading: boolean; error?: unknown } {
  const all = useAllSeasonTeams();
  const { season: curSeason, week: curWeek, seasonType, isLoading: stateLoading } = useCurrentLeague();
  const players = usePlayers();
  const jobs = SEASONS.flatMap(season => WEEKS.map(week => ({ season, week })));
  const matchups = useQueries({
    queries: jobs.map(({ season, week }) => {
      const id = leagueIdForSeason(season)!;
      return {
        queryKey: ['sleeper', 'matchups', id, week],
        queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.matchups(id, week, signal),
        staleTime: season === SEASONS[SEASONS.length - 1] ? 60_000 : 24 * 60 * 60_000,
      };
    }),
  });
  const rosters = useQueries({
    queries: SEASONS.map(season => {
      const id = leagueIdForSeason(season)!;
      return { queryKey: ['sleeper', 'rosters', id], queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.rosters(id, signal), staleTime: 60 * 60_000 };
    }),
  });
  const loading = all.isLoading || stateLoading || players.isLoading || matchups.some(q => q.isLoading) || rosters.some(q => q.isLoading);
  const error = all.error ?? players.error;
  const medals = useMemo(() => {
    if (loading || !players.data) return undefined;
    const live = seasonType === 'regular' || seasonType === 'post';
    return buildMedals(
      all.seasons.map((s, i) => {
        const provisional = live && s.season === curSeason;
        return {
          season: s.season,
          teams: s.teams,
          rosters: rosters[i].data ?? [],
          provisional,
          // Only finished weeks count: skip the active week and later in a season still being played.
          weeks: WEEKS.map(w => (provisional && w >= curWeek ? undefined : matchups[jobs.findIndex(j => j.season === s.season && j.week === w)]?.data)),
        };
      }),
      players.data,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, players.data, all.seasons, curSeason, curWeek, seasonType, ...rosters.map(r => r.data), ...matchups.map(q => q.dataUpdatedAt)]);
  return { medals, isLoading: loading, error };
}
