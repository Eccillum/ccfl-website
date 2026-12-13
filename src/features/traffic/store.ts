// Site traffic: one small counter document per day, written by every visitor (signed in or not) and read only by the commissioner.
// No names, emails or IP addresses are stored. A random id kept in the browser only decides whether a visit is the day's first.
import { arrayUnion, collection, doc, getDocs, increment, orderBy, query, setDoc, limit } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export type TrafficDay = { day: string; views: number; visitors: number; members: number; paths: Record<string, number>; /** Random browser ids of the day's visitors, so unique visitors can be counted across days. Older days have none. */ ids: string[] };

/** The league's calendar day (Eastern), so a late-night visit lands on the day people think of. */
export const trafficDay = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(d);

/** Group pages by their first two path parts, with ids folded together, so the counter map stays small. */
export function pathKey(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean).slice(0, 2).map(s => (/^\d+$/.test(s) || s.length > 24 ? 'id' : s));
  const key = parts.join('-').replace(/[^A-Za-z0-9-]/g, '_');
  return key || 'home';
}

const seen = (name: string, day: string) => {
  try {
    if (localStorage.getItem(name) === day) return true;
    localStorage.setItem(name, day);
  } catch { /* private mode: count every visit as new */ }
  return false;
};

/** A random id kept in this browser. It is not tied to a name, email or IP address. */
function visitorId(): string {
  try {
    let id = localStorage.getItem('ccfl-visitor-id');
    if (!id) { id = crypto.randomUUID().replace(/-/g, '').slice(0, 20); localStorage.setItem('ccfl-visitor-id', id); }
    return id;
  } catch { return crypto.randomUUID().replace(/-/g, '').slice(0, 20); }
}

/** Count one page view. `visitors` goes up once per browser per day; `members` once per signed-in browser per day. */
export async function recordView(pathname: string, signedIn: boolean) {
  if (!db) return;
  const day = trafficDay();
  const firstToday = !seen('ccfl-visit-day', day);
  const firstMember = signedIn && !seen('ccfl-member-day', day);
  await setDoc(
    doc(db, 'trafficDaily', day),
    { day, views: increment(1), visitors: increment(firstToday ? 1 : 0), members: increment(firstMember ? 1 : 0), paths: { [pathKey(pathname)]: increment(1) }, ...(firstToday ? { ids: arrayUnion(visitorId()) } : {}) },
    { merge: true },
  );
}

/** The most recent days of traffic, newest first. Commissioner only (enforced by the Firestore rules). */
export async function listTraffic(days = 30): Promise<TrafficDay[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, 'trafficDaily'), orderBy('day', 'desc'), limit(days)));
  return snap.docs.map(d => {
    const x = d.data() as Partial<TrafficDay>;
    return { day: d.id, views: x.views ?? 0, visitors: x.visitors ?? 0, members: x.members ?? 0, paths: x.paths ?? {}, ids: x.ids ?? [] };
  });
}
