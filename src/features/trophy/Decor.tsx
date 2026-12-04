import type { ReactNode } from 'react';
import { color, font } from '../../theme/tokens';

const INK = '#0E0E10';
const S = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const };

/** Shelf knick-knacks, each drawn centered on x=0 with its base at y=0 (about 70 units tall at most). */
const ITEMS: Array<() => ReactNode> = [
  () => ( // retro TV
    <g>
      <rect x="-34" y="-48" width="68" height="48" rx="5" fill="#B9B6AE" {...S} />
      <rect x="-28" y="-42" width="42" height="34" rx="3" fill="#111418" {...S} />
      <path d="M-24 -16l9-12 8 6 9-10 8 14" fill="none" stroke={color.green} strokeWidth="2.5" />
      <circle cx="24" cy="-34" r="3.5" fill="#6B6B6B" {...S} /><circle cx="24" cy="-22" r="3.5" fill="#6B6B6B" {...S} />
    </g>
  ),
  () => ( // pennant
    <g>
      <rect x="-28" y="-72" width="5" height="72" fill="#6B4A2B" {...S} />
      <path d="M-23 -70L36 -54-23 -38z" fill={color.red} {...S} />
      <path d="M-14 -58l20 4-20 4" fill="none" stroke={color.cream} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  () => ( // red cups
    <g>
      {[-24, 0, 24].map(x => <path key={x} d={`M${x - 10} 0l-3-30h26l-3 30z`} fill={color.red} {...S} />)}
      <path d="M-10 -30l-3-22h26l-3 22z" fill="#F2F2F2" {...S} />
    </g>
  ),
  () => ( // lava lamp
    <g>
      <path d="M-14 0l3-10h22l3 10z" fill="#2B2D33" {...S} />
      <path d="M-9-10l-4-50h26l-4 50z" fill="#FF7A59" fillOpacity=".85" {...S} />
      <ellipse cy="-30" rx="5" ry="8" fill="#FFC93C" /><circle cy="-48" r="4" fill="#FFC93C" />
      <path d="M-6-60h12l-2-10h-8z" fill="#2B2D33" {...S} />
    </g>
  ),
  () => ( // bottles
    <g>
      {[[-22, '#2E8B57'], [0, '#3E6FD1'], [22, '#8A5A2B']].map(([x, c]) => (
        <g key={String(x)} transform={`translate(${x} 0)`}>
          <path d="M-7 0v-34l4-8v-14h6v14l4 8v34z" fill={String(c)} {...S} />
          <rect x="-7" y="-24" width="14" height="12" fill={color.cream} stroke={INK} strokeWidth="2" />
        </g>
      ))}
    </g>
  ),
  () => ( // plant
    <g>
      <path d="M-16 0l3-26h26l3 26z" fill="#C8643C" {...S} />
      <path d="M0-26c-20-6-22-34-8-44 6 16 10 28 8 44zM0-26c20-6 22-34 8-44-6 16-10 28-8 44z" fill={color.green} {...S} />
      <path d="M0-26c-2-16 0-30 0-44" stroke={INK} strokeWidth="2.5" fill="none" />
    </g>
  ),
  () => ( // flat book stack
    <g>
      <rect x="-30" y="-12" width="60" height="12" fill="#B2402E" {...S} />
      <rect x="-26" y="-24" width="54" height="12" fill="#1F4E5C" {...S} />
      <rect x="-32" y="-36" width="58" height="12" fill="#C9A24A" {...S} />
      <rect x="-24" y="-48" width="48" height="12" fill="#3E6FD1" {...S} />
    </g>
  ),
  () => ( // helmet
    <g>
      <path d="M-30 0v-18a30 30 0 0 1 56-14l8 6v26l-10 4v-8h-24l-6 4z" fill={color.red} {...S} />
      <path d="M12-22h22M12-12h22" stroke={color.cream} strokeWidth="3" />
      <circle cx="-4" cy="-18" r="4" fill={color.cream} stroke={INK} strokeWidth="2" />
    </g>
  ),
  () => ( // piggy bank
    <g>
      <ellipse cy="-22" rx="30" ry="22" fill="#F58FB3" {...S} />
      <path d="M-14-40l-2-12 10 6zM16-40l2-12-10 6z" fill="#F58FB3" {...S} />
      <circle cx="24" cy="-24" r="2.5" fill={INK} />
      <path d="M-14 0v-6M14 0v-6" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M-8-42h14" stroke={INK} strokeWidth="3" />
    </g>
  ),
  () => ( // cowboy hat
    <g>
      <path d="M-36-8c10 8 62 8 72 0-4-6-10-8-14-8l-3-22c-10-6-28-6-38 0l-3 22c-4 0-10 2-14 8z" fill="#A9733F" {...S} />
      <path d="M-18-18h36" stroke={INK} strokeWidth="3" />
    </g>
  ),
  () => ( // beer cans
    <g>
      {[-20, 0, 20].map((x, i) => (
        <g key={x}>
          <rect x={x - 9} y={-34 - (i === 1 ? 0 : 0)} width="18" height="34" rx="3" fill="#C9CDD4" {...S} />
          <rect x={x - 9} y="-24" width="18" height="10" fill={i === 1 ? color.red : color.blue} stroke={INK} strokeWidth="2" />
        </g>
      ))}
      <rect x="-9" y="-70" width="18" height="34" rx="3" fill="#C9CDD4" {...S} />
    </g>
  ),
  () => ( // game console + controller
    <g>
      <rect x="-14" y="-62" width="28" height="62" rx="4" fill="#23252B" {...S} />
      <path d="M-8-52h16" stroke={color.blue} strokeWidth="3" />
      <path d="M22-6c0-10 8-14 20-14s20 4 20 14c0 6-4 8-8 4l-4-4h-16l-4 4c-4 4-8 2-8-4z" fill="#2B2D33" {...S} transform="translate(-30 0) scale(.9)" />
    </g>
  ),
  () => ( // megaphone
    <g>
      <path d="M-30-22l40-16v44l-40-16z" fill="#E6E7EA" {...S} />
      <path d="M10-38l14-6v56l-14-6z" fill={color.red} {...S} />
      <path d="M-26-10l6 14h10l-4-12" fill="#2B2D33" {...S} />
    </g>
  ),
  () => ( // neon sign
    <g>
      <rect x="-38" y="-44" width="76" height="36" rx="6" fill="#111418" {...S} />
      <text y="-20" textAnchor="middle" fontFamily={font.display} fontSize="15" fill="#FF5D8F" stroke="#FF5D8F" strokeWidth=".6">GAME ON</text>
      <path d="M-12-8v8M12-8v8" stroke={INK} strokeWidth="3" />
    </g>
  ),
  () => ( // basketball
    <g>
      <circle cy="-20" r="20" fill="#E77D2E" {...S} />
      <path d="M-20-20h40M0-40v40M-14-34c10 10 10 22 0 28M14-34c-10 10-10 22 0 28" fill="none" stroke={INK} strokeWidth="2" />
    </g>
  ),
  () => ( // bat and ball
    <g>
      <path d="M-26 0l50-66" stroke="#C9A24A" strokeWidth="9" strokeLinecap="round" />
      <path d="M-26 0l50-66" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity=".4" />
      <circle cx="22" cy="-8" r="9" fill={color.cream} {...S} />
    </g>
  ),
  () => ( // pirate flag
    <g>
      <rect x="-26" y="-72" width="4" height="72" fill="#6B4A2B" {...S} />
      <path d="M-22-70h58v38h-58z" fill="#15171B" {...S} />
      <circle cx="6" cy="-54" r="8" fill={color.cream} /><path d="M-8-42l28-8M-8-50l28 8" stroke={color.cream} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  () => ( // pizza boxes
    <g>
      <rect x="-34" y="-12" width="68" height="12" fill="#D9B27C" {...S} />
      <rect x="-30" y="-24" width="64" height="12" fill="#C99A5B" {...S} />
      <circle cx="0" cy="-18" r="4" fill={color.red} />
    </g>
  ),
  () => ( // upright books
    <g>
      {[[-26, 44, '#2E6F78'], [-16, 54, '#B2402E'], [-6, 40, '#C9A24A'], [4, 50, '#3E6FD1'], [14, 38, '#1F4E5C'], [24, 46, '#7A4BA8']].map(([x, h, c], i) => (
        <rect key={i} x={Number(x)} y={-Number(h)} width="10" height={Number(h)} fill={String(c)} {...S} />
      ))}
    </g>
  ),
  () => ( // trophy-ish gold football on stand
    <g>
      <rect x="-18" y="-10" width="36" height="10" rx="2" fill="#5A3A22" {...S} />
      <ellipse cy="-28" rx="22" ry="14" fill="#9B5B2E" {...S} />
      <path d="M-8-28h16M-4-32v8M0-32v8M4-32v8" stroke={color.cream} strokeWidth="2" />
    </g>
  ),
];


/** Draws item `n` (wrapped) centered at (x, baseY). */
export function DecorItem({ n, x, y, scale = 1 }: { n: number; x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>{ITEMS[((n % ITEMS.length) + ITEMS.length) % ITEMS.length]()}</g>;
}

