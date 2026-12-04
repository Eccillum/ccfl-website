import { useMemo } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { db } from '../../lib/firebase';
import type { Usage } from '../../lib/cap/engine';
import type { MarketDoc } from '../../lib/cap/market';

export type MarketEntry = { salary: number; rank: number | null; score: number | null; shortHistory: boolean };

/**
 * The player pricing snapshot the server builds from public Sleeper data (refreshed weekly, or by the commissioner).
 * Every page and the negotiation engine read this same document, so a player's ask is the same everywhere, and a
 * manager's page makes one read instead of dozens of Sleeper requests.
 */
export function useMarket() {
  const q = useQuery({
    queryKey: ['cap', 'market'],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      if (!db) throw new Error('Firebase is not configured.');
      const snap = await getDoc(doc(db, 'capMarket', 'public'));
      return snap.exists() ? (snap.data() as MarketDoc) : null;
    },
  });

  return useMemo(() => {
    const m = q.data;
    const players = m ? Object.entries(m.players) : [];
    const priced = new Map<string, MarketEntry>(players.map(([id, p]) => [id, { salary: p.salary, rank: p.rank, score: p.score, shortHistory: p.shortHistory }]));
    const overall = new Map<string, number>(players.flatMap(([id, p]) => (p.overall ? [[id, p.overall] as [string, number]] : [])));
    const points = new Map<string, Array<number | null>>(players.map(([id, p]) => [id, p.points]));
    const usage = new Map<string, Array<Usage | null>>(players.map(([id, p]) => [id, p.usage]));
    return {
      priced,
      overall,
      history: { seasons: m?.seasons ?? [], points, usage },
      teams: m?.teams,
      isLoading: q.isLoading,
      /** True when no snapshot exists yet. */
      missing: !q.isLoading && !m,
      updatedAt: m?.updatedAt,
      error: q.error,
    };
  }, [q.data, q.isLoading, q.error]);
}
