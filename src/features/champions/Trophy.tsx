import { color, font } from '../../theme/tokens';

const INK = '#4B4E5B';
const SHEEN = '#6F7383';
const DEEP = '#17181C';

/** The CCFL championship trophy: a football on a pillared column with a plaque on the base. */
export default function Trophy({ height = 280 }: { height?: number }) {
  return (
    <svg height={height} viewBox="0 0 160 280" role="img" aria-label="CCFL championship trophy" style={{ display: 'block', maxWidth: '100%' }}>
      {/* football */}
      <g>
        <ellipse cx="80" cy="46" rx="26" ry="40" fill={INK} />
        <path d="M62 24c6-8 30-8 36 0" fill="none" stroke={SHEEN} strokeWidth="3" strokeLinecap="round" />
        <path d="M80 14v62" stroke={SHEEN} strokeWidth="3" strokeLinecap="round" />
        <path d="M72 26h16M72 36h16M72 46h16M72 56h16" stroke={SHEEN} strokeWidth="3" strokeLinecap="round" />
        <path d="M66 16c-3 6-4 12-4 18" fill="none" stroke="#FFFFFF" strokeOpacity=".3" strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* neck */}
      <path d="M70 84h20l4 14H66z" fill={INK} />
      <rect x="62" y="96" width="36" height="8" rx="2" fill={INK} />
      <path d="M72 104h16l3 14H69z" fill={INK} />
      {/* pillars + window */}
      <rect x="40" y="116" width="80" height="12" rx="3" fill={INK} />
      <rect x="44" y="128" width="14" height="86" fill={INK} />
      <rect x="102" y="128" width="14" height="86" fill={INK} />
      <path d="M48 128v86M54 128v86M106 128v86M112 128v86" stroke={SHEEN} strokeWidth="1.5" />
      <rect x="68" y="128" width="24" height="86" fill={INK} />
      {/* base */}
      <rect x="36" y="214" width="88" height="10" rx="3" fill={INK} />
      <path d="M30 224h100l6 16H24z" fill={INK} />
      <rect x="36" y="228" width="88" height="22" rx="4" fill={DEEP} />
      <text x="80" y="244" textAnchor="middle" fontFamily={font.display} fontSize="15" letterSpacing="1.5" fill={color.gold}>CHAMPION</text>
      <rect x="20" y="252" width="120" height="14" rx="3" fill={INK} />
      <rect x="14" y="266" width="132" height="10" rx="3" fill={INK} />
    </svg>
  );
}
