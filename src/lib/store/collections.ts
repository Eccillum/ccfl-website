// Typed Firestore access for site content and the signup/approval flow.
// Security rules (see firestore.rules): content collections are public-read and commissioner-write;
// signupRequests accept anonymous creates only; approvedUsers is commissioner-managed.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  deleteField,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentData,
  type QueryConstraint,
  type Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

export type Role = 'member' | 'commissioner';

/** The Sleeper team the commissioner linked to an account. `rosterId` is what the Firestore rules check. */
export type TeamLink = { sleeperUserId: string; sleeperUsername?: string; rosterId: number };

export type ApprovedUser = { email: string; role: Role; displayName?: string; approvedAt?: Timestamp; flags?: Record<string, boolean> } & Partial<TeamLink>;

export type SignupRequest = {
  id: string;
  username: string;
  email: string;
  displayName?: string;
  note?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: Timestamp;
};

/** Collections commissioners can edit and the public can read. Pages define their own item shapes. */
export const CONTENT_COLLECTIONS = ['news', 'champions', 'rivalries', 'charter', 'banners'] as const;
export type ContentCollection = (typeof CONTENT_COLLECTIONS)[number];

function requireDb() {
  if (!db) throw new Error('Firebase is not configured. Add the VITE_FIREBASE_* values to .env.');
  return db;
}

export type WithId<T> = T & { id: string };

export async function listDocs<T extends DocumentData>(
  name: ContentCollection | 'signupRequests' | 'approvedUsers',
  ...constraints: QueryConstraint[]
): Promise<WithId<T>[]> {
  const snap = await getDocs(query(collection(requireDb(), name), ...constraints));
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as T) }));
}

export const listNewestFirst = <T extends DocumentData>(name: ContentCollection) =>
  listDocs<T>(name, orderBy('createdAt', 'desc'));

export async function createContent<T extends DocumentData>(name: ContentCollection, data: T): Promise<string> {
  // Visitors only receive headlines that say draft: false, so every headline has to say one or the other.
  const full = name === 'news' ? { ...data, draft: data.draft === true } : data;
  const ref = await addDoc(collection(requireDb(), name), { ...full, createdAt: serverTimestamp() });
  return ref.id;
}

