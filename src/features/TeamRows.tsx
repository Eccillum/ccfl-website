import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { color, font } from '../theme/tokens';
import type { Clinch } from '../lib/clinch';
import { record, type Team } from '../lib/league';
import ClinchMark from './standings/ClinchMark';
import { pct } from './format';
import type { SeedInfo } from '../lib/playoffs';
import { DataHead, DataRow, Tag, TeamName } from '../ui';


export function SeedTag({ info }: { info?: SeedInfo }) {
  if (!info) return null;
  // Keep the text mixed-case so "1st" and "2nd" read properly, and tight so team names still fit beside it.
  const fit = { textTransform: 'none', letterSpacing: '0.01em', whiteSpace: 'nowrap' } as const;
  if (info.bye) return <Tag tone="green" sx={fit}>{info.label}</Tag>;
  if (info.playoff) return <Tag tone="gold" sx={fit}>{info.label}</Tag>;
  return <Tag tone="cream" sx={{ ...fit, background: color.card2, color: color.muted }}>{info.label}</Tag>;
}

const COLS = '30px minmax(0,1fr) 54px 46px';
const PHONE_COLS = '18px minmax(0,1fr) 40px';

/** Compact conference table with the playoff cut line. */
export function ConferenceTable({ teams, playoffCount, marks }: { teams: Team[]; playoffCount: number; marks?: Map<string, Clinch[]> }) {
  const phone = useMediaQuery('(max-width:599.95px)');
  const cols = phone ? PHONE_COLS : COLS;
  return (
    <Box>
      <DataHead cols={cols} labels={phone ? ['#', 'Team', 'Rec'] : ['#', 'Team', 'Rec', 'Pct']} />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {teams.map((t, i) => (
          <Box key={t.id}>
            {i === playoffCount && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: color.green, fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', mb: '6px' }}>
                <Box sx={{ flex: 1, borderTop: `2px dashed ${color.green}` }} />
                PLAYOFF LINE
                <Box sx={{ flex: 1, borderTop: `2px dashed ${color.green}` }} />
              </Box>
            )}
            <DataRow cols={cols}>
              <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.gold }}>{i + 1}</Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}><ClinchMark mark={marks?.get(t.id)} /><TeamName team={t} size={28} short link /></Box>
              <Box sx={{ fontWeight: 800 }}>{record(t)}</Box>
              {!phone && <Box sx={{ color: color.muted, fontSize: 12 }}>{pct(t)}</Box>}
            </DataRow>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
