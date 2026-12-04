import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { SEASONS, leagueIdForSeason } from '../../data/leagues';
import type { RookieInfo } from '../../lib/cap/engine';
import { sleeperApi } from '../../lib/sleeper/api';
import { useSleeperPlayers } from './useCapLeague';

/**
 * Each player's league rookie-draft slot, from Sleeper's draft history. Only real NFL rookies of that class
 * count (a veteran taken from the pool in the same draft is not on a rookie deal). Latest draft wins.
 */
export function useRookieDrafts(currentSeason: number, teams: number) {
  const seasons = SEASONS.slice(-4);
  const queries = useQueries({
    queries: seasons.map(season => ({
      queryKey: ['sleeper', 'draft-picks', leagueIdForSeason(season)],
      staleTime: 60 * 60_000,
      queryFn: async ({ signal }: { signal: AbortSignal }) => {
        const drafts = await sleeperApi.drafts(leagueIdForSeason(season)!, signal);
        const picks = await Promise.all((drafts ?? []).filter(d => d.status === 'complete').map(d => sleeperApi.draftPicks(d.draft_id, signal)));
        return picks.flat();
      },
    })),
  });
  const players = useSleeperPlayers();
  const key = queries.map(q => q.dataUpdatedAt).join(',') + (players.data ? 'p' : '');

  const rookies = useMemo(() => {
    const out = new Map<string, RookieInfo>();
    if (!players.data) return out;
    seasons.forEach((season, i) => {
      for (const pick of queries[i].data ?? []) {
        const p = players.data!.get(pick.player_id);
        // An NFL rookie of that draft year has (current season - draft season) years of experience.
        if (!p || p.years_exp !== currentSeason - Number(season)) continue;
        out.set(pick.player_id, { draftSeason: Number(season), round: pick.round, pick: ((pick.pick_no - 1) % teams) + 1, overall: pick.pick_no });
      }
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, currentSeason, teams]);

  return { rookies, isLoading: queries.some(q => q.isLoading) };
}
