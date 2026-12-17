import Box from '@mui/material/Box';
import { useAuth } from '../../auth/AuthContext';
import { color, font } from '../../theme/tokens';

const TOOTH = 16;

/** A serrated edge: a row of triangles whose bases sit flush on the banner and whose points face outward. */
function edge(side: 'top' | 'bottom') {
  const from = side === 'top' ? '135deg' : '-45deg';
  const at = side === 'top' ? 'top' : 'bottom';
  return {
    content: '""', position: 'absolute', left: 0, right: 0, height: TOOTH / 2, [side]: -TOOTH / 2 + 1,
    background: `conic-gradient(from ${from} at ${at}, ${color.gold} 90deg, transparent 0)`,
    backgroundSize: `${TOOTH}px ${TOOTH / 2}px`, backgroundRepeat: 'round',
  } as const;
}

/** The same teeth down the left and right sides. */
function sideEdge(side: 'left' | 'right') {
  const from = side === 'left' ? '45deg' : '225deg';
  return {
    position: 'absolute', top: 0, bottom: 0, width: TOOTH / 2, [side]: -TOOTH / 2 + 1,
    background: `conic-gradient(from ${from} at ${side}, ${color.gold} 90deg, transparent 0)`,
    backgroundSize: `${TOOTH / 2}px ${TOOTH}px`, backgroundRepeat: 'round',
  } as const;
}

/** Each corner gets a small chamfer so the teeth on the two sides meet cleanly. */
const CORNERS = [
  { top: -TOOTH / 2 + 1, left: -TOOTH / 2 + 1, clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' },
  { top: -TOOTH / 2 + 1, right: -TOOTH / 2 + 1, clipPath: 'polygon(0 0, 100% 100%, 0 100%)' },
  { bottom: -TOOTH / 2 + 1, left: -TOOTH / 2 + 1, clipPath: 'polygon(0 0, 100% 0, 100% 100%)' },
  { bottom: -TOOTH / 2 + 1, right: -TOOTH / 2 + 1, clipPath: 'polygon(0 0, 100% 0, 0 100%)' },
] as const;

/** Home banner for CCFL Wrapped. Behind the Labs flag (the commissioner switches it on for themselves in Labs, or for a tester under Testers). A signed-in manager linked to a team lands on their own year; anyone else picks a team first. */
export default function WrappedBanner() {
  const { user, team, hasFlag } = useAuth();
  if (!hasFlag('wrapped')) return null;
  const handle = user ? team?.sleeperUsername : undefined;
  return (
    <Box
      component="a"
      href={handle ? `/wrapped/index.html?team=${encodeURIComponent(handle)}` : '/wrapped/index.html'}
      aria-label={handle ? 'Open CCFL Wrapped on your team' : 'Open CCFL Wrapped'}
      sx={{
        position: 'relative', display: 'flex', alignItems: 'center', gap: { xs: 1.5, md: 2.5 }, flexWrap: 'wrap',
        flexDirection: { xs: 'column', sm: 'row' }, textAlign: { xs: 'center', sm: 'left' },
        background: color.gold, color: color.ground, px: { xs: 2.5, md: 4 }, py: 2.25, mt: `${TOOTH}px`, mb: `${TOOTH + 8}px`, mx: `${TOOTH / 2}px`,
        transform: { sm: 'rotate(-0.6deg)' }, transition: 'transform .15s ease',
        '&::before': edge('top'), '&::after': edge('bottom'),
        '&:hover': { transform: 'rotate(0deg) scale(1.01)' },
      }}
    >
      <Box aria-hidden sx={sideEdge('left')} />
      <Box aria-hidden sx={sideEdge('right')} />
      {CORNERS.map((c, i) => <Box key={i} aria-hidden sx={{ position: 'absolute', width: TOOTH / 2, height: TOOTH / 2, background: color.gold, ...c }} />)}
      <Box aria-hidden sx={{ display: { xs: 'none', sm: 'block' }, fontSize: { sm: 34, md: 46 }, lineHeight: 1 }}>★</Box>
      <Box sx={{ flex: { sm: 1 }, minWidth: { sm: 200 } }}>
        <Box sx={{ fontFamily: font.display, fontSize: { xs: 11, sm: 13 }, letterSpacing: { xs: '0.14em', sm: '0.2em' }, textTransform: 'uppercase', opacity: 0.75 }}>New · Your season in a story</Box>
        <Box sx={{ fontFamily: font.display, fontSize: { xs: 'min(10vw, 44px)', sm: 38, md: 56 }, lineHeight: 0.95, my: { xs: 0.75, sm: 0 }, textTransform: 'uppercase' }}>CCFL Wrapped</Box>
        <Box sx={{ fontWeight: 700, mt: 0.5, fontSize: { xs: 14, sm: 16 }, lineHeight: 1.4, textWrap: 'balance' }}>The draft, the moves, your year and every team.</Box>
      </Box>
      <Box sx={{ background: color.ground, color: color.gold, fontFamily: font.display, fontSize: 20, letterSpacing: '0.08em', textTransform: 'uppercase', px: 2.5, py: 1, borderRadius: '999px', alignSelf: { xs: 'stretch', sm: 'center' } }}>
        {handle ? 'Watch yours ›' : 'Watch it ›'}
      </Box>
    </Box>
  );
}
