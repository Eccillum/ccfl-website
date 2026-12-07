import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { isFirebaseConfigured } from '../lib/firebase';
import { getManagerNames } from '../lib/store/collections';
import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';
import { FRANCHISES } from '../data/franchises';
import { useChampions } from '../features/champions/useChampions';
import { useMedals } from '../features/medals/useMedals';
import { useRivalryHolders } from '../features/rivalry/useRivalryHolders';
import Cabinet from '../features/trophy/Cabinet';
import MedalsDialog from '../features/trophy/MedalsDialog';
import { useAllSeasonTeams } from '../hooks/useSleeper';
import type { Team } from '../lib/league';
import { color, font } from '../theme/tokens';
import { ErrorState, Loading } from '../ui';

const ICON_BOX = { width: 48, height: 48, borderRadius: '12px', background: color.gold, border: '3px solid #0E0E10', boxShadow: '0 3px 0 #0E0E10', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform .15s', '&:hover': { transform: 'translateY(-2px)' } } as const;

function IconButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <Box component="button" type="button" onClick={onClick} aria-label={label} title={label} sx={{ all: 'unset', cursor: 'pointer', ...ICON_BOX, '&:focus-visible': { outline: '2px solid #fff', outlineOffset: 2 } }}>
      <svg width="30" height="30" viewBox="0 0 100 100" fill="none" stroke="#0E0E10" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
    </Box>
  );
}

function IconLink({ to, label, children }: { to: string; label: string; children: React.ReactNode }) {
  return (
    <Box component={RouterLink} to={to} aria-label={label} title={label} sx={{ width: 48, height: 48, borderRadius: '12px', background: color.gold, border: '3px solid #0E0E10', boxShadow: '0 3px 0 #0E0E10', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform .15s', '&:hover': { transform: 'translateY(-2px)' } }}>
      <svg width="30" height="30" viewBox="0 0 100 100" fill="none" stroke="#0E0E10" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
    </Box>
  );
}

export default function TrophyRoom() {
  const all = useAllSeasonTeams();
  const champs = useChampions();
  const { medals, isLoading: medalsLoading, error } = useMedals();
  const [openTeam, setOpenTeam] = useState<Team | null>(null);
  const holders = useRivalryHolders();
  const names = useQuery({ queryKey: ['managerNames'], queryFn: getManagerNames, enabled: isFirebaseConfigured, retry: false, staleTime: 5 * 60_000 });
  const who = (t: Team) => names.data?.get(t.rosterId) ?? t.short;

  const teams = useMemo(() => {
    const m = new Map<string, Team>();
    for (const s of all.seasons) for (const t of s.teams) if (t.franchise) m.set(t.id, t);
    return FRANCHISES.map(f => m.get(f.id)).filter((t): t is Team => !!t);
  }, [all.seasons]);

  return (
    <>
      <Box sx={{ textAlign: 'center', mt: 1, mb: 3 }}>
        <Box sx={{ display: 'inline-block', px: { xs: 5, md: 9 }, py: 1.25, background: color.cream, color: color.ground, fontFamily: font.display, letterSpacing: '0.06em', fontSize: { xs: 30, md: 46 }, clipPath: 'polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%)' }}>
          THE MANTEL
        </Box>
      </Box>
      {all.error || error ? <ErrorState error={all.error ?? error} /> : all.isLoading || champs.isLoading || medalsLoading ? <Loading label="Polishing the trophies" /> : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
          {teams.map(t => {
            const titles = champs.items.filter(c => c.championTeam?.id === t.id).map(c => c.year);
            const seconds = champs.items.filter(c => c.secondTeam?.id === t.id).map(c => c.year);
            const thirds = champs.items.filter(c => c.thirdTeam?.id === t.id).map(c => c.year);
            const mine = (medals ?? []).filter(m => !m.provisional && m.team?.id === t.id);
            return (
              <Box key={t.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#2A2B30', borderRadius: '14px', border: `3px solid ${color.gold}`, px: 2, py: 1.25, mb: 1.5 }}>
                  <Box component="span" sx={{ fontFamily: font.display, fontSize: { xs: 28, md: 32 }, lineHeight: 1.05, letterSpacing: '0.04em', textTransform: 'uppercase', color: color.cream, minWidth: 0, overflowWrap: 'anywhere' }}>{who(t)}</Box>
                  <Box sx={{ display: 'flex', gap: 1, flex: 'none', pl: 1 }}>
                    <IconLink to="/champions" label="Champions"><rect x="22" y="28" width="56" height="50" rx="6" /><path d="M22 44h56M36 20v14M64 20v14" /></IconLink>
                    <IconButton onClick={() => setOpenTeam(t)} label={`${t.short} medals`}><path d="M32 22h36v22a18 18 0 0 1-36 0zM32 30h-10c0 12 6 18 12 18M68 30h10c0 12-6 18-12 18M50 62v12M38 78h24" /></IconButton>
                    <IconLink to={`/profiles/${t.id}`} label="Profile"><circle cx="50" cy="40" r="16" /><path d="M24 80c4-18 48-18 52 0" /></IconLink>
                  </Box>
                </Box>
                <Box>
                  <Cabinet team={t} titles={titles} seconds={seconds} thirds={thirds} medals={mine} rivalry={holders.get(t.id)} />
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
      {openTeam && <MedalsDialog team={openTeam} medals={(medals ?? []).filter(m => !m.provisional && m.team?.id === openTeam.id)} onClose={() => setOpenTeam(null)} />}
    </>
  );
}

