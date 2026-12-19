import { useQuery } from '@tanstack/react-query';
import { collection, deleteField, doc, getDocs, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import type { ArtOverride } from '../../data/franchises';
import { db, isFirebaseConfigured, storage } from '../../lib/firebase';

export type ArtKind = 'logo' | 'portrait';
/** Square edge in pixels: logos show small in circles, portraits show large on the team page. */
const EDGE: Record<ArtKind, number> = { logo: 360, portrait: 640 };

export async function loadTeamArt(): Promise<Record<string, ArtOverride>> {
  if (!db) return {};
  const snap = await getDocs(collection(db, 'teamArt'));
  return Object.fromEntries(snap.docs.map(d => [d.id, d.data() as ArtOverride]));
}

/** Centre-crops a picked image to a square WebP. */
async function square(file: File, edge: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.min(edge, side);
  canvas.getContext('2d')!.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Could not read that image'))), 'image/webp', 0.9));
}

/** Uploads a new logo or portrait for a team, or (file = null) goes back to the bundled art. */
export async function saveTeamArt(slug: string, kind: ArtKind, file: File | null) {
  if (!db || !storage) throw new Error('Firebase is not configured');
  let value: string | ReturnType<typeof deleteField> = deleteField();
  if (file) {
    const r = ref(storage, `team-art/${slug}-${kind}-${Date.now()}.webp`);
    await uploadBytes(r, await square(file, EDGE[kind]), { contentType: 'image/webp', cacheControl: 'public,max-age=31536000,immutable' });
    value = await getDownloadURL(r);
  }
  await setDoc(doc(db, 'teamArt', slug), { [kind]: value }, { merge: true });
}

export const useTeamArt = () => useQuery({ queryKey: ['teamArt'], queryFn: loadTeamArt, enabled: isFirebaseConfigured, staleTime: 5 * 60_000, retry: false });
