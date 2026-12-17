// Banners: a strip at the top of the site, usually counting down to something (a one-off can be just a message,
// saved with an empty `at`). Some are presets that fill themselves in
// (the rookie draft comes straight from Sleeper). Other dates come from the commissioner calendar: an event with banner wording
// is copied into a "cal-<id>" banner whenever the calendar is saved.
// Editing a preset saves an override under the id "preset-<id>"; resetting deletes it.
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { useContent } from '../../hooks/useContent';
import { useCurrentLeague } from '../../hooks/useSleeper';
import { sleeperApi } from '../../lib/sleeper/api';
import { SEED_EVENTS } from '../admin/calendar';
import type { FlagKey } from '../flags';
import type { WithId } from '../../lib/store/collections';

export type Banner = { message: string; at: string; link?: string; active: boolean; preset?: string; calendar?: boolean; flag?: string | null };
export type Shown = { message: string; at: string; link?: string; live?: boolean };

export type Preset = { id: string; label: string; message: string; link: string; auto?: 'draft'; hint: string };

/** The standing banners. `message` gets the countdown added after it, like "Draft starts in 3d 4h". */
export const PRESETS: Preset[] = [
  { id: 'draft', label: 'Draft', message: 'Draft starts in', link: '/draft', auto: 'draft', hint: 'Fills in from the draft time you set in Sleeper. Goes to "Draft is live" once it starts.' },
];

export type PresetState = Preset & {
  /** The message actually shown (the commissioner's edit, or the default). */
  text: string;
  at?: string;
  live: boolean;
  active: boolean;
  /** Where the date came from. */
  source: 'sleeper' | 'edited' | 'none';
  override?: WithId<Banner>;
};

const overrideId = (id: string) => `preset-${id}`;
export const presetDocId = overrideId;

/** The next rookie draft start time (ms) set in Sleeper, if any. Shares its cache with the banners. */
export function useDraftStart(): number | undefined {
  const { leagueId } = useCurrentLeague();
  const drafts = useQuery({ queryKey: ['sleeper', 'draftTimes', leagueId], queryFn: ({ signal }) => sleeperApi.drafts(leagueId, signal), staleTime: 5 * 60_000, retry: false });
  return (drafts.data ?? []).filter(d => d.status !== 'complete').map(d => d.start_time).filter((t): t is number => !!t && t > Date.now()).sort((a, b) => a - b)[0];
}

export function useBannerData() {
  const { items, isLoading } = useContent<Banner>('banners', []);
  const { leagueId } = useCurrentLeague();
  const drafts = useQuery({ queryKey: ['sleeper', 'draftTimes', leagueId], queryFn: ({ signal }) => sleeperApi.drafts(leagueId, signal), staleTime: 5 * 60_000, retry: false });
  const upcoming = (drafts.data ?? []).filter(d => d.status !== 'complete');
  const liveDraft = upcoming.some(d => d.status === 'drafting');
  const draftAt = upcoming.map(d => d.start_time).filter((t): t is number => !!t && t > Date.now()).sort((a, b) => a - b)[0];

  const custom = items.filter(b => !b.preset);
  const presets: PresetState[] = PRESETS.map(p => {
    const override = items.find(b => b.id === overrideId(p.id));
    const sleeperAt = p.auto === 'draft' && draftAt ? new Date(draftAt).toISOString() : undefined;
    const at = override?.at || sleeperAt;
    const live = p.auto === 'draft' && liveDraft;
    return {
      ...p,
      text: live ? 'Draft is live' : override?.message?.trim() || p.message,
      at,
      live,
      active: override?.active !== false,
      source: override?.at ? 'edited' : sleeperAt ? 'sleeper' : 'none',
      override,
    };
  });
  return { custom, presets, isLoading };
}

/** Calendar countdowns only appear this many days before their date, so next season's dates do not show months early. */
export const CALENDAR_BANNER_DAYS = 30;

/** The flag a banner sits behind. Banners made from the built-in calendar events fall back to that event's flag until the calendar next syncs them. */
const flagOf = (b: { id?: string; flag?: string | null }) => b.flag ?? SEED_EVENTS.find(e => `cal-${e.id}` === b.id || `cal-${e.id}-end` === b.id)?.flag;

/** The banner to show: a live one first, then one with no date, then whichever countdown is closest and still ahead. */
export function useActiveBanner() {
  const { custom, presets } = useBannerData();
  const { hasFlag } = useAuth();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 60_000); return () => window.clearInterval(t); }, []);
  const live = presets.find(p => p.live && p.active);
  const timed: Shown[] = [
    ...custom.filter(b => b.active !== false && (!b.calendar || new Date(b.at).getTime() - now <= CALENDAR_BANNER_DAYS * 86_400_000) && (!flagOf(b) || hasFlag(flagOf(b) as FlagKey))).map(b => ({ message: b.message, at: b.at, link: b.link })),
    ...presets.filter(p => !p.live && p.active && p.at).map(p => ({ message: p.text, at: p.at!, link: p.override?.link || p.link })),
  ].filter(b => !b.at || new Date(b.at).getTime() > now).sort((a, b) => a.at.localeCompare(b.at));
  const banner: Shown | undefined = live ? { message: live.text, at: '', link: live.override?.link || live.link, live: true } : timed[0];
  return { banner, now };
}
