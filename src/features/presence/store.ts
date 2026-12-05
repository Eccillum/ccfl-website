// Presence: each signed-in member refreshes one small document while the site is open and visible.
import { collection, doc, getDocs, serverTimestamp, setDoc, type Timestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export const PRESENCE_BEAT_MS = 60_000;
/** Seen within this window counts as active (two missed beats of slack). */
export const PRESENCE_ACTIVE_MS = 150_000;

export async function beat(email: string) {
  if (!db) return;
  await setDoc(doc(db, 'presence', email.toLowerCase()), { lastSeen: serverTimestamp() });
}

/** email -> last seen time. Commissioner only (enforced by the Firestore rules). */
export async function listPresence(): Promise<Record<string, Date>> {
  if (!db) return {};
  const snap = await getDocs(collection(db, 'presence'));
  const out: Record<string, Date> = {};
  for (const d of snap.docs) {
    const t = (d.data() as { lastSeen?: Timestamp }).lastSeen;
    if (t) out[d.id] = t.toDate();
  }
  return out;
}

export const isActive = (seen?: Date) => !!seen && Date.now() - seen.getTime() < PRESENCE_ACTIVE_MS;
