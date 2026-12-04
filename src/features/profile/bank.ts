import { payoutsFor } from '../../data/payouts';
import type { Game } from './teamGames';

export type Bank = { playoffs: number; high: number; dues: number; net: number; in: number; out: number };

const finish = (b: Pick<Bank, 'playoffs' | 'high' | 'dues'>): Bank => ({ ...b, in: b.playoffs + b.high, out: b.dues, net: b.playoffs + b.high - b.dues });

/**
 * Money for one team in one season: placement prize, weekly high-score bonuses
 * (completed regular-season weeks only) and the entry fee.
 */
export function seasonBank(season: string, games: Game[], place: number | undefined, inProgressWeek?: number): Bank {
  const p = payoutsFor(season);
  const prize = place === 1 ? p.first : place === 2 ? p.second : place === 3 ? p.third : 0;
  const highs = games.filter(g => g.season === season && !g.playoff && g.topScore && (inProgressWeek === undefined || g.week < inProgressWeek)).length;
  return finish({ playoffs: prize, high: highs * p.weeklyHigh, dues: p.dues });
}

export const sumBanks = (list: Bank[]): Bank =>
  finish({ playoffs: list.reduce((a, b) => a + b.playoffs, 0), high: list.reduce((a, b) => a + b.high, 0), dues: list.reduce((a, b) => a + b.dues, 0) });
