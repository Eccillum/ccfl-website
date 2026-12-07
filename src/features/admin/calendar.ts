import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../lib/firebase';
import { deleteContent, saveContent } from '../../lib/store/collections';
import { parseTime } from './ics';

// The commissioner calendar. Saved in Firestore (adminRoadmap/calendar, commissioner-only); the 2027 offseason below is the starting list.

export type CalEvent = { id: string; date: string; endDate?: string; time?: string; title: string; who: string; note?: string; done?: boolean; draftDay?: number; banner?: boolean; bannerName?: string; flag?: string };
export const WHO = ['Commissioner', 'Commissioners', 'Owners', 'System', 'All'] as const;

const e = (id: string, date: string, title: string, who: string, extra: Partial<CalEvent> = {}): CalEvent => ({ id, date, title, who, ...extra });

export const SEED_EVENTS: CalEvent[] = [
  e('s1', '2027-01-04', 'League year rollover and opening contracts', 'Commissioner', { flag: 'cap', endDate: '2027-01-15', note: 'Cap growth set and opening contracts priced (first year only).' }),
  e('s2', '2027-01-18', 'Opening renegotiation window', 'Owners', { flag: 'cap', endDate: '2027-01-31', banner: true, bannerName: 'Renegotiation window', note: 'One-time window to renegotiate opening contracts.' }),
  e('s3', '2027-02-17', 'Franchise tag window', 'Owners', { flag: 'cap', endDate: '2027-03-03', note: 'Only if a tag is adopted (matches the NFL window).' }),
  e('s4', '2027-03-15', 'Exclusive negotiation window', 'Owners', { flag: 'cap', endDate: '2027-04-02', time: '11:59 pm', banner: true, bannerName: 'Negotiation window', note: 'Fifth-year option deadline is Apr 2.' }),
  e('s5', '2027-04-02', 'Negotiation window closes', 'System', { flag: 'cap', time: '11:59 pm', note: 'Every expired player with no signed deal, or whose talks ended in a refusal, is flagged for release.' }),
  e('s6', '2027-04-04', 'Drop deadline 1: release flagged players', 'Commissioners', { flag: 'cap', time: '11:59 pm', note: 'Discord ping at the start and a reminder two hours before. If the first commissioner has not finished, the second takes over.' }),
  e('s7', '2027-04-05', 'Checkpoint 1: cap compliance', 'System', { flag: 'cap', note: 'Draft pool published. 48-hour grace to Wed Apr 7.' }),
  e('s8', '2027-05-09', 'CCFL draft', 'All', { draftDay: 0, note: 'Date and time come from Sleeper. NFL draft is Apr 29 - May 1.' }),
  e('s9', '2027-05-11', 'Pick signing closes', 'Owners', { flag: 'cap', draftDay: 2, time: '11:59 pm', banner: true, bannerName: 'Pick signing closes', note: '48 hours after the draft.' }),
  e('s10', '2027-05-12', 'Drop deadline 2: release unsigned draftees', 'Commissioners', { flag: 'cap', draftDay: 3, time: '9:00 am', note: 'Drop deadline 3 repeats at 9:00 am the morning after each 48-hour negotiation ends: release any failed FAAB claim.' }),
  e('s11', '2027-05-12', 'Free agency opens', 'All', { flag: 'cap', draftDay: 3, time: 'noon', banner: true, bannerName: 'Free agency opens', note: 'FAAB opens too.' }),
  e('s12', '2027-09-05', 'Checkpoint 2: warnings', 'System', { flag: 'cap', note: 'Hard check Tuesday Sep 7.' }),
  e('s13', '2027-09-07', 'Checkpoint 2: hard cap check', 'System', { flag: 'cap' }),
  e('s14', '2027-09-09', 'Week 1 kickoff', 'All', { time: '5:20 pm', banner: true, bannerName: 'Week 1 kicks off', note: 'Assumed Thursday opener. Confirm once the 2027 schedule is out in May.' }),
];

const PT = 'America/Los_Angeles';
/** Moves events tied to the draft (draftDay = days after it) onto the draft time set in Sleeper; hides them until one is set. */
export function withDraft(events: CalEvent[], draftAt?: number): CalEvent[] {
  return events.flatMap(ev => {
    if (ev.draftDay === undefined) return [ev];
    if (!draftAt) return [];
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: PT, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(draftAt));
    const [y, m, d] = parts.split('-').map(Number);
    const day = new Date(Date.UTC(y, m - 1, d + ev.draftDay));
    const date = `${day.getUTCFullYear()}-${String(day.getUTCMonth() + 1).padStart(2, '0')}-${String(day.getUTCDate()).padStart(2, '0')}`;
    const time = ev.draftDay === 0 ? new Intl.DateTimeFormat('en-US', { timeZone: PT, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(draftAt)).toLowerCase() : ev.time;
    return [{ ...ev, date, time }];
  });
}

