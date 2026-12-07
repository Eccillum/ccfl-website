import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sleeperApi } from '../../lib/sleeper/api';
import { useCurrentLeague, useLeague } from '../../hooks/useSleeper';

export type Pick = { id: string; season: number; round: number; /** Roster that originally held it. */ from: number; owner: number };

const ordinal = (n: number) => (n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`);
export const pickLabel = (p: Pick, fromName?: string) => `${p.season} ${ordinal(p.round)}${fromName ? ` (${fromName})` : ''}`;

/** Every future draft pick in the league and who owns it now: everyone starts with their own, then Sleeper's traded picks override. */
export function useLeaguePicks(rosterIds: number[]) {
  const { leagueId, season } = useCurrentLeague();
  const leagueQ = useLeague(leagueId);
  const tradedQ = useQuery({ queryKey: ['sleeper', 'traded-picks', leagueId], enabled: !!leagueId, queryFn: ({ signal }) => sleeperApi.tradedPicks(leagueId, signal) });
  const rounds = Number(leagueQ.data?.settings.draft_rounds ?? 4) || 4;
  const key = rosterIds.join(',');
  const picks = useMemo(() => {
    const all = new Map<string, Pick>();
    for (let y = Number(season) + 1; y <= Number(season) + 3; y++)
      for (let r = 1; r <= rounds; r++)
        for (const id of rosterIds) all.set(`${y}-${r}-${id}`, { id: `${y}-${r}-${id}`, season: y, round: r, from: id, owner: id });
    for (const t of tradedQ.data ?? []) {
      const k = `${t.season}-${t.round}-${t.roster_id}`;
      const p = all.get(k);
      if (p) p.owner = t.owner_id;
    }
    return [...all.values()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tradedQ.data, season, rounds, key]);
  return { picks, isLoading: tradedQ.isLoading || leagueQ.isLoading };
}
