import Box from '@mui/material/Box';
import { useQueries } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { getMyResponse, isQuestionnaireClosed } from '../features/questionnaires/store';
import { useQuestionnaires } from '../features/questionnaires/useQuestionnaires';
import { color } from '../theme/tokens';

/** A strip for managers who still owe an open questionnaire. It goes away once they have submitted. */
export default function TodoBanner() {
  const { user, team } = useAuth();
  const manager = !!user?.email && !!team;
  const list = useQuestionnaires(manager);
  const open = (list.data ?? []).filter(q => q.published && !isQuestionnaireClosed(q));
  const mine = useQueries({ queries: open.map(q => ({ queryKey: ['questionnaire', q.id, 'mine', user?.email], queryFn: () => getMyResponse(q.id, user!.email!), enabled: manager, retry: false })) });
  if (!manager) return null;
  const owed = open.filter((_, i) => mine[i]?.isSuccess && !mine[i].data);
  if (owed.length === 0) return null;
  const first = owed[0];
  return (
    <Box component={RouterLink} to="/questionnaires" role="status" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap', gap: 0.75, textAlign: 'center', textDecoration: 'none', background: color.green, color: color.ground, borderRadius: '999px', px: 2.5, py: 0.75, mt: 1.5, fontSize: 13, letterSpacing: '0.04em', '&:hover': { filter: 'brightness(1.06)' } }}>
      <Box component="span" sx={{ fontWeight: 800 }}>{owed.length === 1 ? `You still need to fill out: ${first.title}` : `You have ${owed.length} questionnaires to fill out`}</Box>
      {first.deadline && <Box component="span" sx={{ fontWeight: 700 }}>· due {first.deadline.toDate().toLocaleDateString([], { month: 'short', day: 'numeric' })}</Box>}
      <Box component="span" sx={{ fontWeight: 800, textDecoration: 'underline' }}>Fill it out</Box>
    </Box>
  );
}
