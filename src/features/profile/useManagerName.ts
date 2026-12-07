import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isFirebaseConfigured } from '../../lib/firebase';
import { getManagerNames, setManagerFirstName } from '../../lib/store/collections';

/** The manager's first name (public) and a way to set it. */
export function useManagerName(rosterId: number) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['managerNames'], queryFn: getManagerNames, enabled: isFirebaseConfigured, retry: false, staleTime: 5 * 60_000 });
  const save = useMutation({ mutationFn: (name: string) => setManagerFirstName(rosterId, name), onSuccess: () => qc.invalidateQueries({ queryKey: ['managerNames'] }) });
  return { name: q.data?.get(rosterId), loading: q.isPending && isFirebaseConfigured, save };
}
