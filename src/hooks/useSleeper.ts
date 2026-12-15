import { useQueries, useQuery } from '@tanstack/react-query';
import { LATEST_SEASON, SEASONS, leagueIdForSeason } from '../data/leagues';
import { buildTeams } from '../lib/league';
import { sleeperApi } from '../lib/sleeper/api';

const HOUR = 60 * 60_000;

/** NFL state (current season, week). */
export function useNflState() {
  return useQuery({
    queryKey: ['sleeper', 'state'],
    queryFn: ({ signal }) => sleeperApi.state(signal),
    staleTime: 5 * 60_000,
  });
}

/** Season/league the site shows by default. VITE_SLEEPER_LEAGUE_ID overrides the lookup. */
export function useCurrentLeague() {
  const { data: state, isLoading } = useNflState();
  const season = state?.season && leagueIdForSeason(state.season) ? state.season : LATEST_SEASON;
  const leagueId = import.meta.env.VITE_SLEEPER_LEAGUE_ID || leagueIdForSeason(season)!;
  return { season, leagueId, week: state?.display_week ?? 1, /** Sleeper's `week`: moves on to the next week as soon as the last games finish, while `display_week` waits a few days. */ doneThrough: state?.week ?? state?.display_week ?? 1, seasonType: state?.season_type, isLoading };
}

export function useLeague(leagueId?: string) {
  return useQuery({
    queryKey: ['sleeper', 'league', leagueId],
    queryFn: ({ signal }) => sleeperApi.league(leagueId!, signal),
    enabled: !!leagueId,
  });
}

async function fetchLeagueTeams(leagueId: string, signal?: AbortSignal) {
  const [league, users, rosters] = await Promise.all([
    sleeperApi.league(leagueId, signal),
    sleeperApi.users(leagueId, signal),
    sleeperApi.rosters(leagueId, signal),
  ]);
  return { league, users, rosters, teams: buildTeams(users, rosters) };
}

/** League + users + rosters joined into display-ready teams. */
export function useLeagueTeams(leagueId?: string) {
  return useQuery({
    queryKey: ['sleeper', 'teams', leagueId],
    enabled: !!leagueId,
    queryFn: ({ signal }) => fetchLeagueTeams(leagueId!, signal),
  });
}

/** Teams for every configured season (shares the cache with `useLeagueTeams`). Oldest season first. */
export function useAllSeasonTeams() {
  const results = useQueries({
    queries: SEASONS.map(season => ({
      queryKey: ['sleeper', 'teams', leagueIdForSeason(season)],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchLeagueTeams(leagueIdForSeason(season)!, signal),
    })),
  });
  return {
    isLoading: results.some(r => r.isLoading),
    error: results.find(r => r.error)?.error,
    seasons: SEASONS.map((season, i) => ({ season, teams: results[i].data?.teams ?? [] })),
  };
}

/** `live` refetches every 5 minutes (only while the tab is open) for the week being played. */
export function useMatchups(leagueId: string | undefined, week: number | undefined, live = false) {
  return useQuery({
    ...(live ? { refetchInterval: 300_000, staleTime: 120_000 } : {}),
    queryKey: ['sleeper', 'matchups', leagueId, week],
    queryFn: ({ signal }) => sleeperApi.matchups(leagueId!, week!, signal),
    enabled: !!leagueId && !!week,
  });
}

export function useTransactions(leagueId: string | undefined, week: number | undefined) {
  return useQuery({
    queryKey: ['sleeper', 'transactions', leagueId, week],
    queryFn: ({ signal }) => sleeperApi.transactions(leagueId!, week!, signal),
    enabled: !!leagueId && !!week,
  });
}

export function useBrackets(leagueId?: string) {
  return useQuery({
    queryKey: ['sleeper', 'brackets', leagueId],
    enabled: !!leagueId,
    queryFn: async ({ signal }) => {
      const [winners, losers] = await Promise.all([
        sleeperApi.winnersBracket(leagueId!, signal),
        sleeperApi.losersBracket(leagueId!, signal),
      ]);
      return { winners, losers };
    },
  });
}

/** All drafts for a league with their picks (one request per draft). */
export function useDrafts(leagueId?: string) {
  return useQuery({
    queryKey: ['sleeper', 'drafts', leagueId],
    enabled: !!leagueId,
    queryFn: async ({ signal }) => {
      const drafts = await sleeperApi.drafts(leagueId!, signal);
      return Promise.all(
        drafts.map(async draft => ({ draft, picks: await sleeperApi.draftPicks(draft.draft_id, signal) })),
      );
    },
  });
}

/** The full NFL player database (~5 MB). Fetched once per session, only by pages that need it. */
export function usePlayers() {
  return useQuery({
    queryKey: ['sleeper', 'players'],
    queryFn: ({ signal }) => sleeperApi.players(signal),
    staleTime: 12 * HOUR,
    gcTime: Infinity,
  });
}
