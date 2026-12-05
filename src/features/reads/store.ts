// Read tracking for updates. One document per owner per article, created the first time they open it.
import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc, type Timestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export type ArticleRead = { articleId: string; email: string; displayName?: string; rosterId?: number; firstReadAt?: Timestamp };
export type ArticleNudge = { articleId: string; lastNudgedAt?: Timestamp; count?: number };

/** Minimum gap between reminders for one article, so owners are not spammed. */
export const NUDGE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

const readsDb = () => { if (!db) throw new Error('Firebase is not configured.'); return db; };

/** Records that `email` opened the article. A no-op if they already have: the first read time is kept. */
export async function recordRead(articleId: string, user: { email: string; displayName?: string | null }, rosterId?: number) {
  const email = user.email.toLowerCase();
  const ref = doc(readsDb(), 'articleReads', `${articleId}__${email}`);
  if ((await getDoc(ref)).exists()) return;
  await setDoc(ref, {
    articleId,
    email,
    ...(user.displayName ? { displayName: user.displayName } : {}),
    ...(rosterId !== undefined ? { rosterId } : {}),
    firstReadAt: serverTimestamp(),
  });
}

/** Every read on record. Commissioner only (enforced by the Firestore rules). */
export async function listReads(): Promise<ArticleRead[]> {
  const snap = await getDocs(collection(readsDb(), 'articleReads'));
  return snap.docs.map(d => d.data() as ArticleRead);
}

export async function listNudges(): Promise<ArticleNudge[]> {
  const snap = await getDocs(collection(readsDb(), 'articleNudges'));
  return snap.docs.map(d => d.data() as ArticleNudge);
}

export async function recordNudge(articleId: string, previousCount = 0) {
  await setDoc(doc(readsDb(), 'articleNudges', articleId), { articleId, lastNudgedAt: serverTimestamp(), count: previousCount + 1 });
}

