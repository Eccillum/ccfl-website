import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { color, font } from '../../theme/tokens';
import { Card, ErrorState, Pill, Tag } from '../../ui';
import { answerText, getMyResponse, uploadAnswerPhoto, isQuestionnaireClosed, pagesOf, submitResponse, type Answer, type Question, type Questionnaire } from './store';

const when = (d: Date) => d.toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

function Choice({ on, children, onClick, disabled }: { on: boolean; children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <Box component="button" type="button" disabled={disabled} onClick={onClick} aria-pressed={on}
      sx={{ all: 'unset', boxSizing: 'border-box', cursor: disabled ? 'default' : 'pointer', px: 1.75, py: 0.9, borderRadius: '12px', border: `2px solid ${on ? color.gold : color.line}`, background: on ? 'rgba(255,201,60,0.12)' : 'transparent', fontWeight: 700, fontSize: 14, '&:hover': disabled ? undefined : { borderColor: color.cream }, '&:focus-visible': { outline: `2px solid ${color.cream}`, outlineOffset: 2 } }}>
      {children}
    </Box>
  );
}

function OtherBox({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return <TextField autoFocus size="small" placeholder="Other" value={value} onChange={e => onChange(e.target.value)} disabled={disabled} slotProps={{ htmlInput: { maxLength: 200, 'aria-label': 'Other' } }} sx={{ minWidth: 240 }} />;
}

function PhotoField({ qid, value, onChange, disabled }: { qid: string; value: Answer | undefined; onChange: (v: Answer) => void; disabled?: boolean }) {
  const { user } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const url = typeof value === 'string' ? value : '';
  const pick = async (file?: File) => {
    if (!file || !user?.email) return;
    setBusy(true); setError('');
    try { onChange(await uploadAnswerPhoto(qid, user.email, file)); }
    catch (e) { setError(e instanceof Error ? e.message : 'The upload failed. Try again.'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  };
  return (
    <Box sx={{ display: 'grid', gap: 1, justifyItems: 'start' }}>
      <input ref={input} type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} />
      {url && <Box component="img" src={url} alt="Your uploaded photo" sx={{ maxWidth: 220, maxHeight: 260, borderRadius: '12px', border: `2px solid ${color.line}`, objectFit: 'cover' }} />}
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
        <Pill size="sm" disabled={disabled || busy} onClick={() => input.current?.click()}>{busy ? 'Uploading…' : url ? 'Choose a different photo' : 'Upload a photo'}</Pill>
        {url && !busy && <Pill size="sm" disabled={disabled} onClick={() => onChange('')}>Remove</Pill>}
      </Box>
      {error && <Box role="alert" sx={{ color: color.redText, fontSize: 12 }}>{error}</Box>}
    </Box>
  );
}

function Field({ q, qid, value, onChange, disabled }: { q: Question; qid: string; value: Answer | undefined; onChange: (v: Answer) => void; disabled?: boolean }) {
  const options = q.options ?? [];
  const [otherOpen, setOtherOpen] = useState(false);
  if (q.type === 'photo') return <PhotoField qid={qid} value={value} onChange={onChange} disabled={disabled} />;
  if (q.type === 'text') return <TextField multiline minRows={2} fullWidth size="small" value={(value as string) ?? ''} onChange={e => onChange(e.target.value)} disabled={disabled} slotProps={{ htmlInput: { maxLength: 2000 } }} />;
  if (q.type === 'yesno') return <Box sx={{ display: 'flex', gap: 1 }}><Choice on={value === true} disabled={disabled} onClick={() => onChange(true)}>Yes</Choice><Choice on={value === false} disabled={disabled} onClick={() => onChange(false)}>No</Choice></Box>;
  if (q.type === 'rating') {
    const scale = q.scale ?? 5;
    return (
      <Box sx={{ width: 'fit-content', maxWidth: '100%' }}>
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>{Array.from({ length: scale }, (_, i) => i + 1).map(n => <Choice key={n} on={value === n} disabled={disabled} onClick={() => onChange(n)}>{n}</Choice>)}</Box>
        {(q.lowLabel || q.highLabel) && <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mt: 0.5, fontSize: 12, color: color.muted, fontWeight: 700 }}><span>1 = {q.lowLabel}</span><span>{scale} = {q.highLabel}</span></Box>}
      </Box>
    );
  }
  if (q.type === 'multi') {
    const picked = Array.isArray(value) ? value : [];
    const typed = picked.find(x => !options.includes(x)) ?? '';
    const limit = q.maxPick ?? 99;
    const chosen = picked.filter(x => options.includes(x));
    const setAll = (opts: string[], other: string) => onChange([...opts, ...(other.trim() ? [other] : [])]);
    const full = picked.length >= limit;
    return (
      <Box sx={{ display: 'grid', gap: 0.75, justifyItems: 'start' }}>
        {q.maxPick && <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 700 }}>Pick up to {q.maxPick} · {picked.length} chosen</Box>}
        {options.map(o => <Choice key={o} on={chosen.includes(o)} disabled={disabled || (full && !chosen.includes(o))} onClick={() => setAll(chosen.includes(o) ? chosen.filter(x => x !== o) : [...chosen, o], typed)}>{o}</Choice>)}
        {q.other && <Choice on={otherOpen || !!typed} disabled={disabled || (full && !typed && !otherOpen)} onClick={() => { if (otherOpen || typed) { setOtherOpen(false); setAll(chosen, ''); } else setOtherOpen(true); }}>Other</Choice>}
        {q.other && (otherOpen || !!typed) && <OtherBox value={typed} disabled={disabled} onChange={v => setAll(chosen, v)} />}
      </Box>
    );
  }
  const typed = typeof value === 'string' && !options.includes(value) ? value : '';
  return (
    <Box sx={{ display: 'grid', gap: 0.75, justifyItems: 'start' }}>
      {options.map(o => <Choice key={o} on={value === o} disabled={disabled} onClick={() => { setOtherOpen(false); onChange(o); }}>{o}</Choice>)}
      {q.other && <Choice on={otherOpen || !!typed} disabled={disabled} onClick={() => { setOtherOpen(true); if (!typed) onChange(''); }}>Other</Choice>}
      {q.other && (otherOpen || !!typed) && <OtherBox value={typed} disabled={disabled} onChange={v => onChange(v)} />}
    </Box>
  );
}

