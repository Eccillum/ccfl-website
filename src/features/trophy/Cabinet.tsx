import { useId } from 'react';
import { franchiseAvatar } from '../../data/franchises';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { MEDAL_COLOR, type Medal } from '../medals/derive';
import { trophyInner } from '../rivalry/match';
import type { HeldTrophy } from '../rivalry/useRivalryHolders';
import { TROPHY_SVG } from '../rivalry/trophies';
import { DecorItem } from './Decor';

const INK = '#0E0E10';
const GHOST = '#8C919C';
const FRAME = '#3A3A3D';
const PLANK = '#2A2A2D';

/** Trophy cup standing on a shelf at (x, y = shelf top). Gold, with a year plaque on the base. */
function Cup({ x, y, scale = 1, year, ghost }: { x: number; y: number; scale?: number; year?: string; ghost?: boolean }) {
  const gold = ghost ? 'none' : color.gold;
  const line = ghost ? GHOST : INK;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={ghost ? 0.5 : 1} strokeLinejoin="round">
      {year && <title>{`${year} champion`}</title>}
      <path d="M-15 -62h30v20a15 15 0 0 1-30 0z" fill={gold} stroke={line} strokeWidth="3" strokeDasharray={ghost ? '4 3' : undefined} />
      <path d="M-15 -56h-9c0 10 5 15 11 16M15 -56h9c0 10-5 15-11 16" fill="none" stroke={ghost ? GHOST : '#D9A21B'} strokeWidth="3" />
      <path d="M-6 -48v10" stroke="#fff" strokeOpacity={ghost ? 0 : 0.55} strokeWidth="3" strokeLinecap="round" />
      <path d="M0 -26v12" stroke={line} strokeWidth="5" strokeLinecap="round" />
      <rect x="-13" y="-16" width="26" height="16" rx="2" fill={ghost ? 'none' : '#5A3A22'} stroke={line} strokeWidth="3" strokeDasharray={ghost ? '4 3' : undefined} />
      {year && (
        <>
          <rect x="-9" y="-12" width="18" height="8" rx="1" fill={color.cream} />
          <text y="-5.5" textAnchor="middle" fontFamily={font.display} fontSize="7" fill={INK}>{year}</text>
        </>
      )}
    </g>
  );
}

