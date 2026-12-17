import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import MedalBadge from '../medals/MedalBadge';
import type { Medal } from '../medals/derive';

const MIN_SLOTS = 6;

/** One franchise's position medals, newest first. Empty slots show what is still to be won. */
export default function MedalsDialog({ team, medals, onClose }: { team: Team; medals: Medal[]; onClose: () => void }) {
  const sorted = [...medals].sort((a, b) => Number(b.season) - Number(a.season));
  const empties = Math.max(0, MIN_SLOTS - sorted.length);
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { background: color.card, color: color.cream, border: `2.5px solid ${color.line}`, borderRadius: '24px', backgroundImage: 'none', p: { xs: 2, sm: 3 } } } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: { xs: 26, sm: 32 }, textTransform: 'uppercase' }}>{team.short} medals</Box>
        <Box component="button" type="button" onClick={onClose} aria-label="Close" sx={{ all: 'unset', cursor: 'pointer', width: 32, height: 32, display: 'grid', placeItems: 'center', borderRadius: '50%', fontSize: 20, '&:hover': { background: color.row }, '&:focus-visible': { outline: `2px solid ${color.cream}` } }}>×</Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: { xs: 1.5, sm: 2 } }}>
        {sorted.map(m => <MedalBadge key={`${m.season}${m.position}`} position={m.position} player={m.player} year={m.season} />)}
        {Array.from({ length: empties }, (_, i) => <Box key={`e${i}`} sx={{ aspectRatio: '1', width: '100%', maxWidth: 150, mx: 'auto', borderRadius: '50%', border: `4px dashed ${color.line}`, opacity: 0.5 }} />)}
      </Box>
    </Dialog>
  );
}
