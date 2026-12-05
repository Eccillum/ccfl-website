import { useEffect } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import { beat, PRESENCE_BEAT_MS } from './store';

/** Marks the signed-in member as active while the tab is open and visible. Silent on failure. */
export function usePresenceBeat() {
  const { user, isMember, isCommissioner } = useAuth();
  const email = user?.email;
  const on = isFirebaseConfigured && !!email && (isMember || isCommissioner);
  useEffect(() => {
    if (!on || !email) return;
    const tick = () => { if (document.visibilityState === 'visible') beat(email).catch(() => undefined); };
    tick();
    const id = window.setInterval(tick, PRESENCE_BEAT_MS);
    document.addEventListener('visibilitychange', tick);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, [on, email]);
}