const Ball = ({ x, y, r = 1 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r})`}>
    <ellipse rx="18" ry="11" fill="#9B5B2E" stroke={INK} strokeWidth="3" />
    <path d="M-6 0h12M-3-3v6M0-3v6M3-3v6" stroke={color.cream} strokeWidth="1.8" />
  </g>
);

/** A medal hanging from the underside of a shelf by its ribbon. */
function Medal3({ x, y, len, medal }: { x: number; y: number; len: number; medal: Medal }) {
  const c = MEDAL_COLOR[medal.position];
  const cy = y + len;
  return (
    <g>
      <title>{`${medal.season} ${medal.position}: ${medal.player}`}</title>
      <path d={`M${x - 6} ${y}h12l-1 ${len - 9}h-10z`} fill={c} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx={x} cy={cy} r="11" fill={color.gold} stroke={INK} strokeWidth="2.5" />
      <circle cx={x} cy={cy} r="7.5" fill="none" stroke={c} strokeWidth="1.8" />
      <text x={x} y={cy + 3} textAnchor="middle" fontFamily={font.display} fontSize="8" fill={INK}>{medal.position}</text>
    </g>
  );
}

/** One franchise's trophy bookcase: championship cups with year plaques, banner, framed logo and jersey, runner-up cup, and hanging position medals. */
export default function Cabinet({ team, titles, runnerUps, medals, jersey, tint, index = 0, rivalry = [] }: { team: Team; titles: string[]; runnerUps: number; medals: Medal[]; jersey: string; tint: string; index?: number; rivalry?: HeldTrophy[] }) {
  const id = useId();
  const avatar = franchiseAvatar(team.id) ?? team.avatarUrl;
  const years = [...titles].sort();
  const latest = years[years.length - 1];

  const cupN = Math.min(years.length, 6);
  const cupScale = cupN <= 3 ? 0.9 : cupN <= 4 ? 0.78 : 0.64;
  const cupX = (i: number) => (cupN <= 3 ? 150 + i * 44 : 130 + i * (150 / Math.max(cupN - 1, 1)));

  const sorted = [...medals].sort((a, b) => Number(a.season) - Number(b.season));
  const shown = sorted.slice(0, 12);
  const rowA = shown.slice(0, 6);
  const rowB = shown.slice(6, 12);
  const medalRow = (list: Medal[], y: number, x0: number) =>
    list.map((m, i) => <Medal3 key={`${m.season}${m.position}`} x={x0 + i * 25} y={y} len={i % 2 ? 34 : 20} medal={m} />);

  return (
    <svg viewBox="0 0 300 660" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${team.short} trophy cabinet: ${titles.length} championships, ${medals.length} medals`}>
      <defs>
        <pattern id={id} width="9" height="44" patternUnits="userSpaceOnUse">
          <rect width="9" height="44" fill="#686A70" />
          <path d="M2 0c2 12-2 26 1 44M6 0c-2 14 2 22-1 44" stroke="#5A5C62" strokeWidth="1" fill="none" />
        </pattern>
      </defs>
      <rect x="2" y="2" width="296" height="656" rx="14" fill={FRAME} stroke={INK} strokeWidth="4" />
      <rect x="14" y="14" width="272" height="632" rx="4" fill={`url(#${id})`} stroke={INK} strokeWidth="3" />
      {[150, 290, 430, 560].map(y => <rect key={y} x="14" y={y} width="272" height="12" fill={PLANK} stroke={INK} strokeWidth="3" />)}
      <rect x="14" y="630" width="272" height="16" fill={PLANK} stroke={INK} strokeWidth="3" />

      {/* shelf 1: banner and championship cups */}
      <path d="M26 14h70v96l-35-18-35 18z" fill="#15171B" stroke={INK} strokeWidth="3" />
      <path d="M32 20h58v76l-29-14-29 14z" fill="none" stroke={titles.length ? color.green : GHOST} strokeWidth="2.5" opacity={titles.length ? 1 : 0.6} />
      <text x="61" y="42" fontFamily={font.display} fontSize="9" fill={color.cream} textAnchor="middle">CHAMPION</text>
      <text x="61" y="62" fontFamily={font.display} fontSize="15" fill={color.gold} textAnchor="middle">{latest ?? '—'}</text>
      {cupN === 0 ? <Cup x={170} y={150} scale={0.9} ghost /> : years.slice(-cupN).map((y, i) => <Cup key={y} x={cupX(i)} y={150} scale={cupScale} year={y} />)}

      {/* shelf 2: framed logo, runner-up cup, hanging medals */}
      <g>
        <rect x="26" y="170" width="104" height="104" rx="4" fill="#1B1B1E" stroke={INK} strokeWidth="4" />
        <rect x="32" y="176" width="92" height="92" fill="#2B2D33" />
        {avatar && <image href={avatar} x="36" y="180" width="84" height="84" />}
        <path d="M40 176l-14 40M72 176l-30 70" stroke="#fff" strokeOpacity=".12" strokeWidth="6" />
      </g>
      {medalRow(rowA, 162, 160)}
      <Cup x={262} y={290} scale={0.6} ghost={runnerUps === 0} />
      {runnerUps > 0 && <text x="236" y="276" textAnchor="middle" fontFamily={font.display} fontSize="11" fill={color.cream}>2nd{runnerUps > 1 ? ` ×${runnerUps}` : ''}</text>}
      <Ball x={190} y={279} r={0.9} />

      {/* shelf 3: framed jersey and second medal row */}
      <g>
        <rect x="26" y="306" width="116" height="118" rx="3" fill="#1B1B1E" stroke={INK} strokeWidth="4" />
        <rect x="31" y="311" width="106" height="108" fill="#24262C" />
        <path d="M54 322l15-7h30l15 7 11 24-15 9v52H58v-52l-15-9z" fill={tint} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <text x="84" y="337" fontFamily={font.display} fontSize="7" textAnchor="middle" fill={color.cream}>{team.short.toUpperCase().slice(0, 12)}</text>
        <text x="84" y="388" fontFamily={font.display} fontSize={jersey.length > 1 ? 32 : 38} textAnchor="middle" fill={color.cream} stroke={INK} strokeWidth="1.5" paintOrder="stroke">{jersey}</text>
        <path d="M34 314l-3 40M50 314l-19 80" stroke="#fff" strokeOpacity=".10" strokeWidth="6" />
      </g>
      {medalRow(rowB, 302, 168)}
      {sorted.length > shown.length && <text x="262" y="402" textAnchor="middle" fontFamily={font.display} fontSize="11" fill={color.cream}>+{sorted.length - shown.length}</text>}
      <DecorItem n={index * 7 + 2} x={236} y={430} scale={0.8} />
      <Ball x={176} y={419} r={0.9} />

      {/* shelf 4 and the bottom shelf: knick-knacks, a different set for every franchise */}
      {[0, 1, 2].map(k => {
        // Rivalry trophies this team holds take the middle slot first, then the outer ones.
        const held = rivalry[[1, 0, 2].indexOf(k)];
        const art = held ? TROPHY_SVG[held.key] : undefined;
        if (!held || !art) return <DecorItem key={k} n={index * 3 + k} x={62 + k * 88} y={560} />;
        return (
          <svg key={k} x={62 + k * 88 - 38} y={560 - 96} width="76" height="95" viewBox="0 0 120 150" overflow="visible">
            <title>{`${held.trophy}: held by ${team.short}`}</title>
            <g dangerouslySetInnerHTML={{ __html: trophyInner(art) }} />
          </svg>
        );
      })}
      {[0, 1, 2].map(k => <DecorItem key={k} n={index * 5 + 7 + k * 4} x={62 + k * 88} y={630} scale={0.8} />)}
    </svg>
  );
}


