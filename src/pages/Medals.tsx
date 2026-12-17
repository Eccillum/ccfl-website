import { useMemo } from 'react';
import Box from '@mui/material/Box';
import MedalBadge from '../features/medals/MedalBadge';
import { MEDAL_COLOR, MEDAL_POSITIONS } from '../features/medals/derive';
import { useMedals } from '../features/medals/useMedals';
import { useAllSeasonTeams } from '../hooks/useSleeper';
import type { Team } from '../lib/league';
import { color, font } from '../theme/tokens';
import { EmptyState, ErrorState, Loading, TeamName } from '../ui';

export default function Medals() {
  const { medals, isLoading, error } = useMedals();
  const all = useAllSeasonTeams();

  const board = useMemo(() => {
    const franchises = new Map<string, Team>();
    for (const s of all.seasons) for (const t of s.teams) if (t.franchise) franchises.set(t.id, t);
    return [...franchises.values()]
      .map(team => ({ team, won: (medals ?? []).filter(m => !m.provisional && m.team?.id === team.id) }))
      .sort((a, b) => b.won.length - a.won.length || a.team.short.localeCompare(b.team.short));
  }, [all.seasons, medals]);
  const seasons = useMemo(() => [...new Set((medals ?? []).map(m => m.season))].sort((a, b) => Number(b) - Number(a)), [medals]);

  return (
    <>
      <Box sx={{ textAlign: 'center', mt: 1 }}>
        <Box sx={{ display: 'inline-block', px: { xs: 5, md: 9 }, py: 1.25, background: color.cream, color: color.ground, fontFamily: font.display, letterSpacing: '0.04em', fontSize: { xs: 30, md: 44 }, clipPath: 'polygon(0 0, 100% 0, 97% 50%, 100% 100%, 0 100%, 3% 50%)' }}>
          THE HARDWARE
        </Box>
      </Box>
      <Box sx={{ textAlign: 'center', color: color.muted, fontWeight: 600, fontSize: 13, mt: 2, mb: 1.5, maxWidth: 560, mx: 'auto' }}>
        Medals go to the managers who own the QB, RB, WR or TE with the most fantasy points at the end of the season.
      </Box>
      <Box sx={{ display: 'flex', gap: 1.25, justifyContent: 'center', mb: 3 }}>
        {MEDAL_POSITIONS.map(p => (
          <Box key={p} sx={{ background: MEDAL_COLOR[p], color: p === 'QB' ? color.cream : color.ground, borderRadius: 99, px: 2.25, py: 0.5, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em' }}>{p}</Box>
        ))}
      </Box>

      {error ? <ErrorState error={error} /> : isLoading || !medals ? <Loading label="Counting medals" /> : seasons.length === 0 ? <EmptyState>No medals yet.</EmptyState> : (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gridAutoFlow: { md: 'column' }, gridTemplateRows: { md: `repeat(${Math.ceil(board.length / 2)}, auto)` }, columnGap: 4, rowGap: 0.5 }}>
            {board.map(({ team, won }, i) => (
              <Box key={team.id} sx={{ display: 'grid', gridTemplateColumns: '24px minmax(0,1fr) auto', alignItems: 'center', gap: 1.25, py: 1.25, borderBottom: `2px dashed ${color.line}` }}>
                <Box sx={{ fontFamily: font.display, color: color.muted, fontSize: 15 }}>{i + 1}</Box>
                <Box sx={{ minWidth: 0 }}>
                  <TeamName team={team} size={28} short link />
                  <Box sx={{ display: 'flex', gap: '5px', mt: 0.5, ml: '40px' }} aria-hidden>
                    {Array.from({ length: Math.max(6, won.length) }, (_, d) => (
                      <Box key={d} sx={{ width: 8, height: 8, borderRadius: '50%', background: won[d] ? MEDAL_COLOR[won[d].position] : color.line }} />
                    ))}
                  </Box>
                </Box>
                <Box sx={{ textAlign: 'center', background: color.card2, borderRadius: '12px', px: 1.5, py: 0.5, minWidth: 64 }}>
                  <Box sx={{ fontFamily: font.display, fontSize: 22, lineHeight: 1.1, color: won.length ? color.cream : color.muted }}>{won.length}</Box>
                  <Box sx={{ fontSize: 8, fontWeight: 800, letterSpacing: '0.12em', color: color.muted }}>MEDALS</Box>
                </Box>
              </Box>
            ))}
          </Box>

          <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {seasons.map(season => {
              const list = medals.filter(m => m.season === season);
              const live = list.some(m => m.provisional);
              return (
                <Box key={season} sx={{ position: 'relative', background: color.ground, borderRadius: '24px', p: { xs: 1.5, md: 2.75 }, pt: { xs: 4, md: 4 } }}>
                  <Box sx={{ position: 'absolute', top: -16, left: '50%', transform: 'translateX(-50%)', background: color.card2, borderRadius: 99, px: 3, py: 0.5, fontFamily: font.display, fontSize: 22, whiteSpace: 'nowrap' }}>
                    {season}{live ? <Box component="span" sx={{ ml: 1, fontSize: 11, letterSpacing: '0.12em', color: color.gold }}>LEADING</Box> : null}
                  </Box>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: 'repeat(4, minmax(0,1fr))' }, gap: { xs: 1, sm: 2 } }}>
                    {MEDAL_POSITIONS.map(p => {
                      const m = list.find(x => x.position === p);
                      return (
                        <Box key={p} sx={{ textAlign: 'center', minWidth: 0, background: color.card, border: `1px solid ${color.line}`, borderRadius: '20px', px: 1, py: 2 }}>
                          {m ? <MedalBadge position={p} player={m.player} year={season} provisional={m.provisional} /> : null}
                          {m?.provisional && <Box sx={{ display: 'inline-block', mt: 1, background: color.gold, color: color.ground, borderRadius: 99, px: 1.25, py: '2px', fontSize: 10, fontWeight: 800, letterSpacing: '0.1em' }}>LEADING</Box>}
                          <Box sx={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.14em', color: color.muted, mt: 1 }}>MANAGER</Box>
                          <Box sx={{ fontFamily: font.display, fontSize: 15, textTransform: 'uppercase' }}>{m?.team?.short ?? '—'}</Box>
                          {m && <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted }}>{m.points.toFixed(1)} pts</Box>}
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              );
            })}
          </Box>
        </>
      )}
    </>
  );
}

