import { useQueries } from '@tanstack/react-query';
import { SEASONS, leagueIdForSeason } from '../../data/leagues';
import { sleeperApi } from '../../lib/sleeper/api';
import type { SleeperDraft, SleeperDraftPick } from '../../lib/sleeper/types';

export type SeasonDraft = { draft: SleeperDraft; picks: SleeperDraftPick[] };

/** Every configured season's drafts. Shares the per-season cache with `useDrafts`. */
export function useAllDrafts(enabled = true) {
  const results = useQueries({
    queries: SEASONS.map(season => {
      const id = leagueIdForSeason(season)!;
      return {
        queryKey: ['sleeper', 'drafts', id],
        enabled,
        queryFn: async ({ signal }: { signal: AbortSignal }) => {
          const drafts = await sleeperApi.drafts(id, signal);
          return Promise.all(drafts.map(async draft => ({ draft, picks: await sleeperApi.draftPicks(draft.draft_id, signal) })));
        },
      };
    }),
  });
  return {
    isLoading: results.some(r => r.isLoading),
    error: results.find(r => r.error)?.error,
    seasons: SEASONS.map((season, i) => ({ season, drafts: (results[i].data ?? []) as SeasonDraft[] })),
  };
}
