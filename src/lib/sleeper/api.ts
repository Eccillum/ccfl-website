import { sleeperGet } from './client';
import type {
  SleeperBracketMatch,
  SleeperDraft,
  SleeperDraftPick,
  SleeperLeague,
  SleeperMatchup,
  SleeperPlayer,
  SleeperRoster,
  SleeperState,
  SleeperTransaction,
  SleeperUser,
} from './types';

export const sleeperApi = {
  state: (signal?: AbortSignal) => sleeperGet<SleeperState>('/state/nfl', signal),
  league: (id: string, signal?: AbortSignal) => sleeperGet<SleeperLeague>(`/league/${id}`, signal),
  users: (id: string, signal?: AbortSignal) => sleeperGet<SleeperUser[]>(`/league/${id}/users`, signal),
  rosters: (id: string, signal?: AbortSignal) => sleeperGet<SleeperRoster[]>(`/league/${id}/rosters`, signal),
  matchups: (id: string, week: number, signal?: AbortSignal) =>
    sleeperGet<SleeperMatchup[]>(`/league/${id}/matchups/${week}`, signal),
  transactions: (id: string, week: number, signal?: AbortSignal) =>
    sleeperGet<SleeperTransaction[]>(`/league/${id}/transactions/${week}`, signal),
  winnersBracket: (id: string, signal?: AbortSignal) =>
    sleeperGet<SleeperBracketMatch[]>(`/league/${id}/winners_bracket`, signal),
  losersBracket: (id: string, signal?: AbortSignal) =>
    sleeperGet<SleeperBracketMatch[]>(`/league/${id}/losers_bracket`, signal),
  drafts: (id: string, signal?: AbortSignal) => sleeperGet<SleeperDraft[]>(`/league/${id}/drafts`, signal),
  draftPicks: (draftId: string, signal?: AbortSignal) =>
    sleeperGet<SleeperDraftPick[]>(`/draft/${draftId}/picks`, signal),
  tradedPicks: (id: string, signal?: AbortSignal) =>
    sleeperGet<{ season: string; round: number; roster_id: number; owner_id: number }[]>(`/league/${id}/traded_picks`, signal),
  players: (signal?: AbortSignal) => sleeperGet<Record<string, SleeperPlayer>>('/players/nfl', signal),
};
