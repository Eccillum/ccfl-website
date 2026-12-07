/**
 * Personal items on a manager's shelf, drawn from their questionnaire answers. Artwork lives in public/knickknacks/<franchise id>/.
 * Each team's scene is hand-composed: items either stand on a shelf, hang on the back wall, or are draped over another item.
 */
export type Placement = {
  /** Artwork file, natural size and the share of its height left empty at the bottom (so it can sit flush on the shelf). */
  src: string;
  w: number;
  h: number;
  foot?: number;
  name: string;
  note?: string;
  /** stand: rests on a shelf plank. hang: on a nail on the back wall. pin: pinned at its top corners. drape: rests on another item, no shelf shadow. */
  mode: 'stand' | 'hang' | 'pin' | 'drape';
  /** Left edge in cabinet units. */
  x: number;
  /** stand/drape: the line it rests on. hang/pin: its top edge. */
  y: number;
  /** Drawn height in cabinet units. */
  size: number;
  rotate?: number;
  /** Show only this part of the artwork (in the artwork's own units); size is then the height of that part. */
  crop?: { x: number; y: number; w: number; h: number };
};

/** The league's football championship trophy, drawn with a year plate on its base for teams listed here (others show the standard gold cup). */
export const CHAMP_TROPHY = { src: '/knickknacks/shared/trophy.webp', w: 360, h: 700 };
export const CHAMP_TROPHY_TEAMS = new Set(['atlanta-colts', 'pcp']);

export type Prop =
  | { kind: 'books'; x: number; y: number; w: number; spines: Array<[number, string]> }
  | { kind: 'bookrow'; x: number; y: number; books: Array<[number, number, string]> }
  | { kind: 'crate'; x: number; y: number; w: number; h: number }
  | { kind: 'football'; x: number; y: number; rotate?: number }
  | { kind: 'plant'; x: number; y: number }
  | { kind: 'ball'; x: number; y: number };

export type Scene = {
  /** Fixed placement of the regular cabinet contents, so the items can be arranged around them. */
  cupShift: number;
  medalsRight: boolean;
  shelf3Left: boolean;
  /** Where each of the four shelves starts and how long it is, so ledges can be staggered left and right. */
  planks: { p1: { x: number; w: number }; p2: { x: number; w: number }; p3: { x: number; w: number }; p4: { x: number; w: number } };
  items: Placement[];
  /** Plain storage props: books, crates, a plant, a football. Drawn behind the items. */
  props: Prop[];
  /** A wall outlet. */
  outlet?: { x: number; y: number };
  /** Cables, drawn behind the items that they run to. */
  cords: string[];
};

const atl = (file: string) => `/knickknacks/atlanta-colts/${file}`;
const RIG = { src: atl('rig.svg'), w: 320, h: 260, note: 'World of Warcraft, mainly', mode: 'stand' as const };
const COKE = { src: atl('can.webp'), w: 220, h: 434, name: 'Sunday Can', note: 'Vanilla zero, game-day fuel', mode: 'stand' as const, size: 30 };
const BULL = { src: atl('redbull.webp'), w: 239, h: 700, name: 'Red Bull', note: 'The other game-day fuel', mode: 'stand' as const, size: 30 };