const KEY = ['admin', 'calendar'];
/** Bump when the built-in events' wording changes: saved copies of them pick up the new wording (their dates and done ticks stay). */
const SEED_VERSION = 3;
function migrate(saved: CalEvent[], version: number): CalEvent[] {
  if (version >= SEED_VERSION) return saved;
  return saved.map(ev => {
    const seed = SEED_EVENTS.find(x => x.id === ev.id);
    return seed ? { ...ev, title: seed.title, note: seed.note, who: seed.who, banner: seed.banner, bannerName: seed.bannerName, draftDay: seed.draftDay, flag: seed.flag } : ev;
  });
}
const ref = () => {
  if (!db) throw new Error('Firebase is not configured.');
  return doc(db, 'adminRoadmap', 'calendar');
};

export function useCalendar() {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    enabled: isFirebaseConfigured,
    retry: false,
    queryFn: async () => {
      const snap = await getDoc(ref());
      return snap.exists() ? migrate(snap.data().events as CalEvent[], (snap.data().seedVersion as number | undefined) ?? 1) : null;
    },
  });
  const save = useMutation({
    mutationFn: async (events: CalEvent[]) => {
      await setDoc(ref(), { events: JSON.parse(JSON.stringify(events)) as CalEvent[], seedVersion: SEED_VERSION, updatedAt: serverTimestamp() });
      return events;
    },
    onSuccess: events => qc.setQueryData(KEY, events),
  });
  return { events: query.data ?? SEED_EVENTS, save: save.mutate, saving: save.isPending, error: save.error as Error | null };
}

const PT_ZONE = PT;

/** Pacific date + time to an ISO instant (midnight if no time). */
function pacificIso(date: string, time?: string): string {
  const t = parseTime(time) ?? { h: 0, m: 0 };
  const [y, mo, d] = date.split('-').map(Number);
  for (const off of [7, 8]) {
    const c = new Date(Date.UTC(y, mo - 1, d, t.h + off, t.m));
    const h = Number(new Intl.DateTimeFormat('en-US', { timeZone: PT_ZONE, hour: 'numeric', hour12: false }).format(c)) % 24;
    if (h === t.h) return c.toISOString();
  }
  return new Date(Date.UTC(y, mo - 1, d, t.h + 8, t.m)).toISOString();
}

/** Only events owners act on (or everyone does) get a site banner. The draft has its own banner from Sleeper. */
export const canBanner = (ev: CalEvent) => (ev.who === 'Owners' || ev.who === 'All') && ev.draftDay !== 0;

/** The banner wording for an event, from its title: "Pick signing closes in", or "X opens in" then "X closes in" for a window. */
export function bannerTemplate(ev: CalEvent): { start: string; end?: string } {
  const t = (ev.bannerName || ev.title).trim();
  return ev.endDate ? { start: `${t} opens in`, end: `${t} closes in` } : { start: `${t} in` };
}

type BannerDoc = { id: string; message?: string; at?: string; active?: boolean; calendar?: boolean; flag?: string | null };

/** What the public banners should be, given the calendar. A window gets two: one to its opening, one to its close. */
export function desiredBanners(events: CalEvent[]) {
  return events.filter(ev => ev.banner && canBanner(ev)).flatMap(ev => {
    const tpl = bannerTemplate(ev);
    const flag = ev.flag ?? null;
    const out = [{ id: `cal-${ev.id}`, message: tpl.start, at: pacificIso(ev.date, ev.endDate ? undefined : ev.time), active: !ev.done, flag }];
    if (tpl.end && ev.endDate) out.push({ id: `cal-${ev.id}-end`, message: tpl.end, at: pacificIso(ev.endDate, ev.time || '11:59 pm'), active: !ev.done, flag });
    return out;
  });
}

/** Copies calendar events that have a banner into the public banners collection (and removes ones that no longer apply). */
export async function syncBanners(events: CalEvent[], existing: BannerDoc[]): Promise<number> {
  const want = desiredBanners(events);
  let changed = 0;
  for (const w of want) {
    const have = existing.find(b => b.id === w.id);
    if (have && have.message === w.message && have.at === w.at && (have.active !== false) === w.active && (have.flag ?? null) === w.flag) continue;
    await saveContent('banners', w.id, { message: w.message, at: w.at, active: w.active, flag: w.flag, calendar: true });
    changed++;
  }
  for (const b of existing) {
    if (b.calendar && !want.some(w => w.id === b.id)) { await deleteContent('banners', b.id); changed++; }
  }
  return changed;
}
