import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import { listApprovedUsers } from '../../lib/store/collections';
import { listPresence } from './store';

/** Commissioner only: when the account linked to a roster was last seen. `undefined` when not linked, not seen, or not a commissioner. */
export function useOwnerPresence(rosterId?: number) {
  const { isCommissioner } = useAuth();
  const on = isFirebaseConfigured && isCommissioner;
  const users = useQuery({ queryKey: ['admin', 'approved'], queryFn: listApprovedUsers, enabled: on, retry: false });
  const presence = useQuery({ queryKey: ['presence'], queryFn: listPresence, enabled: on, retry: false, refetchInterval: 30_000 });
  const owner = users.data?.find(u => u.rosterId === rosterId);
  return { show: on && !!owner, seen: owner ? presence.data?.[owner.email.toLowerCase()] : undefined };
}
