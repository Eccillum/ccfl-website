import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import { FRANCHISES } from '../../data/franchises';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { ErrorState, Loading } from '../../ui';
import { useChampions } from '../champions/useChampions';
import { useMedals } from '../medals/useMedals';
import { useRivalryHolders } from '../rivalry/useRivalryHolders';
import Cabinet from './Cabinet';
import MedalsDialog from './MedalsDialog';
import { initials, TINTS } from './shelf';

/** The same medals modal as the Trophy Room, opened from a profile. */
export function TeamMedalsModal({ team, onClose }: { team: Team; onClose: () => void }) {
  const { medals } = useMedals();
  return <MedalsDialog team={team} medals={(medals ?? []).filter(m => !m.provisional && m.team?.id === team.id)} onClose={onClose} />;
}

/** One team's trophy shelf (the Trophy Room cabinet) in a modal. */
export function TeamShelfModal({ team, onClose }: { team: Team; onClose: () => void }) {
  const champs = useChampions();
  const holders = useRivalryHolders();
  const { medals, isLoading, error } = useMedals();
  const idx = Math.max(0, FRANCHISES.findIndex(f => f.id === team.id));
  const titles = champs.items.filter(c => c.championTeam?.id === team.id).map(c => c.year);
  const runnerUps = champs.items.filter(c => c.secondTeam?.id === team.id).length;
  const mine = (medals ?? []).filter(m => !m.provisional && m.team?.id === team.id);
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { background: color.card, color: color.cream, border: `2.5px solid ${color.line}`, borderRadius: '24px', backgroundImage: 'none', p: { xs: 2, sm: 3 } } } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: { xs: 26, sm: 32 }, textTransform: 'uppercase' }}>{team.short} shelf</Box>
        <Box component="button" type="button" onClick={onClose} aria-label="Close" sx={{ all: 'unset', cursor: 'pointer', width: 32, height: 32, display: 'grid', placeItems: 'center', borderRadius: '50%', fontSize: 20, '&:hover': { background: color.row }, '&:focus-visible': { outline: `2px solid ${color.cream}` } }}>×</Box>
      </Box>
      {error ? <ErrorState error={error} /> : isLoading || champs.isLoading ? <Loading label="Polishing the trophies" /> : (
        <Cabinet team={team} titles={titles} runnerUps={runnerUps} medals={mine} jersey={initials(team)} tint={TINTS[idx % TINTS.length]} index={idx} rivalry={holders.get(team.id)} />
      )}
    </Dialog>
  );
}
