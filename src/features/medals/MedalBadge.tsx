import { useId } from 'react';
import { color, font } from '../../theme/tokens';
import { MEDAL_COLOR, type MedalPosition } from './derive';

const LEAVES = Array.from({ length: 14 }, (_, i) => i);

/** One position medal: arched player name, laurel wreath, position coin and season. */
export default function MedalBadge({ position, player, year, provisional }: { position: MedalPosition; player: string; year: string; provisional?: boolean }) {
  const id = useId();
  const c = MEDAL_COLOR[position];
  const size = player.length > 16 ? 13 : player.length > 12 ? 15 : 18;
  const leaf = provisional ? color.line : color.green;
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={`${year} ${position}: ${player}`} style={{ width: '100%', display: 'block' }}>
      <defs><path id={id} d="M 28 92 A 72 72 0 0 1 172 92" /></defs>
      <rect x="4" y="4" width="192" height="192" rx="30" fill={color.ground} stroke={c} strokeWidth="6" />
      <text fontFamily={font.display} fontSize={size} fill={color.cream} letterSpacing="1.2" textAnchor="middle" style={{ textTransform: 'uppercase' }}>
        <textPath href={`#${id}`} startOffset="50%">{player}</textPath>
      </text>
      <path d="M92 50h16v30l-8 -6 -8 6z" fill={c} />
      {LEAVES.map(i => (
        <ellipse key={i} cx="100" cy="64" rx="4.5" ry="9" fill="none" stroke={leaf} strokeWidth="4" transform={`rotate(${i * (360 / LEAVES.length)} 100 106)`} />
      ))}
      <circle cx="100" cy="106" r="22" fill={color.gold} stroke={color.ground} strokeWidth="4" />
      <text x="100" y="114" textAnchor="middle" fontFamily={font.display} fontSize="21" fill={c}>{position}</text>
      <text x="100" y="181" textAnchor="middle" fontFamily={font.display} fontSize="26" fill={color.cream}>{year}</text>
    </svg>
  );
}
