import { useId } from 'react';
import { franchiseAvatar } from '../../data/franchises';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { MEDAL_COLOR, type Medal } from '../medals/derive';
import { trophyInner } from '../rivalry/match';
import type { HeldTrophy } from '../rivalry/useRivalryHolders';
import { TROPHY_SVG } from '../rivalry/trophies';

const INK = '#0E0E10';
const GHOST = '#8C919C';
const FRAME = '#3A3A3D';
const PLANK = '#2A2A2D';

/** Trophy cup standing on a shelf at (x, y = shelf top). Gold, with a year plaque on the base. */
function Cup({ x, y, scale = 1, year, ghost, tip }: { x: number; y: number; scale?: number; year?: string; ghost?: boolean; tip?: string }) {
  const gold = ghost ? 'none' : color.gold;
  const line = ghost ? GHOST : INK;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={ghost ? 0.5 : 1} strokeLinejoin="round">
      {year && <title>{tip ?? `${year} champion`}</title>}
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

/** One franchise's trophy bookcase: championship cups with year plaques, framed logo, runner-up cup, and hanging position medals. */
export default function Cabinet({ team, titles, runnerUps, medals, rivalry = [] }: { team: Team; titles: string[]; runnerUps: number; medals: Medal[]; rivalry?: HeldTrophy[] }) {
  const id = useId();
  const avatar = franchiseAvatar(team.id) ?? team.avatarUrl;
  const years = [...titles].sort();

  const cupN = Math.min(years.length, 6);
  const cupScale = cupN <= 3 ? 0.9 : cupN <= 4 ? 0.78 : 0.64;
  const gap = cupN <= 3 ? 70 : cupN <= 4 ? 62 : 46;
  const cupX = (i: number) => 150 + (i - (cupN - 1) / 2) * gap;

  const sorted = [...medals].sort((a, b) => Number(a.season) - Number(b.season));
  const shown = sorted.slice(0, 12);
  const rowA = shown.slice(0, 6);
  const rowB = shown.slice(6, 12);
  const medalRow = (list: Medal[], y: number, x0: number) =>
    list.map((m, i) => <Medal3 key={`${m.season}${m.position}`} x={x0 + i * 25} y={y} len={i % 2 ? 34 : 20} medal={m} />);

  // Shelves are stacked from the top and only drawn when the team has something for them, so there are no empty slots.
  const hasCups = cupN > 0;
  const hasRowB = rowB.length > 0 || sorted.length > shown.length;
  const hasRivalry = rivalry.some(h => TROPHY_SVG[h.key]);
  let t = 14;
  const cupPlank = hasCups ? 150 : null;
  if (cupPlank) t = cupPlank + 12;
  const logoTop = t; // medals row A hangs from here; the logo sits just below
  const plank2 = logoTop + 128;
  t = plank2 + 12;
  const rowBTop = t;
  const plank3 = hasRowB ? rowBTop + 72 : null;
  if (plank3) t = plank3 + 12;
  const rivTop = t;
  const plank4 = hasRivalry ? rivTop + 118 : null;
  if (plank4) t = plank4 + 12;
  const baseY = t + 6;
  const H = baseY + 30;
  const planks = [cupPlank, plank2, plank3, plank4].filter((y): y is number => y !== null);
  const rivalryHeld = [0, 1, 2].map(k => rivalry[[1, 0, 2].indexOf(k)]);

  return (
    <svg viewBox={`0 0 300 ${H}`} style={{ width: '100%', display: 'block' }} role="img" aria-label={`${team.short} trophy cabinet: ${titles.length} championships, ${medals.length} medals`}>
      <defs>
        <pattern id={id} width="9" height="44" patternUnits="userSpaceOnUse">
          <rect width="9" height="44" fill="#686A70" />
          <path d="M2 0c2 12-2 26 1 44M6 0c-2 14 2 22-1 44" stroke="#5A5C62" strokeWidth="1" fill="none" />
        </pattern>
      </defs>
      <rect x="2" y="2" width="296" height={H - 4} rx="14" fill={FRAME} stroke={INK} strokeWidth="4" />
      <rect x="14" y="14" width="272" height={baseY + 16 - 14} rx="4" fill={`url(#${id})`} stroke={INK} strokeWidth="3" />
      {planks.map(y => <rect key={y} x="14" y={y} width="272" height="12" fill={PLANK} stroke={INK} strokeWidth="3" />)}
      <rect x="14" y={baseY} width="272" height="16" fill={PLANK} stroke={INK} strokeWidth="3" />

      {/* shelf 1: championship cups (only for a team with a title) */}
      {cupPlank !== null && years.slice(-cupN).map((y, i) => <Cup key={y} x={cupX(i)} y={cupPlank} scale={cupScale} year={y} />)}

      {/* shelf 2: framed logo, runner-up cup, hanging medals */}
      <g>
        <rect x="26" y={logoTop + 8} width="104" height="104" rx="4" fill="#1B1B1E" stroke={INK} strokeWidth="4" />
        <rect x="32" y={logoTop + 14} width="92" height="92" fill="#2B2D33" />
        {avatar && <image href={avatar} x="36" y={logoTop + 18} width="84" height="84" />}
        <path d={`M40 ${logoTop + 14}l-14 40M72 ${logoTop + 14}l-30 70`} stroke="#fff" strokeOpacity=".12" strokeWidth="6" />
      </g>
      {medalRow(rowA, logoTop, 160)}
      {runnerUps > 0 && (
        <>
          <Cup x={254} y={plank2} scale={0.8} year="2nd" tip={`Runner-up ${runnerUps} time${runnerUps > 1 ? 's' : ''}`} />
          {runnerUps > 1 && <text x="254" y={plank2 - 58} textAnchor="middle" fontFamily={font.display} fontSize="13" fill={color.cream}>×{runnerUps}</text>}
        </>
      )}

      {/* shelf 3: second medal row */}
      {hasRowB && medalRow(rowB, rowBTop, 40)}
      {plank3 && sorted.length > shown.length && <text x="262" y={rowBTop + 40} textAnchor="middle" fontFamily={font.display} fontSize="11" fill={color.cream}>+{sorted.length - shown.length}</text>}

      {/* shelf 4: rivalry trophies this team holds */}
      {plank4 !== null && rivalryHeld.map((held, k) => {
        const art = held ? TROPHY_SVG[held.key] : undefined;
        if (!held || !art) return null;
        return (
          <svg key={k} x={62 + k * 88 - 38} y={plank4 - 90} width="76" height="95" viewBox="0 0 120 150" overflow="visible">
            <title>{`${held.trophy}: held by ${team.short}`}</title>
            <g dangerouslySetInnerHTML={{ __html: trophyInner(art) }} />
          </svg>
        );
      })}
    </svg>
  );
}
