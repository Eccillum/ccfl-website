import Box from '@mui/material/Box';
import { Link } from 'react-router-dom';
import type { ChampionEntry } from '../champions/useChampions';
import { record, type Team } from '../../lib/league';
import { color, font, hardShadow, outline } from '../../theme/tokens';
import { Icon, Pill, TeamAvatar } from '../../ui';

const CONFETTI = Array.from({ length: 34 }, (_, i) => ({
  left: `${(i * 29 + 7) % 100}%`,
  delay: `${((i * 37) % 60) / 10}s`,
  dur: `${6 + ((i * 13) % 5)}s`,
  size: 6 + ((i * 7) % 6),
  tint: [color.gold, color.red, color.blue, color.green, color.cream][i % 5],
  round: i % 3 === 0,
}));

const MOTION = {
  '@keyframes fall': { '0%': { transform: 'translateY(-20px) rotate(0deg)', opacity: 0 }, '8%': { opacity: 1 }, '100%': { transform: 'translateY(460px) rotate(540deg)', opacity: 0.9 } },
  '@keyframes spin': { to: { transform: 'translate(-50%, -50%) rotate(360deg)' } },
  '@keyframes bob': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-7px)' } },
  '@keyframes shine': { to: { backgroundPosition: '200% center' } },
  '@keyframes twinkle': { '0%,100%': { opacity: 0.2, transform: 'scale(.6)' }, '50%': { opacity: 1, transform: 'scale(1.15)' } },
  '@media (prefers-reduced-motion: reduce)': { '& *': { animation: 'none !important' } },
} as const;

const PLACES = [
  { place: 2, tint: '#C3C8D2', height: { xs: 92, md: 128 }, avatar: { xs: 58, md: 84 } },
  { place: 1, tint: color.gold, height: { xs: 132, md: 184 }, avatar: { xs: 74, md: 112 } },
  { place: 3, tint: '#C98A4B', height: { xs: 66, md: 92 }, avatar: { xs: 58, md: 84 } },
] as const;

function Step({ team, place, tint, height, avatar }: { team?: Team; place: number; tint: string; height: Record<string, number>; avatar: Record<string, number> }) {
  const first = place === 1;
  return (
    <Box sx={{ flex: first ? 1.25 : 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end' }}>
      {first && <Box sx={{ animation: 'bob 2.6s ease-in-out infinite', position: 'relative', zIndex: 1 }}><Icon name="cup" size={56} stroke={color.gold} /></Box>}
      {team && (
        <Box component={Link} to={`/managers/${team.id}`} sx={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textDecoration: 'none', color: 'inherit', mb: 1.25, maxWidth: 'none' }}>
          {first && [['-14%', '6%', 0], ['104%', '0%', 0.7], ['-6%', '58%', 1.3], ['100%', '52%', 0.35]].map(([l, t, d], i) => (
            <Box key={i} component="span" sx={{ position: 'absolute', left: l as string, top: t as string, color: color.gold, fontSize: 22, lineHeight: 1, animation: `twinkle 2.2s ease-in-out ${d}s infinite`, pointerEvents: 'none' }}>✦</Box>
          ))}
          <Box sx={{ display: { xs: 'none', md: 'block' }, border: first ? `4px solid ${color.gold}` : outline, borderRadius: '24px', overflow: 'hidden', boxShadow: first ? `0 0 0 4px ${color.ground}, 0 0 28px rgba(255,200,60,.45)` : 'none' }}><TeamAvatar team={team} size={avatar.md} radius={20} /></Box>
          <Box sx={{ display: { xs: 'block', md: 'none' }, border: first ? `3px solid ${color.gold}` : outline, borderRadius: '18px', overflow: 'hidden' }}><TeamAvatar team={team} size={avatar.xs} radius={14} /></Box>
          <Box sx={{ mt: 0.75, fontFamily: font.display, fontSize: first ? { xs: 15, md: 24 } : { xs: 12, md: 18 }, textTransform: 'uppercase', textAlign: 'center', lineHeight: 1.1, whiteSpace: 'nowrap' }}>{team.name}</Box>
          <Box sx={{ color: color.muted, fontWeight: 800, fontSize: { xs: 12, md: 14 }, mt: 0.25 }}>{record(team)}</Box>
        </Box>
      )}
      <Box sx={{ width: '100%', height, background: tint, color: color.ground, border: `2.5px solid ${color.black}`, borderBottom: 0, borderRadius: '16px 16px 0 0', boxShadow: hardShadow, backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,.35) 0, rgba(255,255,255,0) 40%, rgba(0,0,0,.12) 100%)', position: 'relative', zIndex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', pt: 1, fontFamily: font.display, fontSize: first ? { xs: 44, md: 64 } : { xs: 32, md: 44 }, lineHeight: 1 }}>{place}</Box>
    </Box>
  );
}

/** The finished season: a podium with the champion in the middle, second and third beside. Replaces the weekly matchups once the title is decided. */
export default function ChampionPodium({ entry }: { entry: ChampionEntry }) {
  const teams = { 1: entry.championTeam, 2: entry.secondTeam, 3: entry.thirdTeam } as const;
  return (
    <Box sx={{ ...MOTION, position: 'relative', overflow: 'hidden', background: `radial-gradient(ellipse at 50% 38%, rgba(255,200,60,.22) 0%, rgba(255,200,60,0) 62%), ${color.card}`, border: outline, borderRadius: '28px', boxShadow: hardShadow, px: { xs: 2, md: 4 }, pt: { xs: 3, md: 4 }, pb: { xs: 2.5, md: 3 }, mt: 1 }}>
      <Box aria-hidden sx={{ position: 'absolute', left: '50%', top: '58%', width: 900, height: 900, opacity: 0.16, pointerEvents: 'none', background: `repeating-conic-gradient(${color.gold} 0deg 9deg, transparent 9deg 24deg)`, WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 62%)', maskImage: 'radial-gradient(circle, #000 0%, transparent 62%)', animation: 'spin 60s linear infinite', transform: 'translate(-50%, -50%)' }} />
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {CONFETTI.map((c, i) => <Box key={i} sx={{ position: 'absolute', top: 0, left: c.left, width: c.size, height: c.round ? c.size : c.size * 1.6, borderRadius: c.round ? '50%' : '2px', background: c.tint, opacity: 0, animation: `fall ${c.dur} linear ${c.delay} infinite` }} />)}
      </Box>
      <Box sx={{ position: 'relative', textAlign: 'center', mb: 3 }}>
        <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.16em', color: color.muted, textTransform: 'uppercase' }}>{entry.year} season · final standings</Box>
        <Box sx={{ fontFamily: font.display, fontSize: { xs: 30, md: 46 }, textTransform: 'uppercase', lineHeight: 1.1, mt: 0.5, backgroundImage: `linear-gradient(90deg, ${color.gold} 0%, #FFF3B0 25%, ${color.gold} 50%, ${color.gold} 100%)`, backgroundSize: '200% auto', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', animation: 'shine 4s linear infinite' }}>Congratulations</Box>
        {entry.final && <Box sx={{ color: color.muted, fontWeight: 700, mt: 0.75 }}>Title game {entry.final}</Box>}
      </Box>
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'flex-end', gap: { xs: 1, md: 2 }, maxWidth: 900, mx: 'auto' }}>
        {PLACES.map(p => <Step key={p.place} team={teams[p.place]} {...p} />)}
      </Box>
      <Box sx={{ position: 'relative', textAlign: 'center', mt: 2.5 }}><Pill to="/champions">See all champions</Pill></Box>
    </Box>
  );
}
