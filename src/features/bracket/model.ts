import type { Team } from '../../lib/league';

export const CARD_W = 260;
export const COL_GAP = 90;
export const CARD_H = 91;
export const BYE_H = 50;
/** Row centres inside a match card (border 2.5 + header 16 + rows of 34). */
export const ROW_Y = [35.5, 71] as const;
/** Room between the AFC/NFC pill and the first card under it. */
const PILL_GAP = 16;
const GROUP_STRIDE = 270 + PILL_GAP;

export type Slot =
  | { kind: 'team'; team: Team; seed: number; byeId?: string }
  | { kind: 'from'; id: string; take: 'w' | 'l' };

export type Node = {
  id: string;
  type: 'bye' | 'match';
  col: number;
  x: number;
  y: number;
  h: number;
  weeks: number[];
  /** Match cards: the two sides. */
  slots?: [Slot, Slot];
  /** Bye cards: the seed-1 team. */
  team?: Team;
  seed?: number;
  conference?: string;
  /** Card header text when there is no conference (final and placement games). */
  label?: string;
};

export type Layout = {
  nodes: Node[];
  width: number;
  height: number;
  groups: Array<{ conference: string; y: number }>;
  columns: Array<{ label: string; weeks: number[] }>;
  finalId: string;
};

export type Group = { conference: string; /** Seeds 1-3, in seed order. */ seeds: Team[] };

/**
 * Conference bracket: seed 1 has a bye, seed 2 hosts seed 3 in the wild-card round (week 14), the winner meets
 * seed 1 in the conference final (week 15), and the two conference champions play a two-week final (weeks 16 + 17).
 */
export function layoutConferenceBracket(groups: Group[], start: number, kind: 'playoff' | 'toilet' = 'playoff'): Layout | null {
  if (groups.length !== 2 || groups.some(g => g.seeds.length < 3)) return null;
  const nodes: Node[] = [];
  const wk = { r1: [start], cf: [start + 1], f: [start + 2, start + 3] };

  groups.forEach((g, gi) => {
    const top = gi * GROUP_STRIDE;
    const [s1, s2, s3] = g.seeds;
    const c = g.conference;
    nodes.push({ id: `${c}-bye`, type: 'bye', col: 0, x: 0, y: top + 44 + PILL_GAP, h: BYE_H, weeks: [], team: s1, seed: 1, conference: c });
    const r1y = top + 130 + PILL_GAP;
    nodes.push({ id: `${c}-r1`, type: 'match', col: 0, x: 0, y: r1y, h: CARD_H, weeks: wk.r1, conference: c, slots: [{ kind: 'team', team: s2, seed: 2 }, { kind: 'team', team: s3, seed: 3 }] });
    const mid = (top + 44 + PILL_GAP + BYE_H / 2 + r1y + CARD_H / 2) / 2;
    nodes.push({ id: `${c}-cf`, type: 'match', col: 1, x: CARD_W + COL_GAP, y: mid - CARD_H / 2, h: CARD_H, weeks: wk.cf, conference: c, slots: [{ kind: 'team', team: s1, seed: 1, byeId: `${c}-bye` }, { kind: 'from', id: `${c}-r1`, take: 'w' }] });
  });

  const cfs = nodes.filter(n => n.id.endsWith('-cf'));
  const mid = cfs.reduce((s, n) => s + n.y + n.h / 2, 0) / cfs.length;
  const finalY = mid - CARD_H / 2;
  const fx = 2 * (CARD_W + COL_GAP);
  const names = kind === 'toilet' ? { final: 'LAST PLACE', r1: '8TH PLACE', cf: '10TH PLACE' } : { final: 'CHAMPIONSHIP', r1: '5TH PLACE', cf: '3RD PLACE' };
  const from = (id: string, take: 'w' | 'l'): Slot => ({ kind: 'from', id, take });
  nodes.push({ id: 'final', type: 'match', col: 2, x: fx, y: finalY, h: CARD_H, weeks: wk.f, label: names.final, slots: [from(cfs[0].id, 'w'), from(cfs[1].id, 'w')] });
  // Placement games for teams that lost earlier: 5th/8th place is week 15, 3rd/10th place runs weeks 16 + 17.
  const r1s = nodes.filter(n => n.id.endsWith('-r1'));
  // Both placement games share one row under the bracket, each in the column of the week it is played.
  const py = Math.max(...cfs.map(n => n.y + n.h)) + 40;
  nodes.push({ id: 'place-r1', type: 'match', col: 1, x: CARD_W + COL_GAP, y: py, h: CARD_H, weeks: wk.cf, label: names.r1, slots: [from(r1s[0].id, 'l'), from(r1s[1].id, 'l')] });
  nodes.push({ id: 'place-cf', type: 'match', col: 2, x: fx, y: py, h: CARD_H, weeks: wk.f, label: names.cf, slots: [from(cfs[0].id, 'l'), from(cfs[1].id, 'l')] });

  return {
    nodes,
    width: 3 * CARD_W + 2 * COL_GAP,
    height: Math.max(GROUP_STRIDE + 130 + PILL_GAP + CARD_H, py + CARD_H) + 5,
    groups: groups.map((g, i) => ({ conference: g.conference, y: i * GROUP_STRIDE })),
    columns: [
      { label: 'WILD CARD', weeks: wk.r1 },
      { label: 'CONFERENCE FINALS', weeks: wk.cf },
      { label: 'CHAMPIONSHIP', weeks: wk.f },
    ],
    finalId: 'final',
  };
}

export function weekText(weeks: number[]): string {
  return weeks.length > 1 ? `WEEKS ${weeks[0]} + ${weeks[1]}` : weeks.length ? `WEEK ${weeks[0]}` : '';
}
