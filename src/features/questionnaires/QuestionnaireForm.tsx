import { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { color, font } from '../../theme/tokens';
import { Card, ErrorState, Pill, Tag } from '../../ui';
import { answerText, getMyResponse, isQuestionnaireClosed, submitResponse, type Answer, type Question, type Questionnaire } from './store';

const when = (d: Date) => d.toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

function Choice({ on, children, onClick, disabled }: { on: boolean; children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <Box component="button" type="button" disabled={disabled} onClick={onClick} aria-pressed={on}
      sx={{ all: 'unset', boxSizing: 'border-box', cursor: disabled ? 'default' : 'pointer', px: 1.75, py: 0.9, borderRadius: '12px', border: `2px solid ${on ? color.gold : color.line}`, background: on ? 'rgba(255,201,60,0.12)' : 'transparent', fontWeight: 700, fontSize: 14, '&:hover': disabled ? undefined : { borderColor: color.cream }, '&:focus-visible': { outline: `2px solid ${color.cream}`, outlineOffset: 2 } }}>
      {children}
    </Box>
  );
}

function Field({ q, value, onChange, disabled }: { q: Question; value: Answer | undefined; onChange: (v: Answer) => void; disabled?: boolean }) {
  if (q.type === 'text') return <TextField multiline minRows={2} fullWidth size="small" value={(value as string) ?? ''} onChange={e => onChange(e.target.value)} disabled={disabled} slotProps={{ htmlInput: { maxLength: 2000 } }} />;
  if (q.type === 'yesno') return <Box sx={{ display: 'flex', gap: 1 }}><Choice on={value === true} disabled={disabled} onClick={() => onChange(true)}>Yes</Choice><Choice on={value === false} disabled={disabled} onClick={() => onChange(false)}>No</Choice></Box>;
  if (q.type === 'rating') {
    const scale = q.scale ?? 5;
    return <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>{Array.from({ length: scale }, (_, i) => i + 1).map(n => <Choice key={n} on={value === n} disabled={disabled} onClick={() => onChange(n)}>{n}</Choice>)}</Box>;
  }
  return <Box sx={{ display: 'grid', gap: 0.75, justifyItems: 'start' }}>{(q.options ?? []).map(o => <Choice key={o} on={value === o} disabled={disabled} onClick={() => onChange(o)}>{o}</Choice>)}</Box>;
}

const isBlank = (v: Answer | undefined) => v === undefined || (typeof v === 'string' && v.trim() === '');

/** The owner's view of one questionnaire: fill it in once, then see what you sent. */
export default function QuestionnaireForm({ q }: { q: Questionnaire }) {
  const { user, team } = useAuth();
  const qc = useQueryClient();
  const closed = isQuestionnaireClosed(q);
  const canRespond = !!user?.email && !!team; // only managers answer
  const mine = useQuery({ queryKey: ['questionnaire', q.id, 'mine', user?.email], queryFn: () => getMyResponse(q.id, user!.email!), enabled: canRespond, retry: false });
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [missing, setMissing] = useState<string[]>([]);
  const send = useMutation({ mutationFn: () => submitResponse(q.id, answers), onSuccess: () => qc.invalidateQueries({ queryKey: ['questionnaire', q.id] }) });

  const done = mine.data ?? null;
  const submit = () => {
    const lacking = q.questions.filter(x => x.required && isBlank(answers[x.id])).map(x => x.id);
    setMissing(lacking);
    if (lacking.length === 0) send.mutate();
  };

  return (
    <Card>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 1 }}>
        {done ? <Tag tone="green">Submitted</Tag> : closed ? <Tag tone="cream">Closed</Tag> : <Tag tone="gold">To do</Tag>}
        {q.deadline && !closed && <Box sx={{ ml: 'auto', fontSize: 11, color: color.muted, fontWeight: 700 }}>Due {when(q.deadline.toDate())}</Box>}
        {done?.submittedAt && <Box sx={{ ml: 'auto', fontSize: 11, color: color.muted, fontWeight: 700 }}>Sent {when(done.submittedAt.toDate())}</Box>}
      </Box>
      <Box sx={{ fontFamily: font.display, fontSize: 26, lineHeight: 1.15 }}>{q.title}</Box>
      {q.description && <Box sx={{ color: color.muted, mt: 0.75, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{q.description}</Box>}

      {!canRespond ? <Box sx={{ mt: 1.5, color: color.muted, fontSize: 13 }}>{user ? 'Only team managers can respond. Your account is not linked to a team.' : 'Log in to respond.'}</Box>
        : mine.isLoading ? <Box sx={{ mt: 1.5, color: color.muted, fontSize: 13 }}>Loading…</Box>
        : done ? (
          <Box sx={{ mt: 2, display: 'grid', gap: 1.5 }}>
            <Box sx={{ fontSize: 12, color: color.muted }}>Thanks, you have already submitted this. Here is what you sent.</Box>
            {q.questions.map(x => (
              <Box key={x.id}>
                <Box sx={{ fontWeight: 800, fontSize: 14 }}>{x.prompt}</Box>
                <Box sx={{ color: color.muted, whiteSpace: 'pre-wrap' }}>{answerText(x, done.answers[x.id]) || 'No answer'}</Box>
              </Box>
            ))}
          </Box>
        ) : closed ? <Box sx={{ mt: 1.5, color: color.muted, fontSize: 13 }}>This questionnaire is closed and you did not submit a response.</Box>
        : (
          <Box sx={{ mt: 2, display: 'grid', gap: 2.5 }}>
            {q.questions.map(x => (
              <Box key={x.id}>
                <Box sx={{ fontWeight: 800, mb: 0.75 }}>{x.prompt}{x.required && <Box component="span" sx={{ color: color.red }}> *</Box>}</Box>
                <Field q={x} value={answers[x.id]} onChange={v => { setMissing(m => m.filter(id => id !== x.id)); setAnswers(a => ({ ...a, [x.id]: v })); }} />
                {missing.includes(x.id) && <Box role="alert" sx={{ color: color.red, fontSize: 12, mt: 0.5 }}>This question needs an answer.</Box>}
              </Box>
            ))}
            {send.error != null && <ErrorState error={send.error} title="Could not submit" />}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Pill variant="primary" disabled={send.isPending} onClick={submit}>{send.isPending ? 'Sending…' : 'Submit'}</Pill>
              <Box sx={{ fontSize: 12, color: color.muted }}>You can only submit once. Fields marked * are required.</Box>
            </Box>
          </Box>
        )}
    </Card>
  );
}
