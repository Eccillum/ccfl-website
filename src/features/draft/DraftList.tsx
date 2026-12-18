import Box from '@mui/material/Box';
import type { Team } from '../../lib/league';
import type { SleeperDraftPick } from '../../lib/sleeper/types';
import { color, font, inkOn } from '../../theme/tokens';
import { DataHead, DataRow, EmptyState, TeamName } from '../../ui';
import { POS_COLOR, playerName, type PositionFilter } from './positions';

const COLS = '64px minmax(170px,1.8fr) 56px 56px minmax(150px,1.2fr)';

/** The same picks as a plain pick-by-pick list, grouped by round. */
export default function DraftList({ picks, teams, position }: { picks: SleeperDraftPick[]; teams: Team[]; position: PositionFilter }) {
  const byRoster = new Map(teams.map(t => [t.rosterId, t]));
  const shown = [...picks].filter(p => position === 'All' || p.metadata.position === position).sort((a, b) => a.pick_no - b.pick_no);
  if (shown.length === 0) return <EmptyState>No picks to show.</EmptyState>;
  const rounds = [...new Set(shown.map(p => p.round))];
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box sx={{ minWidth: 600 }}>
        <DataHead cols={COLS} labels={['Pick', 'Player', 'Pos', 'NFL', 'Drafted by']} />
        {rounds.map(r => (
          <Box key={r} sx={{ mb: 1.5 }}>
            <Box sx={{ fontFamily: font.display, color: color.gold, fontSize: 15, letterSpacing: '0.06em', my: 0.75 }}>ROUND {r}</Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {shown.filter(p => p.round === r).map(p => {
                const { first, last } = playerName(p.metadata);
                const t = byRoster.get(p.roster_id);
                const pos = p.metadata.position ?? '';
                return (
                  <DataRow key={p.pick_no} cols={COLS} sx={{ whiteSpace: 'nowrap' }}>
                    <Box sx={{ fontWeight: 800, color: color.gold }}>{r}.{String(p.draft_slot).padStart(2, '0')}</Box>
                    <Box sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis' }}>{`${first} ${last}`.trim() || 'Unknown'}</Box>
                    <Box><Box component="span" sx={{ fontSize: 11, fontWeight: 800, color: inkOn(POS_COLOR[pos] ?? color.line), background: POS_COLOR[pos] ?? color.line, borderRadius: 99, px: '8px', py: '2px' }}>{pos || '—'}</Box></Box>
                    <Box sx={{ color: color.muted, fontWeight: 700 }}>{p.metadata.team ?? '—'}</Box>
                    <Box sx={{ minWidth: 0 }}>{t ? <TeamName team={t} size={24} short link /> : '—'}</Box>
                  </DataRow>
                );
              })}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
