import { FRANCHISES } from '../../data/franchises';
import type { WithId } from '../../lib/store/collections';

export type RecordRow = { team: string; detail: string; value: string; when: string };
export type RecordList = { group: 'Single game' | 'Season' | 'Career' | 'Playoffs' | 'Streaks & droughts'; title: string; rows: RecordRow[] };

const LISTS: Array<[RecordList['group'], string, number, number]> = [
  ['Single game', 'Most points', 204.6, -6.3],
  ['Single game', 'Fewest points', 41.2, 3.1],
  ['Single game', 'Highest combined', 361.4, -9.4],
  ['Single game', 'Lowest combined', 112.8, 4.7],
  ['Single game', 'Biggest blowout', 118.4, -5.2],
  ['Single game', 'Narrowest win', 0.1, 0.1],
  ['Season', 'Most points in a season', 2210.5, -48.2],
  ['Season', 'Most wins in a season', 13, -0.5],
  ['Career', 'Most career wins', 61, -3],
  ['Playoffs', 'Most playoff wins', 9, -1],
  ['Streaks & droughts', 'Longest win streak', 14, -1],
];

/** Sample-only record books shaped like the design board. Replace them in the commissioner area. */
export const RECORDS_SEED: Array<WithId<RecordList>> = LISTS.map(([group, title, top, step], i) => ({
  id: `seed-${i}`,
  group,
  title,
  rows: FRANCHISES.slice(0, 10).map((f, n) => ({
    team: f.short,
    detail: `Week ${((n * 3 + i) % 13) + 1}, ${2023 + ((n + i) % 4)}`,
    value: Math.abs(top + step * n).toFixed(top % 1 ? 2 : 0),
    when: `${2023 + ((n + i) % 4)}`,
  })),
}));
