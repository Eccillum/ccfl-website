// Firestore access for the cap tool. Commissioner-only for now (see firestore.rules):
//   capConfig/current   one document of league cap settings
//   capContracts/{playerId}   one contract per player (a player is on one team at a time)
import { collection, deleteDoc, writeBatch, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { db } from '../../lib/firebase';
import { mergeConfig } from '../../lib/cap/config';
import { DEFAULT_CAP_CONFIG, type CapConfig, type Contract } from '../../lib/cap/engine';

function requireDb() {
  if (!db) throw new Error('Firebase is not configured. Add the VITE_FIREBASE_* values to .env.local.');
  return db;
}

export function useCapConfig() {
  const query = useQuery({
    queryKey: ['cap', 'config'],
    queryFn: async (): Promise<CapConfig> => {
      const snap = await getDoc(doc(requireDb(), 'capConfig', 'current'));
      // Merge over the defaults so new settings appear without a migration.
      return mergeConfig(snap.exists() ? (snap.data() as Partial<CapConfig>) : undefined);
    },
  });
  return { ...query, config: query.data ?? DEFAULT_CAP_CONFIG };
}

export function useSaveCapConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (cfg: CapConfig) => {
      await setDoc(doc(requireDb(), 'capConfig', 'current'), { ...cfg, updatedAt: serverTimestamp() });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cap', 'config'] }),
  });
}

/** All contracts (commissioner), or just one roster's when `rosterId` is given (what a manager is allowed to read). */
export function useCapContracts(rosterId?: number) {
  return useQuery({
    queryKey: ['cap', 'contracts', rosterId ?? 'all'],
    queryFn: async (): Promise<Map<string, Contract>> => {
      const col = collection(requireDb(), 'capContracts');
      const snap = await getDocs(rosterId === undefined ? col : query(col, where('rosterId', '==', rosterId)));
      return new Map(snap.docs.map(d => [d.id, d.data() as Contract]));
    },
  });
}

export function useContractMutations() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ['cap', 'contracts'] });
  return {
    save: useMutation({
      mutationFn: async (c: Contract) => {
        await setDoc(doc(requireDb(), 'capContracts', c.playerId), { ...c, updatedAt: serverTimestamp() });
      },
      onSuccess: refresh,
    }),
    saveMany: useMutation({
      mutationFn: async (contracts: Contract[]) => {
        // Firestore batches hold up to 500 writes.
        for (let i = 0; i < contracts.length; i += 400) {
          const batch = writeBatch(requireDb());
          for (const c of contracts.slice(i, i + 400)) batch.set(doc(requireDb(), 'capContracts', c.playerId), { ...c, updatedAt: serverTimestamp() });
          await batch.commit();
        }
      },
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: async (playerId: string) => {
        await deleteDoc(doc(requireDb(), 'capContracts', playerId));
      },
      onSuccess: refresh,
    }),
  };
}
