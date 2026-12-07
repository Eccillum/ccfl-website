import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../lib/firebase';
import { SEED_ITEMS, type RoadItem } from './roadmap';

const KEY = ['admin', 'roadmap'];
const ref = () => {
  if (!db) throw new Error('Firebase is not configured.');
  return doc(db, 'adminRoadmap', 'main');
};

/** The commissioner roadmap: saved in Firestore (commissioner-only), falling back to the built-in starting list. */
export function useRoadmap() {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    enabled: isFirebaseConfigured,
    retry: false,
    queryFn: async () => {
      const snap = await getDoc(ref());
      if (!snap.exists()) return null;
      // Shipped cards saved before their wording was updated pick up the current text and lose any stale "Needs" line.
      return (snap.data().items as RoadItem[]).map(i => {
        if (i.stage !== 'done') return i;
        const s = SEED_ITEMS.find(x => x.title === i.title);
        return { ...i, note: s?.note ?? i.note, needs: undefined };
      });
    },
  });
  const save = useMutation({
    mutationFn: async (items: RoadItem[]) => {
      await setDoc(ref(), { items: JSON.parse(JSON.stringify(items)) as RoadItem[], updatedAt: serverTimestamp() });
      return items;
    },
    onSuccess: items => qc.setQueryData(KEY, items),
  });
  return { items: query.data ?? SEED_ITEMS, save: save.mutate, saving: save.isPending, error: save.error as Error | null };
}
