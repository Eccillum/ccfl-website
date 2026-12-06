import { RIVALRIES_SEED, type Rivalry } from '../content';
import { useContent } from '../../hooks/useContent';
import { useAllSeasonTeams } from '../../hooks/useSleeper';
import { useLeagueGames } from '../profile/useLeagueGames';
import { findTeam } from './match';

export type HeldTrophy = { key: string; trophy: string };

/** Rivalry Week is Week 4. */
export const RIVALRY_WEEK = 4;

/**
 * Which team holds each rivalry trophy: the winner of the most recent Week 4 game between the pair.
 * Keyed by team (franchise) id. A pair with no Week 4 game on record has no holder yet.
 */
export function useRivalryHolders(): Map<string, HeldTrophy[]> {
  const { items } = useContent<Rivalry>('rivalries', RIVALRIES_SEED);
  const all = useAllSeasonTeams();
  const games = useLeagueGames();
  const out = new Map<string, HeldTrophy[]>();
  const teams = all.seasons[all.seasons.length - 1]?.teams ?? [];
  if (!games.data) return out;
  for (const r of items) {
    const ta = findTeam(teams, r.a);
    const tb = findTeam(teams, r.b);
    if (!ta || !tb) continue;
    const last = (games.data.byTeam.get(ta.id) ?? [])
      .filter(g => g.opp === tb.id && g.week === RIVALRY_WEEK && !g.playoff && g.pts !== g.oppPts)
      .sort((x, y) => Number(y.season) - Number(x.season))[0];
    if (!last) continue;
    const holder = last.pts > last.oppPts ? ta : tb;
    out.set(holder.id, [...(out.get(holder.id) ?? []), { key: r.id.replace('seed-', ''), trophy: r.trophy }]);
  }
  return out;
}
