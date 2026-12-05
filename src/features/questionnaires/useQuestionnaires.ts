import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import { listQuestionnaires } from './store';

export function useQuestionnaires(enabled = true) {
  const { isCommissioner } = useAuth();
  return useQuery({ queryKey: ['questionnaires', isCommissioner], queryFn: () => listQuestionnaires(isCommissioner), enabled: enabled && isFirebaseConfigured, retry: false });
}
