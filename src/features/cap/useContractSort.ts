import { useState } from 'react';
import { annualSalary, yearsToGo } from '../../lib/cap/engine';
import type { RosterPlayer } from './useCapLeague';

export type SortKey = 'perYear' | 'yearsLeft' | 'total' | 'guaranteed' | 'hit';

function valueOf(p: RosterPlayer, key: SortKey, season: number): number | null {
  const c = p.contract;
  if (!c) return null;
  switch (key) {
    case 'perYear': return annualSalary(c);
    case 'yearsLeft': return yearsToGo(c, season);
    case 'total': return c.total;
    case 'guaranteed': return c.guaranteed;
    case 'hit': return p.hit;
  }
}

/** Click a column to sort by it; click again to flip. Players without a contract always sink to the bottom. */
export function useContractSort<T>(season: number, get: (row: T) => RosterPlayer, initial: { key: SortKey; dir: 'asc' | 'desc' } | null = null) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' } | null>(initial);
  const toggle = (key: SortKey) => setSort(s => (s?.key === key ? (s.dir === 'desc' ? { key, dir: 'asc' } : null) : { key, dir: 'desc' }));
  const apply = (rows: T[]): T[] => {
    if (!sort) return rows;
    const dir = sort.dir === 'desc' ? -1 : 1;
    return [...rows].sort((a, b) => {
      const x = valueOf(get(a), sort.key, season), y = valueOf(get(b), sort.key, season);
      if (x === null && y === null) return 0;
      if (x === null) return 1;
      if (y === null) return -1;
      return (x - y) * dir;
    });
  };
  return { sort, toggle, apply };
}
