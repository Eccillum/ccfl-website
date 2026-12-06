// Countdown banners: the commissioner sets a deadline in Admin > Banners and the site shows a strip counting down to it.
import { useEffect, useState } from 'react';
import { useContent } from '../../hooks/useContent';

export type Banner = { message: string; at: string; link?: string; active: boolean };

/** The active banner whose time is closest and still ahead, or undefined. `at` is an ISO instant. */
export function useActiveBanner() {
  const { items } = useContent<Banner>('banners', []);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 60_000); return () => window.clearInterval(t); }, []);
  const upcoming = items.filter(b => b.active !== false && new Date(b.at).getTime() > now).sort((a, b) => a.at.localeCompare(b.at));
  return { banner: upcoming[0], now };
}
