import { useState } from 'react';
import Box from '@mui/material/Box';
import { color } from '../../theme/tokens';
import { POS_COLOR } from './positions';

/** "1.01" style label: round, then the slot within that round. */

export function PosTag({ pos }: { pos?: string }) {
  return <Box component="span" sx={{ justifySelf: 'start', fontSize: 10, fontWeight: 800, color: color.ground, background: POS_COLOR[pos ?? ''] ?? color.muted, borderRadius: 99, px: '8px', py: '2px' }}>{pos || '—'}</Box>;
}

/** Sleeper's player headshot, falling back to a blank tile for defenses and unknown ids. */
export function Headshot({ id, size }: { id: string; size: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <Box sx={{ width: size, height: size, mx: 'auto', borderRadius: '14px', background: color.row, overflow: 'hidden', display: 'grid', placeItems: 'end center' }}>
      {!failed && <Box component="img" src={`https://sleepercdn.com/content/nfl/players/thumb/${id}.jpg`} alt="" loading="lazy" onError={() => setFailed(true)} sx={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
    </Box>
  );
}
