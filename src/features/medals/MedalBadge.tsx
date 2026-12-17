import { useId } from 'react';
import Box from '@mui/material/Box';
import { color, font } from '../../theme/tokens';
import type { MedalPosition } from './derive';

/** Disc gradient (light to dark), letter colour and full name for each position. */
const LOOK: Record<MedalPosition, { disc: [string, string, string]; ink: string; name: string }> = {
  QB: { disc: ['#ff7478', '#e03a3e', '#a51f27'], ink: '#fff', name: 'Quarterback' },
  RB: { disc: ['#7da1f5', '#4272db', '#2549a6'], ink: '#fff', name: 'Running back' },
  WR: { disc: ['#7af2bb', '#2fd48a', '#14935c'], ink: '#06241a', name: 'Wide receiver' },
  TE: { disc: ['#ffc47a', '#ff9f43', '#c46a12'], ink: '#2a1500', name: 'Tight end' },
};

/** Gold for a finished season, pewter while it is still being led. */
const GOLD = { rim: ['#fff1b0', '#e8b33a', '#b8791a', '#f7d77a'], edge: '#7a5412', leaf: '#7b5210', ink: '#6b470b' };
const PEWTER = { rim: ['#eef1f5', '#9aa3b0', '#5f6773', '#c8cfd9'], edge: '#4a515c', leaf: '#444b57', ink: '#444b57' };

const CX = 110;
const CY = 176;
const at = (deg: number, r: number) => [CX + r * Math.sin((deg * Math.PI) / 180), CY - r * Math.cos((deg * Math.PI) / 180)].map(n => n.toFixed(1));
/** The reeded edge: 72 points stepping in and out. */
const TEETH = Array.from({ length: 72 }, (_, i) => at(90 + i * 5, i % 2 ? 64 : 68).join(',')).join(' ');
/** Nine laurel leaves up each side. */
const LEAVES = [1, -1].flatMap(side => Array.from({ length: 9 }, (_, i) => {
  const deg = 42 + i * 13;
  const [x, y] = at(side * deg, 49);
  return { x, y, turn: side > 0 ? deg + 28 : 332 - deg };
}));

/** One position medal (no lanyard): the medallion, then the player and position under it. */
export default function MedalBadge({ position, player, year, provisional }: { position: MedalPosition; player: string; year: string; provisional?: boolean }) {
  const id = useId();
  const look = LOOK[position];
  const metal = provisional ? PEWTER : GOLD;
  return (
    <Box sx={{ textAlign: 'center', minWidth: 0 }}>
      <Box component="svg" viewBox="40 106 140 142" role="img" aria-label={`${year} ${position}: ${player}`} sx={{ width: '100%', maxWidth: 150, display: 'block', mx: 'auto', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.5))' }}>
        <defs>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
            {metal.rim.map((c, i) => <stop key={c} offset={[0, 0.35, 0.65, 1][i]} stopColor={c} />)}
          </linearGradient>
          <linearGradient id={`${id}face`} x1="1" y1="1" x2="0" y2="0">
            {metal.rim.slice(0, 3).map((c, i) => <stop key={c} offset={i / 2} stopColor={c} />)}
          </linearGradient>
          <radialGradient id={`${id}disc`} cx=".35" cy=".3" r=".85">
            {look.disc.map((c, i) => <stop key={c} offset={[0, 0.55, 1][i]} stopColor={c} />)}
          </radialGradient>
        </defs>
        <polygon points={TEETH} fill={`url(#${id}rim)`} stroke={metal.edge} />
        <circle cx={CX} cy={CY} r="58" fill={`url(#${id}face)`} stroke={metal.edge} strokeWidth="1.5" />
        {LEAVES.map(l => (
          <ellipse key={l.turn} cx={l.x} cy={l.y} rx="6.2" ry="2.7" transform={`rotate(${l.turn} ${l.x} ${l.y})`} fill={provisional ? 'none' : metal.leaf} stroke={provisional ? metal.leaf : 'none'} strokeWidth="1.2" opacity=".85" />
        ))}
        <polygon points="110,120.5 111.6,124.8 116.2,125 112.6,127.8 113.8,132.3 110,129.7 106.2,132.3 107.4,127.8 103.8,125 108.4,124.8" fill={metal.ink} />
        <text x={CX} y="229" textAnchor="middle" fontFamily={font.body} fontWeight="800" fontSize="11" letterSpacing="1" fill={metal.ink}>{year}</text>
        <circle cx={CX} cy={CY} r="36" fill={provisional ? '#262a33' : `url(#${id}disc)`} stroke={provisional ? look.disc[0] : metal.edge} strokeWidth="2" />
        <text x={CX} y="188" textAnchor="middle" fontFamily={font.display} fontSize="34" fill={provisional ? look.disc[0] : look.ink}>{position}</text>
        {!provisional && <path d="M62 150A50 50 0 0 1 100 128" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />}
      </Box>
      <Box sx={{ mt: 1.25, fontFamily: font.display, fontSize: { xs: 15, sm: 18 }, lineHeight: 1.15, color: color.cream, overflowWrap: 'anywhere' }}>{player}</Box>
      <Box sx={{ mt: 0.5, fontSize: 10, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: look.disc[0] }}>{look.name}</Box>
    </Box>
  );
}
