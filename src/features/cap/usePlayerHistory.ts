import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { SEASONS, leagueIdForSeason } from '../../data/leagues';
import { aggregateHistory } from '../../lib/cap/history';
import { sleeperApi } from '../../lib/sleeper/api';

const WEEKS = Array.from({ length: 17 }, (_, i) => i + 1);

/**
 * Fantasy points per player per season, from every weekly matchup of the league's recent seasons.
 * Shares its query keys with the rest of the site, so past seasons come from cache when already loaded.
 * Returns seasons most recent first, so index 0 lines up with the pricing weights.
 */
export function usePlayerHistory(count = 3) {
  const seasons = SEASONS.slice(-count).reverse();
  const jobs = seasons.flatMap(season => WEEKS.map(week => ({ season, week })));
  const results = useQueries({
    queries: jobs.map(({ season, week }) => {
      const id = leagueIdForSeason(season)!;
      return {
        queryKey: ['sleeper', 'matchups', id, week],
        queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.matchups(id, week, signal),
        staleTime: 24 * 60 * 60_000,
      };
    }),
  });
  const loaded = results.filter(r => !r.isLoading).length;
  const isLoading = results.some(r => r.isLoading);
  const key = results.map(r => r.dataUpdatedAt).join(',');

  const { points, usage, games } = useMemo(
    () => aggregateHistory(seasons.map(season => jobs.flatMap((job, ji) => (job.season === season ? [results[ji].data] : [])))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return { seasons, points, usage, games, isLoading, progress: `${loaded} / ${results.length}` };
}
