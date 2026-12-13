import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import { trackPageView } from './analytics';
import { recordView } from './store';

/** Counts a page view on every route change (our own counter plus Google Analytics). Skips the commissioner and the admin area, and stays silent on failure. */
export function useTrafficCount() {
  const { pathname } = useLocation();
  const { user, ready, isCommissioner } = useAuth();
  const signedIn = !!user;
  useEffect(() => {
    if (!isFirebaseConfigured || !ready || isCommissioner || pathname.startsWith('/admin')) return;
    recordView(pathname, signedIn).catch(() => undefined);
    trackPageView(pathname);
  }, [pathname, ready, signedIn, isCommissioner]);
}
