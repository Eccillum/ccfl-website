import { useQuery } from '@tanstack/react-query';
import { isFirebaseConfigured } from '../../lib/firebase';
import { listPolls } from './store';

export const usePolls = (enabled = true) => useQuery({ queryKey: ['polls'], queryFn: listPolls, enabled: enabled && isFirebaseConfigured, retry: false });
