import Box from '@mui/material/Box';
import { useAuth } from '../auth/AuthContext';
import QuestionnaireForm from '../features/questionnaires/QuestionnaireForm';
import { isQuestionnaireClosed } from '../features/questionnaires/store';
import { useQuestionnaires } from '../features/questionnaires/useQuestionnaires';
import { color, font } from '../theme/tokens';
import { DisplayTitle, EmptyState, ErrorState, Loading } from '../ui';

const H2 = { m: '0 0 12px', pb: 1, fontFamily: font.display, fontWeight: 400, fontSize: 26, borderBottom: `3px solid ${color.line}` } as const;

/** Questionnaires from the commissioner: open ones to fill in, closed ones for the record. */
export default function Questionnaires() {
  const { isMember, isCommissioner, ready } = useAuth();
  const list = useQuestionnaires(isMember || isCommissioner);
  if (!ready) return <Loading />;
  const all = (list.data ?? []).filter(q => q.published);
  const open = all.filter(q => !isQuestionnaireClosed(q));
  const closed = all.filter(q => isQuestionnaireClosed(q));
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
      <DisplayTitle>SAY YOUR PIECE</DisplayTitle>
      {!isMember && !isCommissioner ? <EmptyState>Log in with an approved league account to see questionnaires.</EmptyState>
        : list.isLoading ? <Loading /> : list.error ? <ErrorState error={list.error} title="Could not load questionnaires" /> : (
          <>
            <Box>
              <Box component="h2" sx={H2}>OPEN</Box>
              {open.length === 0 ? <EmptyState>Nothing to fill in right now.</EmptyState> : <Box sx={{ display: 'grid', gap: 2 }}>{open.map(q => <QuestionnaireForm key={q.id} q={q} />)}</Box>}
            </Box>
            {closed.length > 0 && (
              <Box>
                <Box component="h2" sx={H2}>CLOSED</Box>
                <Box sx={{ display: 'grid', gap: 2 }}>{closed.map(q => <QuestionnaireForm key={q.id} q={q} />)}</Box>
              </Box>
            )}
          </>
        )}
    </Box>
  );
}
