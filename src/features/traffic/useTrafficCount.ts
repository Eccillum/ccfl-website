import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import { trackPageView } from './analytics';
import { isBot } from './isBot';
import { recordView } from './store';

/** Counts a page view on every route change (our own counter plus Google Analytics). Skips the commissioner, the admin area and bots, waits 3 seconds, and stays silent on failure. */
export function useTrafficCount() {
  const { pathname } = useLocation();
  const { user, ready, isCommissioner } = useAuth();
  const signedIn = !!user;
  useEffect(() => {
    if (!isFirebaseConfigured || !ready || isCommissioner || pathname.startsWith('/admin') || isBot()) return;
    // Count only after the page has stayed open a few seconds, which filters out most scripted loads.
    const timer = window.setTimeout(() => {
      recordView(pathname, signedIn).catch(() => undefined);
      trackPageView(pathname);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [pathname, ready, signedIn, isCommissioner]);
}
