// Shapes and sample (seed) data for commissioner-managed content. Seeds mirror the design boards and are
// always shown with <SampleNote /> until the commissioner adds real documents.
import type { WithId } from '../lib/store/collections';

export type NewsItem = {
  title: string;
  summary: string;
  category: 'Recaps' | 'Trades' | 'Commissioner' | 'Draft' | 'Polls' | 'Questionnaire';
  /** ISO date (yyyy-mm-dd) */
  date: string;
  body?: string;
  imageUrl?: string;
  featured?: boolean;
  /** Saved but not published: hidden from the public pages. */
  draft?: boolean;
  /** Set to false to keep this headline out of Discord. Absent means it is posted as usual. */
  discord?: boolean;
  /** Block-built article (Puck data as a JSON string). When present, the update opens as its own page. */
  blocksJson?: string;
  /** Set on updates the Polls tool created: the poll this update carries, so the list can show Open or Closed. */
  pollId?: string;
  /** Set on headlines the Questionnaires tool created. */
  questionnaireId?: string;
};

export const NEWS_CATEGORIES = ['Recaps', 'Trades', 'Commissioner', 'Draft', 'Polls', 'Questionnaire'] as const;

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

const rivalry = (id: string, name: string, trophy: string, a: string, b: string, winsA: number, winsB: number, history: string, trophyText: string): WithId<Rivalry> => ({
  id: `seed-${id}`,
  name,
  trophy,
  a,
  b,
  winsA,
  winsB,
  history,
  trophyText,
  bet: '',
});

export const RIVALRIES_SEED: Array<WithId<Rivalry>> = [
  rivalry('margin', 'The Margin Bowl', 'The Yardstick', 'MDN97', 'AMP7070', 2, 3, "Five meetings, one of them in the playoffs, and the margin has swung both ways: a 43.8-point blowout and a 2.4-point nail-biter. AMP7070 leads 3-2, but the scoring is nearly even at 155.4 to 154.1 per game.", "This series is decided by margin, from a 43.8-point blowout down to a 2.4-point finish, so the trophy is the tool that measures it. The number on it is the closest game these two have played, and every Week 4 is a chance to beat it. The winner keeps it until the next one."),
  rivalry('heat', 'The Dead Heat', 'The Even Keel', 'LILMAC1315', 'OBESEBADGER', 3, 3, "Dead even at 3-3 over six meetings, one in the playoffs. No regular-season game has been decided by fewer than 22 points, and the biggest blowout was 53.1. Whoever wins Week 4 takes the lead for the first time.", "It is named for a series that has stayed level at 3-3 even though no regular-season game has been closer than 22 points. Two teams that evenly matched never finish close, so the trophy stands for the balance. The winner of Week 4 holds it until the next one."),
  rivalry('con', 'The Long Con', 'The Marked Ace', 'CMASSIE97', 'YABOILUCKY', 2, 4, "YaboiLucky leads 4-2 over six meetings, one in the playoffs. The scores say it is closer than the record: 130.5 to 129.1 on average, and cmassie97 owns the series high of 155.8.", "YaboiLucky leads 4-2 while scoring only slightly more per game, which is the kind of record cmassie97 can only explain by a marked deck. The trophy is the ace that keeps turning up for the same side. The winner of Week 4 holds it until the next one."),
  rivalry('trilogy', 'The Trilogy', 'The Final Reel', 'MATTPITZER', 'LEWIS5289', 3, 0, "Three meetings and MattPitzer has won all three, averaging 132.6 to 120.4. The closest was 7.3 points. Lewis5289's best score in the series was 141.6, still short of MattPitzer's 155.9.", "Three meetings, three wins for MattPitzer, and Lewis5289 is still waiting on a win. The trophy is named for the trilogy this series has become, with the last reel still to be played. The winner of Week 4 holds it until the next one."),
  rivalry('photo', 'The Photo Finish', 'The Finish Line', 'DYLANREN', 'SULSDADDY', 1, 2, "Three meetings, and SulsDaddy leads 2-1, averaging 146.1 to 128.9. The series has both the biggest blowout of the six (69.4 points) and a 7.1-point finish.", "This series has been decided by a 7.1-point finish and by a 69.4-point blowout, so the name needs a trophy for the close ones. It goes to whoever crosses the line first in Week 4. The winner holds it until the next one."),
  rivalry('reset', 'The Reset Bowl', 'The Reset Button', 'PRINCEADRIAN15', 'CJSNAVY13', 0, 1, "The only meeting on record went to cjsnavy13, 131.4 to 122.0. The rivalry belongs to the franchise, so the series continues from here with Week 4 of 2027.", "The franchise has a new manager, so the old record no longer tells you who owns this rivalry. The trophy is the button that restarts it, and cjsnavy13 won the only game on record. The winner of Week 4 holds it until the next one."),
];
