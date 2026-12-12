import { useEffect } from 'react';
import Box from '@mui/material/Box';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import QuestionnaireForm from '../features/questionnaires/QuestionnaireForm';
import { isQuestionnaireClosed } from '../features/questionnaires/store';
import { useQuestionnaires } from '../features/questionnaires/useQuestionnaires';
import { color, font } from '../theme/tokens';
import { DisplayTitle, EmptyState, ErrorState, Loading } from '../ui';

const H2 = { m: '0 0 12px', pb: 1, fontFamily: font.display, fontWeight: 400, fontSize: 26, borderBottom: `3px solid ${color.line}` } as const;

/** Questionnaires from the commissioner: open ones to fill in, closed ones for the record. */
export default function Questionnaires() {
  const { ready } = useAuth();
  const list = useQuestionnaires();
  const { hash } = useLocation();
  // A shared link ends in #<questionnaire id>: scroll that form into view once the list is on screen.
  useEffect(() => {
    if (!hash || !list.data) return;
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash, list.data]);
  if (!ready) return <Loading />;
  const all = (list.data ?? []).filter(q => q.published);
  const open = all.filter(q => !isQuestionnaireClosed(q));
  const closed = all.filter(q => isQuestionnaireClosed(q));
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
      <DisplayTitle>SAY YOUR PIECE</DisplayTitle>
      {list.isLoading ? <Loading /> : list.error ? <ErrorState error={list.error} title="Could not load questionnaires" /> : (
          <>
            <Box>
              <Box component="h2" sx={H2}>OPEN</Box>
              {open.length === 0 ? <EmptyState>Nothing to fill in right now.</EmptyState> : <Box sx={{ display: 'grid', gap: 2 }}>{open.map(q => <Box key={q.id} id={q.id} sx={{ scrollMarginTop: 16 }}><QuestionnaireForm q={q} /></Box>)}</Box>}
            </Box>
            {closed.length > 0 && (
              <Box>
                <Box component="h2" sx={H2}>CLOSED</Box>
                <Box sx={{ display: 'grid', gap: 2 }}>{closed.map(q => <Box key={q.id} id={q.id} sx={{ scrollMarginTop: 16 }}><QuestionnaireForm q={q} /></Box>)}</Box>
              </Box>
            )}
          </>
        )}
    </Box>
  );
}
