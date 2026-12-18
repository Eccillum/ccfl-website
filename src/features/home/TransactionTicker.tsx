import { useMemo } from 'react';
import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { useQueries } from '@tanstack/react-query';
import { useCurrentLeague, useLeagueTeams, usePlayers } from '../../hooks/useSleeper';
import type { Team } from '../../lib/league';
import { sleeperApi } from '../../lib/sleeper/api';
import type { SleeperPlayer, SleeperTransaction } from '../../lib/sleeper/types';
import { color, font } from '../../theme/tokens';

const scroll = keyframes`from { transform: translateX(0); } to { transform: translateX(-50%); }`;

type Move = { sign: '+' | '−'; text: string };
type Item = { id: string; at: number; team: string; moves: Move[] };

const playerName = (players: Record<string, SleeperPlayer> | undefined, id: string) => {
  const p = players?.[id];
  return p ? (p.full_name || `${p.first_name} ${p.last_name}`) : id.length <= 4 ? `${id} D/ST` : 'Player';
};

/** One ticker entry per team involved: what it added and what it dropped or traded away. */
function itemsFor(tx: SleeperTransaction, byRoster: Map<number, Team>, players?: Record<string, SleeperPlayer>): Item[] {
  return tx.roster_ids.map(rid => {
    const moves: Move[] = [];
    for (const [pid, to] of Object.entries(tx.adds ?? {})) if (to === rid) moves.push({ sign: '+', text: playerName(players, pid) });
    for (const pick of tx.draft_picks ?? []) if (pick.owner_id === rid && pick.previous_owner_id !== rid) moves.push({ sign: '+', text: `${pick.season} round ${pick.round} pick` });
    for (const [pid, from] of Object.entries(tx.drops ?? {})) if (from === rid) moves.push({ sign: '−', text: playerName(players, pid) });
    for (const pick of tx.draft_picks ?? []) if (pick.previous_owner_id === rid && pick.owner_id !== rid) moves.push({ sign: '−', text: `${pick.season} round ${pick.round} pick` });
    return { id: `${tx.transaction_id}-${rid}`, at: tx.created, team: byRoster.get(rid)?.short ?? `Team ${rid}`, moves };
  }).filter(i => i.moves.length);
}

const day = (ms: number) => new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** Site-wide strip under the header: the league's latest adds, drops and trades. */
export default function SiteTicker() {
  const { leagueId, week } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId).data?.teams;
  return teams ? <TransactionTicker leagueId={leagueId} week={Math.max(week, 1)} teams={teams} /> : null;
}

function TransactionTicker({ leagueId, week, teams }: { leagueId?: string; week: number; teams: Team[] }) {
  const weeks = [...new Set([week, week - 1].map(w => Math.max(w, 1)))];
  const results = useQueries({
    queries: weeks.map(w => ({
      queryKey: ['sleeper', 'transactions', leagueId, w],
      queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.transactions(leagueId!, w, signal),
      enabled: !!leagueId,
      staleTime: 5 * 60_000,
    })),
  });
  const players = usePlayers();
  const all = results.flatMap(r => r.data ?? []);
  const loaded = results.every(r => !r.isLoading);

  const items = useMemo(() => {
    const byRoster = new Map(teams.map(t => [t.rosterId, t]));
    const done = all.filter(tx => tx.status === 'complete').sort((a, b) => b.created - a.created);
    // This week's moves; early in a week, when there are few, the end of last week fills in.
    const current = done.filter(tx => tx.leg === week);
    const list = current.length >= 6 ? current : done.slice(0, Math.max(current.length, 6));
    return list.slice(0, 30).flatMap(tx => itemsFor(tx, byRoster, players.data));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results.map(r => r.dataUpdatedAt).join(), teams, players.data, week]);

  if (!loaded || items.length === 0 || !players.data) return null;

  const strip = items.map(i => (
    <Box key={i.id} component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: '10px', pr: 4, whiteSpace: 'nowrap' }}>
      <Box component="span" sx={{ fontFamily: font.display, fontSize: 15, textTransform: 'uppercase', color: color.cream }}>{i.team}</Box>
      {i.moves.map((m, k) => (
        <Box key={k} component="span" sx={{ color: color.muted, fontSize: 14 }}>
          <Box component="span" sx={{ color: m.sign === '+' ? color.green : color.redText, fontWeight: 800, mr: '5px' }}>{m.sign}</Box>{m.text}
        </Box>
      ))}
      <Box component="span" sx={{ color: color.muted, fontSize: 12, opacity: 0.7 }}>{day(items.find(x => x.id === i.id)!.at)} •</Box>
    </Box>
  ));

  return (
    <Box aria-label="Latest transactions" sx={{ overflow: 'hidden', background: color.card2, borderRadius: 999, py: 1.1, mb: '28px', '&:hover > div': { animationPlayState: 'paused' } }}>
      <Box sx={{ display: 'inline-flex', width: 'max-content', animation: `${scroll} ${Math.max(40, items.length * 7)}s linear infinite`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}>
        <Box component="span" sx={{ display: 'inline-flex', pl: 2 }}>{strip}</Box>
        <Box component="span" aria-hidden sx={{ display: 'inline-flex', pl: 2 }}>{strip}</Box>
      </Box>
    </Box>
  );
}
