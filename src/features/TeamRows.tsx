import Box from '@mui/material/Box';
import { color, font } from '../theme/tokens';
import { record, type Team } from '../lib/league';
import { pct } from './format';
import type { SeedInfo } from '../lib/playoffs';
import { DataHead, DataRow, Tag, TeamName } from '../ui';


export function SeedTag({ info }: { info?: SeedInfo }) {
  if (!info) return null;
  if (info.bye) return <Tag tone="green">{info.label}</Tag>;
  if (info.playoff) return <Tag tone="gold">{info.label}</Tag>;
  return <Tag tone="cream" sx={{ background: color.card2, color: color.muted }}>{info.label}</Tag>;
}

const COLS = '30px minmax(0,1fr) 54px 46px';

/** Compact conference table with the playoff cut line. */
export function ConferenceTable({ teams, playoffCount }: { teams: Team[]; playoffCount: number }) {
  return (
    <Box>
      <DataHead cols={COLS} labels={['#', 'Team', 'Rec', 'Pct']} />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {teams.map((t, i) => (
          <Box key={t.id}>
            {i === playoffCount && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: color.green, fontSize: 10, fontWeight: 800, letterSpacing: '0.12em', mb: '6px' }}>
                <Box sx={{ flex: 1, borderTop: `2px dashed ${color.green}` }} />
                PLAYOFF LINE
                <Box sx={{ flex: 1, borderTop: `2px dashed ${color.green}` }} />
              </Box>
            )}
            <DataRow cols={COLS}>
              <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.gold }}>{i + 1}</Box>
              <TeamName team={t} size={28} short link />
              <Box sx={{ fontWeight: 800 }}>{record(t)}</Box>
              <Box sx={{ color: color.muted, fontSize: 12 }}>{pct(t)}</Box>
            </DataRow>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
