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

const rivalry = (id: string, name: string, trophy: string, a: string, b: string): WithId<Rivalry> => ({
  id: `seed-${id}`,
  name,
  trophy,
  a,
  b,
  winsA: 0,
  winsB: 0,
  history: 'The story of this rivalry goes here. Series history starts at 0–0 and counts every meeting.',
  trophyText: 'Describe the trophy and what the winner gets to do with it.',
  bet: 'To be determined.',
});

export const RIVALRIES_SEED: Array<WithId<Rivalry>> = [
  rivalry('peach', 'The Peach Pit', 'The Peach Cup', 'MDN97', 'AMP7070'),
  rivalry('grudge', 'The Gridiron Grudge', 'The Grudge Trophy', 'DYLANREN', 'LILMAC1315'),
  rivalry('badger', 'Badger Brawl', 'The Honey Badger', 'PRINCEADRIAN15', 'OBESEBADGER'),
  rivalry('bye', 'The Bye Bowl', 'The Golden Bye', 'SULSDADDY', 'CMASSIE97'),
  rivalry('looney', 'The Lucky Looney', 'The Lucky Coin', 'YABOILUCKY', 'MATTPITZER'),
  rivalry('night', 'The Late Night League', 'The Night Cap', 'BIGSIG82', 'LEWIS5289'),
];
