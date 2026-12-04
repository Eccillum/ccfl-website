import Box from '@mui/material/Box';
import { SEASONS } from '../data/leagues';
import { Pill } from '../ui';

/** Row of season pills, newest first. */
export default function SeasonTabs({ value, onChange, seasons = SEASONS }: { value: string; onChange: (season: string) => void; seasons?: readonly string[] }) {
  return (
    <Box role="group" aria-label="Season" sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
      {[...seasons].reverse().map(s => (
        <Pill key={s} size="sm" active={s === value} aria-pressed={s === value} onClick={() => onChange(s)}>
          {s}
        </Pill>
      ))}
    </Box>
  );
}
