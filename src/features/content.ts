// Shapes and sample (seed) data for commissioner-managed content. Seeds mirror the design boards and are
// always shown with <SampleNote /> until the commissioner adds real documents.
import type { WithId } from '../lib/store/collections';

export type NewsItem = {
  title: string;
  summary: string;
  category: 'Recaps' | 'Trades' | 'Commissioner' | 'Draft';
  /** ISO date (yyyy-mm-dd) */
  date: string;
  body?: string;
  imageUrl?: string;
  featured?: boolean;
};

export const NEWS_CATEGORIES = ['Recaps', 'Trades', 'Commissioner', 'Draft'] as const;

export const NEWS_SEED: Array<WithId<NewsItem>> = [
  {
    id: 'seed-featured',
    title: 'Headline of the featured story goes here',
    summary: 'A short standfirst sits under the headline so people know what they are about to read. Photos and write-ups are uploaded from the commissioner News tool.',
    category: 'Commissioner',
    date: '2026-12-02',
    featured: true,
  },
  { id: 'seed-1', title: 'Week 13 recap', summary: 'Who ran away with it, who got burned, and what it did to the playoff picture.', category: 'Recaps', date: '2026-12-02' },
  { id: 'seed-2', title: 'Trade review', summary: 'The 48-hour review window and what the commissioner checks before it clears.', category: 'Trades', date: '2026-11-28' },
  { id: 'seed-3', title: 'Playoff preview', summary: 'Byes, wild cards and the Toilet Bowl, seed by seed.', category: 'Commissioner', date: '2026-11-25' },
];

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
