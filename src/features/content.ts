// Shapes and sample (seed) data for commissioner-managed content. Seeds mirror the design boards and are
// always shown with <SampleNote /> until the commissioner adds real documents.
import type { WithId } from '../lib/store/collections';

export type NewsItem = {
  title: string;
  summary: string;
  category: 'Recaps' | 'Trades' | 'Commissioner' | 'Draft' | 'Polls';
  /** ISO date (yyyy-mm-dd) */
  date: string;
  body?: string;
  imageUrl?: string;
  featured?: boolean;
  /** Saved but not published: hidden from the public pages. */
  draft?: boolean;
  /** Block-built article (Puck data as a JSON string). When present, the update opens as its own page. */
  blocksJson?: string;
  /** Set on updates the Polls tool created: the poll this update carries, so the list can show Open or Closed. */
  pollId?: string;
};

export const NEWS_CATEGORIES = ['Recaps', 'Trades', 'Commissioner', 'Draft', 'Polls'] as const;

export type ChampionRow = {
  year: string;
  champion: string;
  second: string;
  third: string;
  inSeason: string;
  points: string;
  allPlay: string;
};

const tbd = (year: string): WithId<ChampionRow> => ({
  id: `seed-${year}`,
  year,
  champion: 'TBD',
  second: 'TBD',
  third: 'TBD',
  inSeason: 'TBD',
  points: 'TBD',
  allPlay: 'TBD',
});

export const CHAMPIONS_SEED: Array<WithId<ChampionRow>> = ['2026', '2025', '2024', '2023'].map(tbd);

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();

export type MedalPosition = 'QB' | 'RB' | 'WR' | 'TE';
export const MEDAL_POSITIONS: readonly MedalPosition[] = ['QB', 'RB', 'WR', 'TE'];
export type MedalRow = { year: string; position: MedalPosition; manager: string; player: string; points: string };

export const MEDALS_SEED: Array<WithId<MedalRow>> = (['2025', '2024', '2023'] as const).flatMap(year =>
  MEDAL_POSITIONS.map<WithId<MedalRow>>(position => ({ id: `seed-${year}-${position}`, year, position, manager: 'TBD', player: 'TBD', points: '—' })),
);

export type Rivalry = {
  name: string;
  trophy: string;
  a: string;
  b: string;
  winsA: number;
  winsB: number;
  history: string;
  trophyText: string;
  bet: string;
};

const rivalry = (id: string, name: string, trophy: string, a: string, b: string, winsA: number, winsB: number, history: string): WithId<Rivalry> => ({
  id: `seed-${id}`,
  name,
  trophy,
  a,
  b,
  winsA,
  winsB,
  history,
  trophyText: `${trophy} goes on the winner's shelf until next Week 4. Sample copy: the managers write this part.`,
  bet: 'Terms of any side bet are set by the two managers. Sample copy.',
});

export const RIVALRIES_SEED: Array<WithId<Rivalry>> = [
  rivalry('peach', 'The Peach Pit', 'The Peach Cup', 'MDN97', 'AMP7070', 2, 4, 'Two playoff meetings, and games average about a 21-point margin.'),
  rivalry('badger', 'Badger Brawl', 'The Honey Badger', 'LILMAC1315', 'OBESEBADGER', 3, 3, 'One playoff meeting.'),
  rivalry('looney', 'The Lucky Looney', 'The Lucky Coin', 'CMASSIE97', 'YABOILUCKY', 2, 5, 'Two playoff meetings.'),
  rivalry('grudge', 'The Gridiron Grudge', 'The Grudge Trophy', 'MATTPITZER', 'LEWIS5289', 4, 2, 'Three playoff meetings, the most of any pair.'),
  rivalry('bye', 'The Bye Bowl', 'The Golden Bye', 'DYLANREN', 'SULSDADDY', 3, 2, 'Two playoff meetings.'),
  rivalry('night', 'The Late Night League', 'The Night Cap', 'PRINCEADRIAN15', 'CJSNAVY13', 1, 1, 'Newest pairing: one game under the previous owner of this team, one under cjsnavy13.'),
];
