import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  capHit,
  capRoom,
  capUsed,
  statusForSlot,
  type CapConfig,
  type Contract,
  type PlayerStatus,
  type Position,
  type RookieInfo,
  type RosterSlot,
} from '../../lib/cap/engine';
import type { Team } from '../../lib/league';
import { sleeperApi } from '../../lib/sleeper/api';
import type { SleeperPlayer } from '../../lib/sleeper/types';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { useCapConfig, useCapContracts } from './store';
import { useRookieDrafts } from './useRookieDrafts';

const POSITIONS = new Set(['QB', 'RB', 'WR', 'TE', 'K', 'DEF']);

/** Sleeper's full player database, trimmed to fantasy positions. It is large, so it is fetched once per visit. */
export function useSleeperPlayers() {
  return useQuery({
    queryKey: ['sleeper', 'players-trimmed'],
    staleTime: Infinity,
    gcTime: Infinity,
    queryFn: async ({ signal }) => {
      const all = await sleeperApi.players(signal);
      const out = new Map<string, SleeperPlayer>();
      for (const [id, p] of Object.entries(all)) if (p.position && POSITIONS.has(p.position)) out.set(id, p);
      return out;
    },
  });
}

export function playerHeadshot(id: string, position?: string | null): string {
  return position === 'DEF'
    ? `https://sleepercdn.com/images/team_logos/nfl/${id.toLowerCase()}.png`
    : `https://sleepercdn.com/content/nfl/players/thumb/${id}.jpg`;
}

export type RosterPlayer = {
  id: string;
  name: string;
  position: Position | string;
  nflTeam: string | null;
  age: number | null;
  yearsExp: number | null;
  /** Sleeper's injury designation (Questionable, Out, IR, Sus ...), if any. */
  injury: string | null;
  slot: RosterSlot;
  avatarUrl: string;
  contract?: Contract;
  /** League rookie-draft slot, when he is a rookie on a rookie-scale deal. */
  rookie?: RookieInfo;
  status: PlayerStatus;
  hit: number;
};

export type CapTeam = {
  team: Team;
  players: RosterPlayer[];
  withContract: number;
  used: number;
  room: number;
  irCount: number;
  taxiCount: number;
  over: boolean;
};

const SLOT_ORDER: Record<RosterSlot, number> = { starter: 0, bench: 1, ir: 2, taxi: 3 };
const POS_ORDER: Record<string, number> = { QB: 0, RB: 1, WR: 2, TE: 3, K: 4, DEF: 5 };

/** Live Sleeper rosters joined with the stored contracts and cap settings. */
/** Pass `scopeRosterId` for a manager: only that team is loaded, and only its contracts are read (all the rules allow). */
export function useCapLeague(scopeRosterId?: number) {
  const { leagueId, season } = useCurrentLeague();
  const teamsQ = useLeagueTeams(leagueId);
  const playersQ = useSleeperPlayers();
  const contractsQ = useCapContracts(scopeRosterId);
  const cfgQ = useCapConfig();
  const config: CapConfig = cfgQ.config;
  const rookieQ = useRookieDrafts(Number(season), config.rookie.teams);

  const teams = useMemo<CapTeam[]>(() => {
    if (!teamsQ.data || !playersQ.data || rookieQ.isLoading) return [];
    const contracts = contractsQ.data ?? new Map<string, Contract>();
    return teamsQ.data.rosters
      .filter(roster => scopeRosterId === undefined || roster.roster_id === scopeRosterId)
      .map(roster => {
        const team = teamsQ.data!.teams.find(t => t.rosterId === roster.roster_id)!;
        const ir = new Set(roster.reserve ?? []);
        const taxi = new Set(roster.taxi ?? []);
        const starters = new Set(roster.starters ?? []);
        const ids = [...new Set([...(roster.players ?? []), ...ir, ...taxi])];
        const players: RosterPlayer[] = ids.map(id => {
          const p = playersQ.data!.get(id);
          const slot: RosterSlot = ir.has(id) ? 'ir' : taxi.has(id) ? 'taxi' : starters.has(id) ? 'starter' : 'bench';
          const contract = contracts.get(id);
          const status = statusForSlot(slot);
          return {
            id,
            name: p ? (p.full_name ?? `${p.first_name} ${p.last_name}`) : `Player ${id}`,
            position: p?.position ?? '?',
            nflTeam: p?.team ?? null,
            age: p?.age ?? null,
            yearsExp: p?.years_exp ?? null,
            injury: p?.injury_status ?? null,
            slot,
            avatarUrl: playerHeadshot(id, p?.position),
            contract,
            rookie: contract?.rookie ?? rookieQ.rookies.get(id),
            status,
            hit: contract ? capHit(contract, status, config) : 0,
          };
        });
        players.sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] || (POS_ORDER[a.position] ?? 9) - (POS_ORDER[b.position] ?? 9) || a.name.localeCompare(b.name));
        const used = capUsed(players.map(p => p.hit), [], Number(season));
        return {
          team,
          players,
          withContract: players.filter(p => p.contract).length,
          used,
          room: capRoom(used, config),
          irCount: players.filter(p => p.slot === 'ir').length,
          taxiCount: players.filter(p => p.slot === 'taxi').length,
          over: used > config.cap,
        };
      })
      .sort((a, b) => a.team.name.localeCompare(b.team.name));
  }, [teamsQ.data, playersQ.data, contractsQ.data, rookieQ.rookies, rookieQ.isLoading, config, season, scopeRosterId]);

  /** Every player on any roster in the league (public Sleeper data), used to price players against the whole league. */
  const leaguePlayers = useMemo(() => {
    if (!teamsQ.data || !playersQ.data) return [];
    const ids = new Set(teamsQ.data.rosters.flatMap(r => [...(r.players ?? []), ...(r.reserve ?? []), ...(r.taxi ?? [])]));
    return [...ids].flatMap(id => {
      const p = playersQ.data!.get(id);
      return p?.position ? [{ id, position: p.position as Position }] : [];
    });
  }, [teamsQ.data, playersQ.data]);

  return {
    teams,
    leaguePlayers,
    config,
    season: Number(season),
    isLoading: teamsQ.isLoading || rookieQ.isLoading || playersQ.isLoading || contractsQ.isLoading || cfgQ.isLoading,
    error: teamsQ.error ?? playersQ.error ?? contractsQ.error ?? cfgQ.error,
  };
}
