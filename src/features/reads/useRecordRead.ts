import { useEffect } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import { recordRead } from './store';

/** Logs the signed-in member's first read of an article. Silent: tracking must never get in the reader's way. */
export function useRecordRead(articleId: string | undefined, enabled: boolean) {
  const { user, isMember, isCommissioner, team } = useAuth();
  const email = user?.email;
  const name = user?.displayName;
  const rosterId = team?.rosterId;
  const allowed = enabled && isFirebaseConfigured && !!articleId && !!email && (isMember || isCommissioner);
  useEffect(() => {
    if (!allowed || !articleId || !email) return;
    recordRead(articleId, { email, displayName: name }, rosterId).catch(e => console.warn('Could not record read', e));
  }, [allowed, articleId, email, name, rosterId]);
}
