import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';

/** Team name for a Sleeper roster number. */
export function useRosterNames() {
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId);
  return (rosterId: number) => teams.data?.teams.find(t => t.rosterId === rosterId)?.short ?? `Team ${rosterId}`;
}
