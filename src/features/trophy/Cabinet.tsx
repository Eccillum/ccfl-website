import { useId } from 'react';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { MEDAL_COLOR, type Medal } from '../medals/derive';
import { trophyInner } from '../rivalry/match';
import type { HeldTrophy } from '../rivalry/useRivalryHolders';
import { TROPHY_SVG } from '../rivalry/trophies';
import { BADGES, CHAMP_TROPHY, CHAMP_TROPHY_TEAMS, SCENES, type Placement, type Prop } from './knickknacks';

const INK = '#0E0E10';
const GHOST = '#8C919C';


/** Same wood-and-slate look for every team; only the layout varies, picked from the team id so it never changes between visits. */
const hashOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Trophy cup standing on a shelf at (x, y = shelf top). Gold, with a year plaque on the base. */
const METAL = {
  gold: { fill: color.gold, handle: '#D9A21B', place: 'champion' },
  silver: { fill: '#C9CED6', handle: '#98A0AC', place: 'runner-up' },
  bronze: { fill: '#CD7F32', handle: '#A5621F', place: 'third place' },
};

function Cup({ x, y, scale = 1, year, ghost, metal = 'gold' }: { x: number; y: number; scale?: number; year?: string; ghost?: boolean; metal?: keyof typeof METAL }) {
  const m = METAL[metal];
  const gold = ghost ? 'none' : m.fill;
  const line = ghost ? GHOST : INK;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={ghost ? 0.5 : 1} strokeLinejoin="round">
      {year && <title>{`${year} ${m.place}`}</title>}
      {!ghost && <ellipse cx="0" cy="1" rx="18" ry="3" fill="#000" opacity="0.35" />}
      <path d="M-15 -62h30v20a15 15 0 0 1-30 0z" fill={gold} stroke={line} strokeWidth="3" strokeDasharray={ghost ? '4 3' : undefined} />
      <path d="M-15 -56h-9c0 10 5 15 11 16M15 -56h9c0 10-5 15-11 16" fill="none" stroke={ghost ? GHOST : m.handle} strokeWidth="3" />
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

/** A wooden shelf board: lit top edge, grain, and a soft shadow falling on the back panel below it. */
function Plank({ id, x, y, w, h }: { id: string; x: number; y: number; w: number; h: number }) {
  // a visible top surface (what things stand on) above the front edge of the board
  return (
    <g>
      <rect x={x} y={y + h} width={w} height="20" fill={`url(#${id}s)`} />
      <rect x={x} y={y + 4} width={w} height={h - 4} fill={`url(#${id}w)`} stroke={INK} strokeWidth="3" />
      <rect x={x + 1.5} y={y + 5.5} width={w - 3} height={h - 7} fill={`url(#${id}g)`} />
      <rect x={x + 1} y={y - 5} width={w - 2} height="9.5" fill={`url(#${id}u)`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x={x + 2} y={y - 3.5} width={w - 4} height="6.5" fill={`url(#${id}g)`} />
      <path d={`M${x + 2} ${y + 4.6}h${w - 4}`} stroke="#F0C896" strokeOpacity="0.55" strokeWidth="1.1" />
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

/** The soft shadow every personal item casts on the back wall, so the artwork reads as part of the same scene. */
const SHADOW = 'drop-shadow(2px 3px 2px rgba(0,0,0,0.45))';

function SceneProp({ pr }: { pr: Prop }) {
  if (pr.kind === 'books') {
    let y = pr.y;
    return (
      <g>
        <ellipse cx={pr.x + pr.w / 2} cy={pr.y + 1} rx={pr.w * 0.5} ry="3" fill="#000" opacity="0.4" />
        {pr.spines.map(([th, c], i) => {
          y -= th;
          const off = i % 2 ? 4 : -2;
          return (
            <g key={i}>
              <rect x={pr.x + off + 2} y={y} width={pr.w - 6 - (i % 2 ? 0 : 4)} height={th} rx="1.2" fill={c} stroke={INK} strokeWidth="1.6" />
              <path d={`M${pr.x + off + 8} ${y + 1.5}v${th - 3}M${pr.x + off + 13} ${y + 1.5}v${th - 3}`} stroke="#E8D9A8" strokeWidth="1" opacity="0.7" />
            </g>
          );
        })}
      </g>
    );
  }
  if (pr.kind === 'bookrow') {
    let x = pr.x;
    return (
      <g>
        {pr.books.map(([w, h, c], i) => {
          const bx = x;
          x += w + 0.5;
          return (
            <g key={i}>
              <rect x={bx} y={pr.y - h} width={w} height={h} rx="1" fill={c} stroke={INK} strokeWidth="1.6" />
              <path d={`M${bx + 1.5} ${pr.y - h + 6}h${w - 3}M${bx + 1.5} ${pr.y - 6}h${w - 3}`} stroke="#E8D9A8" strokeWidth="1" opacity="0.7" />
            </g>
          );
        })}
      </g>
    );
  }
  if (pr.kind === 'football') {
    return (
      <g transform={`rotate(${pr.rotate ?? 0} ${pr.x + 12} ${pr.y})`}>
        <ellipse cx={pr.x + 12} cy={pr.y - 6} rx="12" ry="6.5" fill="#8A4A22" stroke={INK} strokeWidth="1.8" />
        <path d={`M${pr.x + 6} ${pr.y - 6}h12M${pr.x + 9} ${pr.y - 9}v6M${pr.x + 12} ${pr.y - 9.5}v7M${pr.x + 15} ${pr.y - 9}v6`} stroke="#F4E9D2" strokeWidth="1" strokeLinecap="round" />
      </g>
    );
  }
  if (pr.kind === 'plant') {
    const cx = pr.x + 14;
    return (
      <g>
        <ellipse cx={cx} cy={pr.y + 1} rx="15" ry="3" fill="#000" opacity="0.4" />
        {[[-16, -34, 18], [0, -42, 0], [14, -32, -20], [-8, -26, 38], [8, -24, -36]].map(([dx, dy, r], i) => (
          <ellipse key={i} cx={cx + dx * 0.6} cy={pr.y + dy} rx="5.5" ry="11" transform={`rotate(${r} ${cx + dx * 0.6} ${pr.y + dy})`} fill={i % 2 ? '#3E8A4E' : '#58A862'} stroke={INK} strokeWidth="1.6" />
        ))}
        <path d={`M${cx - 13} ${pr.y - 22}h26l-4 22h-18z`} fill="#C8704A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d={`M${cx - 13} ${pr.y - 22}h26`} stroke="#8A4A2A" strokeWidth="3" />
      </g>
    );
  }
  if (pr.kind === 'ball') {
    return (
      <g>
        <ellipse cx={pr.x} cy={pr.y + 1} rx="7" ry="2" fill="#000" opacity="0.4" />
        <circle cx={pr.x} cy={pr.y - 6} r="6" fill="#D4E04A" stroke={INK} strokeWidth="1.6" />
        <path d={`M${pr.x - 5} ${pr.y - 9}q5 3 0 8M${pr.x + 5} ${pr.y - 9}q-5 3 0 8`} fill="none" stroke="#fff" strokeWidth="1" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx={pr.x + pr.w / 2} cy={pr.y + 1} rx={pr.w * 0.52} ry="3.2" fill="#000" opacity="0.4" />
      <rect x={pr.x} y={pr.y - pr.h} width={pr.w} height={pr.h} rx="2" fill="#9A6B3C" stroke={INK} strokeWidth="2" />
      {[0.25, 0.5, 0.75].map(f => <path key={f} d={`M${pr.x + 2} ${pr.y - pr.h * f}h${pr.w - 4}`} stroke="#5E3C1C" strokeWidth="1.4" />)}
      <path d={`M${pr.x + 8} ${pr.y - pr.h}v${pr.h}M${pr.x + pr.w - 8} ${pr.y - pr.h}v${pr.h}`} stroke="#5E3C1C" strokeWidth="2" />
      <rect x={pr.x + pr.w / 2 - 12} y={pr.y - pr.h + 6} width="24" height="7" rx="3.5" fill="#3A2412" stroke={INK} strokeWidth="1" />
    </g>
  );
}

function SceneItem({ p }: { p: Placement }) {
  const w = p.crop ? (p.size * p.crop.w) / p.crop.h : (p.size * p.w) / p.h;
  const foot = (p.foot ?? 0) * p.size;
  const top = p.mode === 'stand' || p.mode === 'drape' ? p.y - p.size + foot : p.y;
  const cx = p.x + w / 2;
  const tilt = p.rotate ? `rotate(${p.rotate} ${cx} ${top + p.size})` : undefined;
  return (
    <g>
      <title>{p.note ? `${p.name}: ${p.note}` : p.name}</title>
      {p.mode === 'stand' && <ellipse cx={cx} cy={p.y + 1} rx={w * 0.46} ry="3.2" fill="#000" opacity="0.4" />}
      {p.mode === 'hang' && (
        <g stroke="#2A1C10" strokeWidth="1" fill="none" opacity="0.85">
          <path d={`M${p.x + w * 0.22} ${top + 4}L${cx} ${top - 9}L${p.x + w * 0.78} ${top + 4}`} />
          <circle cx={cx} cy={top - 9} r="2" fill="#B8B0A0" />
        </g>
      )}
      {p.crop ? (
        <g style={{ filter: SHADOW }}>
          <svg x={p.x} y={top} width={w} height={p.size} viewBox={`${p.crop.x} ${p.crop.y} ${p.crop.w} ${p.crop.h}`} transform={tilt}>
            <image href={p.src} x="0" y="0" width={p.w} height={p.h} />
          </svg>
        </g>
      ) : (
        <image
          href={p.src} x={p.x} y={top} width={w} height={p.size} preserveAspectRatio="xMidYMax meet"
          transform={tilt}
          style={{ filter: SHADOW }}
        />
      )}
      {p.mode === 'pin' && [top + 3, top + p.size - 3].map(py => <circle key={py} cx={p.x + 3} cy={py} r="2.2" fill="#C8362E" stroke={INK} strokeWidth="0.8" />)}
    </g>
  );
}

/** A corner cobweb: radial strands with a few curved rings, fanning out from (x, y). */
function Cobweb({ x, y, sx, sy, r }: { x: number; y: number; sx: number; sy: number; r: number }) {
  const pt = (rad: number, a: number): [number, number] => [x + sx * rad * Math.cos(a), y + sy * rad * Math.sin(a)];
  const angles = [0, 1, 2, 3, 4].map(i => (i / 4) * (Math.PI / 2));
  const rings = [0.34, 0.66, 1].map(f => {
    const pts = angles.map(a => pt(r * f, a));
    return pts.slice(1).reduce((d, [px, py], i) => {
      const mid = pt(r * f * 0.86, (angles[i] + angles[i + 1]) / 2);
      return `${d}Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
    }, `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`);
  });
  return (
    <g fill="none" stroke="#DCDCE4" strokeOpacity="0.5" strokeWidth="0.8" strokeLinecap="round">
      {angles.map((a, i) => <path key={i} d={`M${x} ${y}L${pt(r, a)[0].toFixed(1)} ${pt(r, a)[1].toFixed(1)}`} />)}
      {rings.map(d => <path key={d} d={d} />)}
    </g>
  );
}

/** A spider that lowers itself on a thread and climbs back up, forever. */
function Spider({ x, y, len, delay }: { x: number; y: number; len: number; delay: number }) {
  const drop = 16;
  const timing = { dur: '5s', begin: `${-delay}s`, repeatCount: 'indefinite', calcMode: 'spline', keySplines: '.45 0 .55 1;.45 0 .55 1' };
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y + len} stroke="#DCDCE4" strokeOpacity="0.7" strokeWidth="0.7">
        <animate attributeName="y2" values={`${y + len};${y + len + drop};${y + len}`} {...timing} />
      </line>
      <g transform={`translate(${x} ${y + len})`}>
        <animateTransform attributeName="transform" type="translate" values={`${x} ${y + len};${x} ${y + len + drop};${x} ${y + len}`} {...timing} />
        <g stroke={INK} strokeWidth="1" strokeLinecap="round" fill="none">
          <path d="M-2 -1l-5 -3l-2 2M-2 0l-6 0l-1 3M-2 1l-5 3l-1 3M-1.5 2l-3 4l0 3M2 -1l5 -3l2 2M2 0l6 0l1 3M2 1l5 3l1 3M1.5 2l3 4l0 3" />
        </g>
        <ellipse cx="0" cy="1.5" rx="3.4" ry="4" fill="#26262B" stroke={INK} strokeWidth="0.8" />
        <circle cx="0" cy="-2.2" r="2.4" fill="#26262B" stroke={INK} strokeWidth="0.8" />
        <circle cx="-1" cy="-2.6" r="0.7" fill="#fff" /><circle cx="1" cy="-2.6" r="0.7" fill="#fff" />
      </g>
    </g>
  );
}

/** A traffic cone standing with its base on y. */
function Cone({ x, y, h = 32 }: { x: number; y: number; h?: number }) {
  const w = h * 0.62;
  return (
    <g>
      <ellipse cx={x} cy={y + 1} rx={w * 0.6} ry="2.6" fill="#000" opacity="0.4" />
      <rect x={x - w / 2 - 1} y={y - h * 0.1} width={w + 2} height={h * 0.1} rx="1" fill="#26262B" stroke={INK} strokeWidth="1.6" />
      <path d={`M${x - w * 0.5} ${y - h * 0.1}L${x - w * 0.14} ${y - h}h${w * 0.28}L${x + w * 0.5} ${y - h * 0.1}z`} fill="#F26A21" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d={`M${x - w * 0.34} ${y - h * 0.4}L${x - w * 0.23} ${y - h * 0.64}h${w * 0.46}L${x + w * 0.34} ${y - h * 0.4}z`} fill="#F4E9D2" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  );
}

type Box = [number, number, number, number];
const hits = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** Placeholder dressing for a cabinet with no personal items yet: a sign standing on a shelf, cones with hazard tape, cobwebs and spiders. It keeps clear of the team's own medals and trophies. */
function UnderConstruction({ id, teamId, seed, avoid, planks }: { id: string; teamId: string; seed: number; avoid: Box[]; planks: Array<{ x: number; y: number; w: number }> }) {
  const free = (b: Box) => !avoid.some(a => hits(a, b));
  const startX = [150, 90, 210][(seed >>> 11) % 3];
  // stand it on the first shelf with a clear stretch: third shelf, second, rivalry shelf, then the top one
  let sign: { cx: number; base: number; w: number } | null = null;
  for (const w of [142, 112]) {
    for (const py of [430, 290, 560, 150]) {
      const pl = planks.find(q => q.y === py);
      if (!pl) continue;
      for (const cx of [startX, 150, 85, 215, 70, 230, 110, 190]) {
        if (!sign && cx - w / 2 >= pl.x + 6 && cx + w / 2 <= pl.x + pl.w - 6 && free([cx - w / 2, py - 52, cx + w / 2, py + 2])) sign = { cx, base: py, w };
      }
    }
  }
  if (sign) avoid = [...avoid, [sign.cx - sign.w / 2, sign.base - 52, sign.cx + sign.w / 2, sign.base + 2]];
  // the team's own badge, if it has one, hangs on a clear stretch of wall between shelves
  const badge = BADGES[teamId];
  let badgePlace: Placement | null = null;
  if (badge) {
    const size = 62;
    const bw = (size * badge.w) / badge.h;
    const xs = [60, 200, 130, 30, 230, 95, 165].map(x => x + (((seed >>> 5) % 3) - 1) * 6);
    for (const top of [180, 334, 472]) {
      for (const x of xs) {
        if (!badgePlace && x >= 20 && x + bw <= 280 && free([x - 4, top - 12, x + bw + 4, top + size + 4])) badgePlace = { ...badge, mode: 'hang', x, y: top, size };
      }
    }
  }
  const webLeft = ((seed >>> 13) & 1) === 0;
  const coneLeft = 36 + ((seed >>> 15) % 3) * 12;
  const coneRight = 264 - ((seed >>> 17) % 3) * 12;
  // one more cone on the second shelf, at whichever end is clear
  const extraCone = [((seed >>> 9) & 1) ? 272 : 28, ((seed >>> 9) & 1) ? 28 : 272].find(x => free([x - 12, 258, x + 12, 292]));
  return (
    <g>
      <Cobweb x={webLeft ? 14 : 286} y={14} sx={webLeft ? 1 : -1} sy={1} r={44 + ((seed >>> 19) % 3) * 8} />
      <Cobweb x={webLeft ? 286 : 14} y={304} sx={webLeft ? -1 : 1} sy={1} r={34 + ((seed >>> 21) % 3) * 6} />

      {badgePlace && <SceneItem p={badgePlace} />}

      {sign && (() => {
        const { cx, base, w } = sign;
        const top = base - 49;
        return (
          <g>
            <ellipse cx={cx} cy={base + 1} rx={w * 0.42} ry="3" fill="#000" opacity="0.4" />
            {[cx - w / 2 + 20, cx + w / 2 - 26].map(lx => <rect key={lx} x={lx} y={base - 10} width="6" height="10" fill="#9A6B3C" stroke={INK} strokeWidth="1.6" />)}
            <rect x={cx - w / 2} y={top} width={w} height="40" rx="3" fill={`url(#${id}h)`} stroke={INK} strokeWidth="2.4" />
            <rect x={cx - w / 2 + 6} y={top + 6} width={w - 12} height="28" rx="1.5" fill="#F4E9D2" stroke={INK} strokeWidth="1.6" />
            <text x={cx} y={top + 19} textAnchor="middle" fontFamily={font.display} fontSize={w >= 142 ? 10.5 : 8.6} fill={INK}>UNDER CONSTRUCTION</text>
            <text x={cx} y={top + 29} textAnchor="middle" fontFamily={font.display} fontSize="6" letterSpacing="0.6" fill="#6B5B3E">SHELF COMING SOON</text>
          </g>
        );
      })()}

      {/* two cones on the floor with hazard tape tied between them */}
      <g transform="rotate(-1 150 604)">
        <rect x={coneLeft} y="598" width={coneRight - coneLeft} height="9" fill={`url(#${id}h)`} stroke={INK} strokeWidth="1.8" />
      </g>
      <Cone x={coneLeft} y={630} h={38} />
      <Cone x={coneRight} y={630} h={38} />
      {extraCone !== undefined && <Cone x={extraCone} y={290} h={28} />}

      <Spider x={webLeft ? 34 : 266} y={14} len={26 + ((seed >>> 23) % 3) * 8} delay={0} />
      <Spider x={webLeft ? 262 : 38} y={304} len={12} delay={2.4} />
    </g>
  );
}

/** One franchise's trophy bookcase: championship cups with year plaques, banner, framed logo, runner-up cup, and hanging position medals. */
export default function Cabinet({ team, titles, seconds = [], thirds = [], medals, rivalry = [] }: { team: Team; titles: string[]; seconds?: string[]; thirds?: string[]; medals: Medal[]; rivalry?: HeldTrophy[] }) {
  const id = useId();
  const years = [...titles].sort();

  // Per-team layout, all derived from the team id.
  const h = hashOf(String(team.id));
  const scene = SCENES[team.id];
  const medalsRight = scene ? scene.medalsRight : (h & 1) === 1;
  const cupShift = scene ? scene.cupShift : [-100, -50, 0, 20][(h >>> 3) % 4];
  const slotShift = [-1, 0, 1][(h >>> 5) % 3];
  const shelf3Left = scene ? scene.shelf3Left : ((h >>> 7) & 1) === 1;
  const podium = [
    ...[...seconds].sort().map(year => ({ year, metal: 'silver' as const })),
    ...[...thirds].sort().map(year => ({ year, metal: 'bronze' as const })),
  ].slice(0, 7);
  const shelf3Len = scene ? scene.planks.p3.w : Math.min(272, Math.max([150, 200, 272][(h >>> 8) % 3], podium.length * 34 + 20));

  const cupN = Math.min(years.length, 6);
  const cupScale = cupN <= 3 ? 0.9 : cupN <= 4 ? 0.78 : 0.64;
  const cupX = (i: number) => (cupN <= 3 ? 150 + i * 44 : 130 + i * (150 / Math.max(cupN - 1, 1))) + cupShift;

  const sorted = [...medals].sort((a, b) => Number(a.season) - Number(b.season));
  const shown = sorted.slice(0, 12);
  const rowA = shown.slice(0, 6);
  const rowB = shown.slice(6, 12);
  const medalRow = (list: Medal[], y: number, x0: number) =>
    list.map((m, i) => <Medal3 key={`${m.season}${m.position}`} x={x0 + i * 25} y={y} len={i % 2 ? 34 : 20} medal={m} />);

  // The bottom shelf is just long enough for the rivalry trophies this team holds, placed left, middle or right.
  const heldList = rivalry.filter(r => TROPHY_SVG[r.key]).slice(0, 3);
  const shelfLen = scene ? Math.min(272, Math.max(scene.planks.p4.w, heldList.length * 88 + 50)) : Math.min(272, Math.max(150, heldList.length * 88 + 50));
  const shelfX = scene ? scene.planks.p4.x : 14 + ((272 - shelfLen) / 2) * (1 + slotShift);

  // where this team's own things are, so placeholder dressing keeps clear of them
  const rowBx = medalsRight ? 120 : 40;
  const avoid: Array<[number, number, number, number]> = [];
  if (cupN) {
    const half = CHAMP_TROPHY_TEAMS.has(String(team.id)) ? 34 : 30;
    avoid.push([cupX(0) - half, CHAMP_TROPHY_TEAMS.has(String(team.id)) ? 36 : 56, cupX(cupN - 1) + half, 154]);
  }
  if (rowB.length) avoid.push([rowBx - 14, 300, rowBx + (rowB.length - 1) * 25 + 14, 352]);
  if (podium.length) {
    const span = (podium.length - 1) * 34 + 44;
    avoid.push(shelf3Left ? [14, 372, 14 + span, 432] : [286 - span, 372, 286, 432]);
  }
  if (heldList.length) avoid.push([shelfX + shelfLen / 2 - heldList.length * 44, 462, shelfX + shelfLen / 2 + heldList.length * 44, 562]);

  const planks = [
    { x: scene ? scene.planks.p1.x : 14, y: 150, w: scene ? scene.planks.p1.w : 272, h: 14 },
    { x: scene ? scene.planks.p2.x : 14, y: 290, w: scene ? scene.planks.p2.w : 272, h: 14 },
    { x: shelf3Left ? 14 : 286 - shelf3Len, y: 430, w: shelf3Len, h: 14 },
    { x: shelfX, y: 560, w: shelfLen, h: 14 },
    { x: 14, y: 630, w: 272, h: 16 },
  ];

  return (
    <svg viewBox="0 0 300 660" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${team.short} trophy cabinet: ${titles.length} championships, ${medals.length} medals`}>
      <defs>
        <pattern id={id} width="9" height="44" patternUnits="userSpaceOnUse">
          <rect width="9" height="44" fill="#5E6066" />
          <path d="M2 0c2 12-2 26 1 44M6 0c-2 14 2 22-1 44" stroke="#52545A" strokeWidth="1" fill="none" />
        </pattern>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C99560" />
          <stop offset="0.12" stopColor="#A87444" />
          <stop offset="0.7" stopColor="#7E5129" />
          <stop offset="1" stopColor="#5C3A1B" />
        </linearGradient>
        <pattern id={`${id}h`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="12" height="12" fill="#F2C230" />
          <rect width="6" height="12" fill="#1E1E1E" />
        </pattern>
        <linearGradient id={`${id}u`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B07A48" />
          <stop offset="1" stopColor="#D9A874" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8A5C33" />
          <stop offset="0.5" stopColor="#70471F" />
          <stop offset="1" stopColor="#5A3716" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <stop offset="0.07" stopColor="#000" stopOpacity="0" />
          <stop offset="0.93" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
        <pattern id={`${id}g`} width="70" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 4c18-2 30 2 70 0M0 9c24 2 40-2 70 1M0 13c14-1 34 1 70-1" stroke="#4A2D12" strokeOpacity="0.35" strokeWidth="0.8" fill="none" />
        </pattern>
      </defs>
      <rect x="2" y="2" width="296" height="656" rx="14" fill={`url(#${id}f)`} stroke={INK} strokeWidth="4" />
      <rect x="2" y="2" width="296" height="656" rx="14" fill={`url(#${id}g)`} />
      <rect x="14" y="14" width="272" height="632" rx="4" fill={`url(#${id})`} stroke={INK} strokeWidth="3" />
      {/* the back panel is shaded by the frame: darker at the top and down both sides */}
      <rect x="14" y="14" width="272" height="632" fill={`url(#${id}t)`} />
      <rect x="14" y="14" width="272" height="632" fill={`url(#${id}l)`} />
      {planks.map(p => <Plank key={p.y} id={id} {...p} />)}

      {!scene && <UnderConstruction id={id} teamId={String(team.id)} seed={h} avoid={avoid} planks={planks} />}

      {/* shelf 1: championship cups */}
      {CHAMP_TROPHY_TEAMS.has(String(team.id))
        ? (() => {
            const t = CHAMP_TROPHY;
            const list = years.slice(-cupN);
            const n = list.length;
            const aspect = t.w / t.h;
            // on a staggered ledge the trophies sit edge to edge; on a full shelf they use the standard cup spacing
            const gap = scene ? scene.planks.p1.w - 16 : n <= 3 ? 44 * n : 150 + 44;
            const per = scene ? gap / Math.max(n, 1) : n <= 3 ? 44 : 150 / Math.max(n - 1, 1);
            const size = n === 1 ? 112 : Math.min(112, (per - 4) / aspect);
            const w = size * aspect;
            return list.map((y, i) => {
              const cx = scene ? scene.planks.p1.x + 8 + w / 2 + i * (w + 4) : cupX(i);
              return (
                <g key={y}>
                  <title>{`${y} champions`}</title>
                  <ellipse cx={cx} cy={151} rx={w * 0.5} ry="3" fill="#000" opacity="0.4" />
                  <image href={t.src} x={cx - w / 2} y={150 - size} width={w} height={size} style={{ filter: SHADOW }} />
                  <rect x={cx - w * 0.15} y={150 - size * 0.107} width={w * 0.3} height={size * 0.042} rx="1" fill="#C9A24A" stroke={INK} strokeWidth="0.5" />
                  <text x={cx} y={150 - size * 0.107 + size * 0.032} textAnchor="middle" fontFamily={font.display} fontSize={size * 0.034} fill={INK}>{y}</text>
                </g>
              );
            });
          })()
        : years.slice(-cupN).map((y, i) => <Cup key={y} x={cupX(i)} y={150} scale={cupScale} year={y} />)}

      {/* shelf 2: hanging medals */}
      {medalRow(rowA, 162, medalsRight ? 30 : 160)}

      {/* shelf 3: second medal row */}
      {medalRow(rowB, 302, medalsRight ? 120 : 40)}
      {sorted.length > shown.length && <text x={medalsRight ? 40 : 262} y="330" textAnchor="middle" fontFamily={font.display} fontSize="11" fill={color.cream}>+{sorted.length - shown.length}</text>}

      {/* shelf 3 also holds the silver (2nd) and bronze (3rd place) cups: the same cup as a title, smaller */}
      {podium.map((c, i) => <Cup key={`${c.metal}${c.year}`} x={(shelf3Left ? 14 + 22 : 286 - 22) + (shelf3Left ? i : -i) * 34} y={430} scale={0.55} year={c.year} metal={c.metal} />)}

      {/* personal items from the manager's questionnaire answers */}
      {scene?.cords.map(d => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke={INK} strokeWidth="3.4" />
          <path d={d} stroke="#4A4A52" strokeWidth="1.6" />
        </g>
      ))}
      {scene?.outlet && (
        <g>
          {/* wall outlet with a plug in the lower socket */}
          <rect x={scene.outlet.x} y={scene.outlet.y} width="16" height="26" rx="3" fill="#E8E0CC" stroke={INK} strokeWidth="1.6" />
          <circle cx={scene.outlet.x + 8} cy={scene.outlet.y + 8} r="2.6" fill="#3A3226" />
          <rect x={scene.outlet.x + 3} y={scene.outlet.y + 15} width="10" height="8" rx="1.5" fill="#26262B" stroke={INK} strokeWidth="1" />
        </g>
      )}
      {scene?.props.map((pr, i) => <SceneProp key={i} pr={pr} />)}
      {scene?.items.map(p => <SceneItem key={p.name} p={p} />)}

      {/* shelf 4: rivalry trophies this team holds */}
      {heldList.map((held, i) => (
        <svg key={held.key} x={shelfX + shelfLen / 2 + (i - (heldList.length - 1) / 2) * 88 - 38} y={560 - 90} width="76" height="95" viewBox="0 0 120 150" overflow="visible">
          <title>{`${held.trophy}: held by ${team.short}`}</title>
          <g dangerouslySetInnerHTML={{ __html: trophyInner(TROPHY_SVG[held.key]) }} />
        </svg>
      ))}
    </svg>
  );
}


