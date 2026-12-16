// Petitions (Charter 1.6.1): any owner can start one, and when 3 owners have signed the commissioner has to open a
// League Vote on it. Signers are readable by members, so a petition is open about who backs it.
import { addDoc, arrayUnion, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc, type Timestamp } from 'firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { db, isFirebaseConfigured } from '../../lib/firebase';

export const PETITION_SIGNATURES = 3;
export type Petition = {
  id: string;
  title: string;
  body: string;
  /** Sleeper roster number of the team that started it. Petitions are public, so no names or emails are stored. */
  createdBy: number;
  /** Roster numbers of every team that has signed, including the one that started it. */
  signers: number[];
  status: 'open' | 'voted' | 'dismissed';
  createdAt?: Timestamp;
};

const requireDb = () => { if (!db) throw new Error('Firebase is not configured.'); return db; };

export async function listPetitions(): Promise<Petition[]> {
  const snap = await getDocs(query(collection(requireDb(), 'petitions'), orderBy('createdAt', 'desc')));
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Petition, 'id'>) }));
}
export const usePetitions = (enabled = true) => useQuery({ queryKey: ['petitions'], queryFn: listPetitions, enabled: enabled && isFirebaseConfigured, retry: false });

export const startPetition = (p: { title: string; body: string; rosterId: number }) =>
  addDoc(collection(requireDb(), 'petitions'), { title: p.title.trim(), body: p.body.trim(), createdBy: p.rosterId, signers: [p.rosterId], status: 'open', createdAt: serverTimestamp() });
export const signPetition = (id: string, rosterId: number) => updateDoc(doc(requireDb(), 'petitions', id), { signers: arrayUnion(rosterId) });
export const setPetitionStatus = (id: string, status: Petition['status']) => updateDoc(doc(requireDb(), 'petitions', id), { status });
export const deletePetition = (id: string) => deleteDoc(doc(requireDb(), 'petitions', id));