export const SCENES: Record<string, Scene> = {
  'atlanta-colts': {
    cupShift: -94,
    medalsRight: false,
    shelf3Left: false,
    planks: { p1: { x: 14, w: 134 }, p2: { x: 14, w: 220 }, p3: { x: 70, w: 216 }, p4: { x: 14, w: 150 } },
    outlet: { x: 204, y: 250 },
    props: [
      { kind: 'books', x: 16, y: 290, w: 118, spines: [[5, '#7A2E2E'], [4, '#2F4F6F']] },
      { kind: 'ball', x: 220, y: 290 },
      { kind: 'books', x: 164, y: 430, w: 56, spines: [[11, '#3E5C3A'], [9, '#8A6A2E'], [10, '#5A3A66']] },
      { kind: 'football', x: 176, y: 400, rotate: -12 },
      { kind: 'bookrow', x: 232, y: 430, books: [[9, 44, '#2F4F6F'], [7, 38, '#8A3A2E'], [10, 46, '#3E5C3A'], [7, 36, '#B8892E'], [9, 42, '#5A3A66']] },
      { kind: 'crate', x: 24, y: 560, w: 84, h: 40 },
      { kind: 'plant', x: 158, y: 630 },
    ],
    cords: [
      'M70 277C84 296 124 296 150 272', // monitor to tower
      'M122 287C134 295 140 292 152 285', // keyboard to tower
      'M212 269C204 284 194 292 170 288', // outlet to tower
    ],
    items: [
      // top: cups on a ledge at the left, the big framed jersey hung at the right with the beanie on its corner
      { src: atl('jersey.webp'), w: 563, h: 600, name: 'Framed Jersey', note: 'Bob Sanders, favorite ever', mode: 'hang', x: 156, y: 50, size: 124 },
      { src: atl('beanie.webp'), w: 472, h: 600, name: 'Preds Beanie', note: 'Nashville, on the ice', mode: 'drape', x: 152, y: 58, size: 42, rotate: -8 },
      // the PC as separate pieces, each on the shelf, all wired up
      { ...RIG, name: 'Raid Night Rig', crop: { x: 3, y: 24, w: 205, h: 185 }, x: 20, y: 282, size: 100 },
      { ...RIG, name: 'Rig Tower', crop: { x: 216, y: 10, w: 102, h: 209 }, x: 140, y: 290, size: 113 },
      { ...RIG, name: 'Rig Keyboard', crop: { x: 20, y: 212, w: 202, h: 41 }, x: 26, y: 290, size: 22 },
      { src: atl('dogs.svg'), w: 260, h: 330, name: 'Nala & Simba', note: 'Nala the lighter, Simba the redder', mode: 'hang', x: 228, y: 198, size: 62 },
      // third shelf: scarf on the wall, a pile of cans, books with a football, a row of books, the pennant
      { src: atl('scarf.svg'), w: 120, h: 300, name: 'Munich Scarf', note: 'Bayern, the soccer side', mode: 'hang', x: 22, y: 310, size: 150 },
      { ...COKE, size: 36, x: 88, y: 430 }, { ...BULL, size: 36, name: 'Red Bull 1', x: 109.5, y: 430 },
      { ...COKE, size: 36, name: 'Sunday Can 2', x: 125, y: 430 }, { ...BULL, size: 36, name: 'Red Bull 2', x: 146, y: 430 },
      { src: atl('pennant.webp'), w: 600, h: 243, name: 'Beavs Pennant', note: '22 years of suffering', mode: 'pin', x: 132, y: 312, size: 58 },
      // bottom: the badge on the wall, the pack leaning in the corner
      { src: atl('badge.webp'), w: 330, h: 446, name: 'FC1 Badge', note: 'Navy blues, First Class', mode: 'hang', x: 129, y: 470, size: 48 },
      { src: atl('pack.webp'), w: 421, h: 600, name: 'UL Pack', note: 'Ultralight backpacking', mode: 'stand', x: 201, y: 630, size: 118, rotate: 5 },
    ],
  },
};

/** Navy rating badges for teams that have one but no full shelf scene yet; hung on the wall of the placeholder cabinet. */
export const BADGES: Record<string, { src: string; w: number; h: number; name: string }> = {
  arkansaws: { src: '/knickknacks/badges/arkansaws.webp', w: 305, h: 331, name: 'Navy rating badge' },
  'gibbys-gridiron-gang': { src: '/knickknacks/badges/gibbys-gridiron-gang.webp', w: 330, h: 394, name: 'Navy rating badge' },
  yaboilucky: { src: '/knickknacks/badges/yaboilucky.webp', w: 330, h: 394, name: 'Navy rating badge' },
  cjsnavy13: { src: '/knickknacks/badges/cjsnavy13.webp', w: 296, h: 438, name: 'Navy rating badge' },
};
