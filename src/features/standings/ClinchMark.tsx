import Box from '@mui/material/Box';
import type { Clinch } from '../../lib/clinch';
import { color, font } from '../../theme/tokens';

const TONE: Record<Clinch, string> = { '*': color.gold, z: color.green, y: color.blueText, x: color.cream, e: color.redText };

/** The little letters before a team name: z, y, x, * or e (a team can carry both z and *). */
export default function ClinchMark({ mark }: { mark?: Clinch | Clinch[] }) {
  const marks = mark === undefined ? [] : Array.isArray(mark) ? mark : [mark];
  return (
    <Box component="span" title={marks.join(' ')} sx={{ display: 'inline-flex', justifyContent: 'center', gap: '1px', width: 28, flex: 'none', fontFamily: font.display, fontSize: 17, lineHeight: 1 }}>
      {marks.map(m => <Box key={m} component="span" sx={{ color: TONE[m] }}>{m}</Box>)}
    </Box>
  );
}
