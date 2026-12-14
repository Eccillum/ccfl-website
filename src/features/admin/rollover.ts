import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../lib/firebase';

// The yearly season rollover checklist. Progress is saved in Firestore (adminRoadmap/rollover, commissioner-only); the task list itself lives here.

export type RolloverTask = { id: string; group: string; title: string; note?: string; to?: string; toLabel?: string; flag?: 'cap' };

export const ROLLOVER_TASKS: RolloverTask[] = [
  { id: 'league', group: 'Sleeper', title: 'Create the new Sleeper league', note: 'Renew from last season so rosters, settings and history carry over.' },
  { id: 'invite', group: 'Sleeper', title: 'Confirm all 12 managers are in', note: 'Send invites to anyone leaving or joining and settle open teams.' },
  { id: 'rules', group: 'Sleeper', title: 'Apply the rule changes the league voted on', to: '/admin/polls', toLabel: 'Polls', note: 'Scoring, roster slots, waivers and playoff settings.' },
  { id: 'draftdate', group: 'Sleeper', title: 'Set the draft date, time and order', note: 'The site banners and countdowns follow the draft time set in Sleeper.' },
  { id: 'leagueid', group: 'Site', title: 'Point the site at the new league', to: '/admin/league', toLabel: 'League', note: 'Add the new Sleeper league id so standings, drafts and history pick it up.' },
  { id: 'users', group: 'Site', title: 'Approve new members and remove anyone who left', to: '/admin/users', toLabel: 'Users' },
  { id: 'charter', group: 'Site', title: 'Update the charter for any rule changes', to: '/admin/charter', toLabel: 'Charter' },
  { id: 'calendar', group: 'Site', title: 'Review the calendar dates for the new year', to: '/admin/calendar', toLabel: 'Calendar' },
  { id: 'banners', group: 'Site', title: 'Check the countdown banners', to: '/admin/banners', toLabel: 'Banners' },
  { id: 'discord', group: 'Discord', title: 'Run /setup sync and check new members are linked', note: 'Roles and nicknames update for everyone who joined or left.' },
  { id: 'cap', group: 'Cap and contracts', title: 'Roll the league year and price opening contracts', to: '/admin/cap/opening', toLabel: 'Opening', flag: 'cap' },
  { id: 'window', group: 'Cap and contracts', title: 'Open the renegotiation and negotiation windows', to: '/admin/calendar', toLabel: 'Calendar', flag: 'cap' },
  { id: 'rookies', group: 'Cap and contracts', title: 'Price rookie contracts after the draft', to: '/admin/cap/rookies', toLabel: 'Rookies', flag: 'cap' },
  { id: 'headline', group: 'Kickoff', title: 'Post a preseason headline', to: '/admin/updates/new', toLabel: 'Write' },
  { id: 'form', group: 'Kickoff', title: 'Send the preseason questionnaire', to: '/admin/questionnaires', toLabel: 'Questionnaires' },
  { id: 'week1', group: 'Kickoff', title: 'Remind everyone to set lineups for Week 1' },
];

export type RolloverState = { season: number; done: Record<string, boolean> };

const KEY = ['admin', 'rollover'];
const ref = () => {
  if (!db) throw new Error('Firebase is not configured.');
  return doc(db, 'adminRoadmap', 'rollover');
};

/** The checklist progress for the upcoming season. `defaultSeason` is used until the first save. */
export function useRollover(defaultSeason: number) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    enabled: isFirebaseConfigured,
    retry: false,
    queryFn: async () => {
      const snap = await getDoc(ref());
      return snap.exists() ? ({ season: Number(snap.data().season), done: (snap.data().done ?? {}) as Record<string, boolean> } as RolloverState) : null;
    },
  });
  const save = useMutation({
    mutationFn: async (s: RolloverState) => {
      await setDoc(ref(), { season: s.season, done: s.done, updatedAt: serverTimestamp() });
      return s;
    },
    onSuccess: s => qc.setQueryData(KEY, s),
  });
  const state = query.data ?? { season: defaultSeason, done: {} };
  return { state, save: save.mutate, saving: save.isPending, error: save.error as Error | null };
}