export async function saveContent<T extends DocumentData>(name: ContentCollection, id: string, data: T) {
  await setDoc(doc(requireDb(), name, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

/** Headlines saved before drafts were private have no draft field; visitors cannot see them until it is set. */
export async function markPublished(id: string) {
  await updateDoc(doc(requireDb(), 'news', id), { draft: false });
}

export async function deleteContent(name: ContentCollection, id: string) {
  await deleteDoc(doc(requireDb(), name, id));
}

// ---- signup + approval ----

export async function submitSignupRequest(input: Pick<SignupRequest, 'username' | 'email' | 'displayName' | 'note'>) {
  await addDoc(collection(requireDb(), 'signupRequests'), {
    ...input,
    email: input.email.trim().toLowerCase(),
    status: 'pending',
    createdAt: serverTimestamp(),
  });
}

export const listSignupRequests = () => listDocs<Omit<SignupRequest, 'id'>>('signupRequests', orderBy('createdAt', 'desc'));

export async function approveSignupRequest(request: SignupRequest, role: Role = 'member', link?: TeamLink) {
  const email = request.email.toLowerCase();
  await setDoc(doc(requireDb(), 'approvedUsers', email), {
    email,
    role,
    displayName: request.displayName ?? request.username,
    approvedAt: serverTimestamp(),
    ...(link ?? {}),
  });
  if (link && request.displayName?.trim()) await setManagerFirstName(link.rosterId, request.displayName);
  await updateDoc(doc(requireDb(), 'signupRequests', request.id), { status: 'approved' });
}

/** Public first names by roster id, shown on manager profiles. */
export async function getManagerNames(): Promise<Map<number, string>> {
  const snap = await getDocs(collection(requireDb(), 'managerNames'));
  return new Map(snap.docs.flatMap(d => (typeof d.data().firstName === 'string' ? [[Number(d.id), d.data().firstName as string] as [number, string]] : [])));
}

export async function setManagerFirstName(rosterId: number, firstName: string) {
  const name = firstName.trim().slice(0, 30);
  if (!name) return;
  await setDoc(doc(requireDb(), 'managerNames', String(rosterId)), { firstName: name });
}

export async function rejectSignupRequest(id: string) {
  await updateDoc(doc(requireDb(), 'signupRequests', id), { status: 'rejected' });
}

export const listApprovedUsers = () => listDocs<ApprovedUser>('approvedUsers');

export async function setUserRole(email: string, role: Role) {
  await updateDoc(doc(requireDb(), 'approvedUsers', email.toLowerCase()), { role });
}

/** Link (or unlink with null) a Sleeper team to an approved account. */
export async function setUserTeam(email: string, link: TeamLink | null, create?: { role: Role; displayName?: string }) {
  const ref = doc(requireDb(), 'approvedUsers', email.toLowerCase());
  const fields = link ? { ...link } : { sleeperUserId: deleteField(), sleeperUsername: deleteField(), rosterId: deleteField() };
  // `create` lets a commissioner who has no approved-user record yet (they sign in via the config list) link a team to themselves.
  const before = (await getDoc(ref)).data() as ApprovedUser | undefined;
  await setDoc(ref, { ...(create ? { email: email.toLowerCase(), ...create } : {}), ...fields }, { merge: true });
  // The first name they gave when they asked for access follows them onto the team page; a team they leave loses it.
  if (typeof before?.rosterId === 'number' && before.rosterId !== link?.rosterId) await deleteDoc(doc(requireDb(), 'managerNames', String(before.rosterId)));
  const name = before?.displayName ?? create?.displayName;
  if (link && name?.trim()) await setManagerFirstName(link.rosterId, name.split(' ')[0]);
}

/** Edit everything editable on an approved account in one write. The email is the record's id, so it can't change. */
export async function updateApprovedUser(email: string, edit: { displayName: string; role: Role; link: TeamLink | null }) {
  const name = edit.displayName.trim();
  await updateDoc(doc(requireDb(), 'approvedUsers', email.toLowerCase()), {
    displayName: name ? name : deleteField(),
    role: edit.role,
    ...(edit.link ?? { sleeperUserId: deleteField(), sleeperUsername: deleteField(), rosterId: deleteField() }),
  });
  if (edit.link && name) await setManagerFirstName(edit.link.rosterId, name);
}

export async function removeApprovedUser(email: string) {
  await deleteDoc(doc(requireDb(), 'approvedUsers', email.toLowerCase()));
}

// ---- per-account preferences (feature flags) ----

/** A commissioner's own feature flags. Readable and writable only by that account. */
export async function getUserFlags(email: string): Promise<Record<string, boolean>> {
  if (!db) return {};
  const snap = await getDoc(doc(db, 'userPrefs', email.toLowerCase()));
  return (snap.exists() ? (snap.data().flags as Record<string, boolean> | undefined) : undefined) ?? {};
}

export async function setUserFlag(email: string, key: string, on: boolean) {
  await setDoc(doc(requireDb(), 'userPrefs', email.toLowerCase()), { flags: { [key]: on }, updatedAt: serverTimestamp() }, { merge: true });
}

/** Turn a feature on or off for one approved account (commissioner only). */
export async function setApprovedUserFlag(email: string, key: string, on: boolean) {
  await setDoc(doc(requireDb(), 'approvedUsers', email.toLowerCase()), { flags: { [key]: on } }, { merge: true });
}

/** The signed-in user's own approval record (readable by them under the rules). */
export async function getApprovedUser(email: string): Promise<ApprovedUser | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'approvedUsers', email.toLowerCase()));
  return snap.exists() ? (snap.data() as ApprovedUser) : null;
}