const isBlank = (v: Answer | undefined) => v === undefined || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);

/** The owner's view of one questionnaire: fill it in once, then see what you sent. */
export default function QuestionnaireForm({ q }: { q: Questionnaire }) {
  const { user, team } = useAuth();
  const qc = useQueryClient();
  const closed = isQuestionnaireClosed(q);
  const canRespond = !!user?.email && !!team; // only managers answer
  const mine = useQuery({ queryKey: ['questionnaire', q.id, 'mine', user?.email], queryFn: () => getMyResponse(q.id, user!.email!), enabled: canRespond, retry: false });
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [missing, setMissing] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const pages = pagesOf(q.questions);
  const last = page >= pages.length - 1;
  const send = useMutation({ mutationFn: () => submitResponse(q.id, answers), onSuccess: () => qc.invalidateQueries({ queryKey: ['questionnaire', q.id] }) });

  const done = mine.data ?? null;
  const next = () => {
    const lacking = (pages[page]?.questions ?? []).filter(x => x.required && isBlank(answers[x.id])).map(x => x.id);
    setMissing(lacking);
    if (lacking.length) return;
    if (!last) { setPage(p => p + 1); window.scrollTo({ top: 0 }); } else send.mutate();
  };
  const back = () => { setMissing([]); setPage(p => Math.max(0, p - 1)); window.scrollTo({ top: 0 }); };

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
                {x.section && <Box sx={{ fontFamily: font.display, fontSize: 20, color: color.gold, mt: 1 }}>{x.section}</Box>}
                <Box sx={{ fontWeight: 800, fontSize: 14 }}>{x.prompt}</Box>
                {x.type === 'photo' && done.answers[x.id] ? <Box component="img" src={String(done.answers[x.id])} alt="Your photo" sx={{ maxWidth: 200, borderRadius: '12px', mt: 0.5 }} /> : <Box sx={{ color: color.muted, whiteSpace: 'pre-wrap' }}>{answerText(x, done.answers[x.id]) || 'No answer'}</Box>}
              </Box>
            ))}
          </Box>
        ) : closed ? <Box sx={{ mt: 1.5, color: color.muted, fontSize: 13 }}>This questionnaire is closed and you did not submit a response.</Box>
        : (
          <Box sx={{ mt: 2, display: 'grid', gap: 2.5 }}>
            {pages.length > 1 && <Box sx={{ fontSize: 12, fontWeight: 800, color: color.muted, letterSpacing: '0.08em' }}>PAGE {page + 1} OF {pages.length}</Box>}
            {pages[page]?.title && <Box sx={{ fontFamily: font.display, fontSize: 24, color: color.gold }}>{pages[page].title}</Box>}
            {(pages[page]?.questions ?? []).map(x => (
              <Box key={x.id}>
                <Box sx={{ fontWeight: 800, mb: x.note ? 0.25 : 0.75 }}>{x.prompt}{x.required && <Box component="span" sx={{ color: color.redText }}> *</Box>}</Box>
                {x.note && <Box sx={{ color: color.muted, fontSize: 13, lineHeight: 1.5, mb: 0.75, whiteSpace: 'pre-wrap' }}>{x.note}</Box>}
                <Field q={x} qid={q.id} value={answers[x.id]} onChange={v => { setMissing(m => m.filter(id => id !== x.id)); setAnswers(a => ({ ...a, [x.id]: v })); }} />
                {missing.includes(x.id) && <Box role="alert" sx={{ color: color.redText, fontSize: 12, mt: 0.5 }}>This question needs an answer.</Box>}
              </Box>
            ))}
            {send.error != null && <ErrorState error={send.error} title="Could not submit" />}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              {page > 0 && <Pill onClick={back} disabled={send.isPending}>Back</Pill>}
              <Pill variant="primary" disabled={send.isPending} onClick={next}>{send.isPending ? 'Sending…' : last ? 'Submit' : 'Next'}</Pill>
              <Box sx={{ fontSize: 12, color: color.muted }}>{last ? 'You can only submit once.' : 'Your answers are kept while you move between pages.'}</Box>
            </Box>
          </Box>
        )}
    </Card>
  );
}
