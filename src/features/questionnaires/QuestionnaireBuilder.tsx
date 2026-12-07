import { useState } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { color, font } from '../../theme/tokens';
import { Card, Label, Pill } from '../../ui';
import { newQuestion, QUESTION_TYPES, type Question, type QuestionnaireDraft, type QuestionType } from './store';

const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

const draftValid = (d: QuestionnaireDraft) =>
  d.title.trim().length > 0 && d.questions.length > 0 && d.questions.every(q => q.prompt.trim().length > 0 && ((q.type !== 'choice' && q.type !== 'multi') || (q.options ?? []).map(o => o.trim()).filter(Boolean).length >= 2));

/** Build or edit a questionnaire. Questions can't change once members have answered, only the title, description and deadline. */
export default function QuestionnaireBuilder({ initial, locked, saving, error, onSave, onCancel }: {
  initial: QuestionnaireDraft; locked?: boolean; saving: boolean; error?: React.ReactNode; onSave: (d: QuestionnaireDraft) => void; onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [questions, setQuestions] = useState<Question[]>(initial.questions);
  const [open, setOpen] = useState<string | null>(null);
  const [deadline, setDeadline] = useState(initial.deadline ? localInput(initial.deadline) : '');

  const set = (i: number, patch: Partial<Question>) => setQuestions(qs => qs.map((q, j) => (j === i ? { ...q, ...patch } : q)));
  const move = (i: number, d: -1 | 1) => setQuestions(qs => { const j = i + d; if (j < 0 || j >= qs.length) return qs; const c = [...qs]; [c[i], c[j]] = [c[j], c[i]]; return c; });
  const draft: QuestionnaireDraft = { title, description, questions, ...(deadline ? { deadline: new Date(deadline) } : {}) };
  const validDeadline = !deadline || !Number.isNaN(new Date(deadline).getTime());

  return (
    <Card>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <TextField size="small" label="Title" value={title} onChange={e => setTitle(e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
        <TextField size="small" label="Description (optional)" value={description} onChange={e => setDescription(e.target.value)} multiline minRows={2} slotProps={{ htmlInput: { maxLength: 1000 } }} />
        <TextField size="small" type="datetime-local" label="Due (optional)" value={deadline} onChange={e => setDeadline(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} helperText="Leave empty to stay open until you close it." />

        <Label>Questions</Label>
        {locked && <Box sx={{ fontSize: 12, color: color.gold }}>Members have already answered, so the questions are locked. Duplicate it to change them.</Box>}
        {questions.length > 3 && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
            <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 700 }}>{questions.length} questions · {questions.filter(q => q.required).length} required</Box>
            {!locked && <Pill size="sm" onClick={() => setQuestions(qs => qs.map(q => ({ ...q, required: false })))}>Make all optional</Pill>}
            {!locked && <Pill size="sm" onClick={() => setQuestions(qs => qs.map(q => ({ ...q, required: true })))}>Make all required</Pill>}
            <Pill size="sm" onClick={() => setOpen(null)}>Collapse all</Pill>
          </Box>
        )}
        {questions.map((q, i) => (
          <Box key={q.id} sx={{ display: 'grid', gap: 1 }}>
          {q.section && open !== q.id && questions.length > 3 && <Box sx={{ fontFamily: font.display, fontSize: 22, color: color.gold, mt: i === 0 ? 0 : 1.5, pb: 0.5, borderBottom: `3px solid ${color.line}` }}>{q.section}</Box>}
          {questions.length > 3 && open !== q.id ? (
            <Box component="button" type="button" onClick={() => setOpen(q.id)} sx={{ all: 'unset', cursor: 'pointer', boxSizing: 'border-box', display: 'grid', gridTemplateColumns: '28px minmax(0,1fr) auto', gap: 1.25, alignItems: 'center', background: color.card2, borderRadius: '12px', px: 1.5, py: 1, border: `2px solid transparent`, '&:hover': { borderColor: color.line }, '&:focus-visible': { outline: `2px solid ${color.cream}` } }}>
              <Box sx={{ fontWeight: 800, color: color.muted }}>{i + 1}</Box>
              <Box sx={{ minWidth: 0 }}>
                <Box sx={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.prompt || 'Untitled question'}</Box>
                <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{QUESTION_TYPES.find(t => t.value === q.type)?.label}{q.options?.length ? ` · ${q.options.length} options` : ''}</Box>
              </Box>
              <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: q.required ? color.gold : color.muted }}>{q.required ? 'REQUIRED' : 'OPTIONAL'}</Box>
            </Box>
          ) : (
          <Box sx={{ background: color.card2, borderRadius: '16px', p: 1.75, display: 'grid', gap: 1.25, border: `2px solid ${questions.length > 3 ? color.line : 'transparent'}` }}>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              <Box sx={{ fontWeight: 800, color: color.muted, width: 22 }}>{i + 1}.</Box>
              <TextField select size="small" value={q.type} disabled={locked} onChange={e => { const t = e.target.value as QuestionType; set(i, { type: t, ...(t === 'choice' || t === 'multi' ? { options: q.options?.length ? q.options : ['', ''] } : {}), ...(t === 'rating' ? { scale: q.scale ?? 5 } : {}) }); }} sx={{ minWidth: 160 }}>
                {QUESTION_TYPES.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
              </TextField>
              <FormControlLabel control={<Switch size="small" checked={q.required} disabled={locked} onChange={(_, v) => set(i, { required: v })} />} label="Required" />
              {!locked && (
                <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
                  <Pill size="sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">Up</Pill>
                  <Pill size="sm" disabled={i === questions.length - 1} onClick={() => move(i, 1)} aria-label="Move down">Down</Pill>
                  <Pill size="sm" onClick={() => setQuestions(qs => qs.filter((_, j) => j !== i))}>Remove</Pill>
                </Box>
              )}
            </Box>
            {!locked && <TextField size="small" fullWidth label={i === 0 ? 'Page title (optional)' : 'Starts a new page titled (optional)'} value={q.section ?? ''} onChange={e => set(i, { section: e.target.value })} slotProps={{ htmlInput: { maxLength: 100 } }} />}
            {locked && q.section && <Box sx={{ fontWeight: 800, color: color.gold }}>{q.section}</Box>}
            <TextField size="small" fullWidth placeholder="Question" value={q.prompt} disabled={locked} onChange={e => set(i, { prompt: e.target.value })} slotProps={{ htmlInput: { maxLength: 300 } }} />
            <TextField size="small" fullWidth placeholder="Help text under the question (optional)" value={q.note ?? ''} disabled={locked} onChange={e => set(i, { note: e.target.value })} slotProps={{ htmlInput: { maxLength: 400 } }} />
            {(q.type === 'choice' || q.type === 'multi') && (
              <Box sx={{ display: 'grid', gap: 0.75 }}>
                {(q.options ?? []).map((o, k) => (
                  <Box key={k} sx={{ display: 'flex', gap: 1 }}>
                    <TextField size="small" fullWidth placeholder={`Option ${k + 1}`} value={o} disabled={locked} onChange={e => set(i, { options: (q.options ?? []).map((x, m) => (m === k ? e.target.value : x)) })} slotProps={{ htmlInput: { maxLength: 100 } }} />
                    {!locked && (q.options ?? []).length > 2 && <Pill size="sm" onClick={() => set(i, { options: (q.options ?? []).filter((_, m) => m !== k) })}>Remove</Pill>}
                  </Box>
                ))}
                {!locked && (q.options ?? []).length < 12 && <Box><Pill size="sm" onClick={() => set(i, { options: [...(q.options ?? []), ''] })}>Add option</Pill></Box>}
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                  <FormControlLabel control={<Switch size="small" checked={!!q.other} disabled={locked} onChange={(_, v) => set(i, { other: v })} />} label='Offer an "Other" box' />
                  {q.type === 'multi' && <TextField size="small" type="number" label="Most they can pick" value={q.maxPick ?? ''} disabled={locked} onChange={e => set(i, { maxPick: e.target.value ? Math.max(1, Math.min(12, Number(e.target.value))) : undefined })} slotProps={{ htmlInput: { min: 1, max: 12 } }} sx={{ width: 170 }} helperText="Empty means no limit" />}
                </Box>
              </Box>
            )}
            {q.type === 'rating' && (
              <TextField select size="small" label="Scale" value={q.scale ?? 5} disabled={locked} onChange={e => set(i, { scale: Number(e.target.value) })} sx={{ maxWidth: 200 }}>
                <MenuItem value={5}>1 to 5</MenuItem>
                <MenuItem value={10}>1 to 10</MenuItem>
              </TextField>
            )}
            {q.type === 'rating' && (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <TextField size="small" label="Low end label" value={q.lowLabel ?? ''} disabled={locked} onChange={e => set(i, { lowLabel: e.target.value })} slotProps={{ htmlInput: { maxLength: 40 } }} />
                <TextField size="small" label="High end label" value={q.highLabel ?? ''} disabled={locked} onChange={e => set(i, { highLabel: e.target.value })} slotProps={{ htmlInput: { maxLength: 40 } }} />
              </Box>
            )}
            {questions.length > 3 && <Box><Pill size="sm" onClick={() => setOpen(null)}>Done</Pill></Box>}
          </Box>
          )}
          </Box>
        ))}
        {!locked && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
            <Label>Add</Label>
            {QUESTION_TYPES.map(t => <Pill key={t.value} size="sm" onClick={() => { const n = newQuestion(t.value); setQuestions(qs => [...qs, n]); setOpen(n.id); }}>{t.label}</Pill>)}
          </Box>
        )}
        {error}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Pill size="sm" variant="primary" disabled={saving || !draftValid(draft) || !validDeadline} onClick={() => onSave(draft)}>{saving ? 'Saving…' : 'Save'}</Pill>
          <Pill size="sm" onClick={onCancel} disabled={saving}>Cancel</Pill>
        </Box>
        {!draftValid(draft) && <Box sx={{ fontSize: 12, color: color.muted }}>Needs a title, at least one question, every question filled in, and two or more options on multiple choice.</Box>}
      </Box>
    </Card>
  );
}
