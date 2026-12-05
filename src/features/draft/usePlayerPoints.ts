import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { SEASONS, leagueIdForSeason } from '../../data/leagues';
import { sleeperApi } from '../../lib/sleeper/api';

const WEEKS = Array.from({ length: 18 }, (_, i) => i + 1);

/** season -> player id -> season fantasy points, from every weekly matchup. Shares the matchup cache with medals and records. */
export function usePlayerPoints(enabled: boolean) {
  const jobs = SEASONS.flatMap(season => WEEKS.map(week => ({ season, week })));
  const results = useQueries({
    queries: jobs.map(({ season, week }) => {
      const id = leagueIdForSeason(season)!;
      return {
        queryKey: ['sleeper', 'matchups', id, week],
        enabled,
        queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.matchups(id, week, signal),
        staleTime: season === SEASONS[SEASONS.length - 1] ? 60_000 : 24 * 60 * 60_000,
      };
    }),
  });
  const loading = enabled && results.some(r => r.isLoading);
  const stamp = results.map(r => r.dataUpdatedAt).join(',');
  const points = useMemo(() => {
    const out = new Map<string, Map<string, number>>();
    jobs.forEach((j, i) => {
      const season = out.get(j.season) ?? new Map<string, number>();
      for (const m of results[i].data ?? []) for (const [pid, pts] of Object.entries(m.players_points ?? {})) season.set(pid, (season.get(pid) ?? 0) + pts);
      out.set(j.season, season);
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stamp]);
  return { points, isLoading: loading };
}
