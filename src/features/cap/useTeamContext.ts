import { useMemo } from 'react';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { winPct } from '../../lib/league';
import type { TeamContext } from './assessment';

/** How one team compares with the rest of the league this season, from public Sleeper data. */
export function useTeamContext(rosterId: number): TeamContext | undefined {
  const { leagueId } = useCurrentLeague();
  const q = useLeagueTeams(leagueId);
  return useMemo(() => {
    const data = q.data;
    const mine = data?.teams.find(t => t.rosterId === rosterId);
    if (!data || !mine) return undefined;
    const teams = data.teams;
    const rank = (list: typeof teams, by: (t: (typeof teams)[number]) => number) => [...list].sort((a, b) => by(b) - by(a)).findIndex(t => t.rosterId === rosterId) + 1;
    const division = teams.filter(t => t.division === mine.division);
    const movesOf = (id: number) => Number(data.rosters.find(r => r.roster_id === id)?.settings.total_moves ?? 0);
    const avgMoves = teams.reduce((a, t) => a + movesOf(t.rosterId), 0) / Math.max(1, teams.length);
    return {
      pointsRank: rank(teams, t => t.pointsFor), leagueSize: teams.length,
      divisionRank: rank(division, t => winPct(t) * 1000 + t.pointsFor / 1e4), divisionSize: division.length, division: mine.division,
      moves: movesOf(rosterId), avgMoves,
    };
  }, [q.data, rosterId]);
}
