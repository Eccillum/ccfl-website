import { useState } from 'react';
import Box from '@mui/material/Box';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import QuestionnaireBuilder from '../../features/questionnaires/QuestionnaireBuilder';
import QuestionnaireResults from '../../features/questionnaires/QuestionnaireResults';
import {
  closeQuestionnaire, createQuestionnaire, deleteQuestionnaire, isQuestionnaireClosed, listResponses, newQuestion, publishQuestionnaire, updateQuestionnaire,
  type Questionnaire, type QuestionnaireDraft,
} from '../../features/questionnaires/store';
import { useQuestionnaires } from '../../features/questionnaires/useQuestionnaires';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, ErrorState, Loading, Pill, Tag, useConfirm } from '../../ui';

const blank = (): QuestionnaireDraft => ({ title: '', description: '', questions: [newQuestion('text')] });

/** Build questionnaires, publish them to members, and read the answers. */
export default function AdminQuestionnaires() {
  const confirm = useConfirm();
  const qc = useQueryClient();
  const list = useQuestionnaires();
  const [editing, setEditing] = useState<{ id?: string; draft: QuestionnaireDraft; locked: boolean } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ['questionnaires'] });
  const save = useMutation({
    mutationFn: (d: QuestionnaireDraft) => (editing?.id ? updateQuestionnaire(editing.id, d) : createQuestionnaire(d)),
    onSuccess: () => { setEditing(null); void refresh(); },
  });
  const act = useMutation({ mutationFn: (fn: () => Promise<void>) => fn(), onSuccess: refresh });
  // Counting answers also tells us whether the questions are safe to edit.
  const edit = async (q: Questionnaire) => {
    const n = (await listResponses(q.id)).length;
    setEditing({ id: q.id, draft: { title: q.title, description: q.description ?? '', questions: q.questions, ...(q.deadline ? { deadline: q.deadline.toDate() } : {}) }, locked: n > 0 });
  };
  const duplicate = (q: Questionnaire) => setEditing({ draft: { title: `${q.title} (copy)`, description: q.description ?? '', questions: q.questions.map(x => ({ ...newQuestion(x.type), prompt: x.prompt, required: x.required, ...(x.options ? { options: [...x.options] } : {}), ...(x.scale ? { scale: x.scale } : {}) })) }, locked: false });

  return (
    <>
      <AdminPageHeader title="QUESTIONNAIRES" sub="Ask every owner the same questions. Each owner can submit once, and you see who answered what." actions={!editing ? <Pill size="sm" variant="primary" onClick={() => setEditing({ draft: blank(), locked: false })}>New questionnaire</Pill> : undefined} />
      {editing && (
        <Box sx={{ mb: 3 }}>
          <QuestionnaireBuilder initial={editing.draft} locked={editing.locked} saving={save.isPending} error={save.error != null ? <ErrorState error={save.error} title="Could not save" /> : undefined} onSave={d => save.mutate(d)} onCancel={() => setEditing(null)} />
        </Box>
      )}
      {list.isLoading ? <Loading /> : list.error ? <ErrorState error={list.error} title="Could not load questionnaires" /> : (list.data ?? []).length === 0 ? <EmptyState>No questionnaires yet.</EmptyState> : (
        <Box sx={{ display: 'grid', gap: 2 }}>
          {list.data?.map(q => {
            const closed = isQuestionnaireClosed(q);
            return (
              <Box key={q.id} sx={{ display: 'grid', gap: 1.5 }}>
                <Card>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                    {!q.published ? <Tag tone="gold">Draft</Tag> : closed ? <Tag tone="cream">Closed</Tag> : <Tag tone="green">Open</Tag>}
                    <Box sx={{ fontFamily: font.display, fontSize: 24 }}>{q.title}</Box>
                    <Box sx={{ ml: 'auto', fontSize: 12, color: color.muted, fontWeight: 700 }}>{q.questions.length} question{q.questions.length === 1 ? '' : 's'}{q.deadline ? ` · due ${q.deadline.toDate().toLocaleDateString([], { month: 'short', day: 'numeric' })}` : ''}</Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.5 }}>
                    {!q.published && <Pill size="sm" variant="primary" disabled={act.isPending} onClick={() => { void confirm({ message: 'Publish this to every member? Questions lock once someone answers.', confirmLabel: 'Publish' }).then(ok => { if (ok) act.mutate(() => publishQuestionnaire(q.id)); }); }}>Publish</Pill>}
                    {q.published && <Pill size="sm" active={open === q.id} onClick={() => setOpen(open === q.id ? null : q.id)}>{open === q.id ? 'Hide results' : 'Results'}</Pill>}
                    <Pill size="sm" onClick={() => void edit(q)}>Edit</Pill>
                    <Pill size="sm" onClick={() => duplicate(q)}>Duplicate</Pill>
                    {q.published && !closed && <Pill size="sm" disabled={act.isPending} onClick={() => { void confirm({ message: 'Close this now? Members will no longer be able to submit.', confirmLabel: 'Close now' }).then(ok => { if (ok) act.mutate(() => closeQuestionnaire(q.id)); }); }}>Close now</Pill>}
                    <Pill size="sm" disabled={act.isPending} onClick={() => { void confirm({ message: 'Delete this questionnaire? Its responses stay in the database but will no longer be shown.', confirmLabel: 'Delete', danger: true }).then(ok => { if (ok) act.mutate(() => deleteQuestionnaire(q.id)); }); }}>Delete</Pill>
                  </Box>
                </Card>
                {open === q.id && <QuestionnaireResults q={q} />}
              </Box>
            );
          })}
        </Box>
      )}
      {act.error != null && <Box sx={{ mt: 2 }}><ErrorState error={act.error} title="That did not work" /></Box>}
    </>
  );
}
