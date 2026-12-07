import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../lib/firebase';

// The commissioner calendar. Saved in Firestore (adminRoadmap/calendar, commissioner-only); the 2027 offseason below is the starting list.

export type CalEvent = { id: string; date: string; endDate?: string; time?: string; title: string; who: string; note?: string; done?: boolean; draftDay?: number };
export const WHO = ['Commissioner', 'Commissioners', 'Owners', 'System', 'All'] as const;

const e = (id: string, date: string, title: string, who: string, extra: Partial<CalEvent> = {}): CalEvent => ({ id, date, title, who, ...extra });

export const SEED_EVENTS: CalEvent[] = [
  e('s1', '2027-01-04', 'League year rolls over, cap growth set, opening contracts priced', 'Commissioner', { endDate: '2027-01-15', note: 'First year only.' }),
  e('s2', '2027-01-18', 'One-time opening renegotiation window', 'Owners', { endDate: '2027-01-31' }),
  e('s3', '2027-02-17', 'Franchise tag window', 'Owners', { endDate: '2027-03-03', note: 'Only if a tag is adopted (matches the NFL window).' }),
  e('s4', '2027-03-15', 'Exclusive negotiation window', 'Owners', { endDate: '2027-04-02', time: '11:59 pm', note: 'Fifth-year option deadline is Apr 2.' }),
  e('s5', '2027-04-02', 'Window closes: flag every expired player with no deal or a refusal', 'System', { time: '11:59 pm' }),
  e('s6', '2027-04-04', 'Drop deadline 1: release every flagged player in Sleeper', 'Commissioners', { time: '11:59 pm', note: 'Discord ping at the start and a reminder two hours before. If the first commissioner has not finished, the second takes over.' }),
  e('s7', '2027-04-05', 'Checkpoint 1: cap compliance, draft pool published', 'System', { note: '48-hour grace to Wed Apr 7.' }),
  e('s8', '2027-05-09', 'CCFL draft', 'All', { draftDay: 0, note: 'Date and time come from Sleeper. NFL draft is Apr 29 - May 1.' }),
  e('s9', '2027-05-11', 'Pick signing closes', 'Owners', { draftDay: 2, time: '11:59 pm', note: '48 hours after the draft.' }),
  e('s10', '2027-05-12', 'Drop deadline 2: release every drafted player who was not signed', 'Commissioners', { draftDay: 3, time: '9:00 am', note: 'Drop deadline 3 repeats at 9:00 am the morning after each 48-hour negotiation ends: release any failed FAAB claim.' }),
  e('s11', '2027-05-12', 'Free agency and FAAB open', 'All', { draftDay: 3, time: 'noon' }),
  e('s12', '2027-09-05', 'Checkpoint 2: warnings', 'System', { note: 'Hard check Tuesday Sep 7.' }),
  e('s13', '2027-09-07', 'Checkpoint 2: hard cap check', 'System'),
  e('s14', '2027-09-09', 'NFL opener (assumed)', 'All', { note: 'Confirm once the 2027 schedule is out in May.' }),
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
      return snap.exists() ? (snap.data().events as CalEvent[]) : null;
    },
  });
  const save = useMutation({
    mutationFn: async (events: CalEvent[]) => {
      await setDoc(ref(), { events: JSON.parse(JSON.stringify(events)) as CalEvent[], updatedAt: serverTimestamp() });
      return events;
    },
    onSuccess: events => qc.setQueryData(KEY, events),
  });
  return { events: query.data ?? SEED_EVENTS, save: save.mutate, saving: save.isPending, error: save.error as Error | null };
}
