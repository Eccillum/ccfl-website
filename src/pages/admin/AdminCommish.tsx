import { useState } from 'react';
import Box from '@mui/material/Box';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { READY_GROUPS, READY_ITEMS, type ReadyItem } from '../../features/admin/ready';
import { createPoll } from '../../features/polls/store';
import { createQuestionnaire } from '../../features/questionnaires/store';
import { useQuestionnaires } from '../../features/questionnaires/useQuestionnaires';
import { useContentMutations } from '../../hooks/useContent';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, ErrorState, Label, Pill } from '../../ui';

/** The Loader: things Claude made for the commissioner. Load one and it lands as a draft to review. */
export default function AdminCommish() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const questionnaires = useQuestionnaires();
  const { create: createNews } = useContentMutations<Record<string, unknown>>('news');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState<string[]>([]);

  const loaded = (it: ReadyItem) => done.includes(it.id) || (it.kind === 'questionnaire' && (questionnaires.data ?? []).some(q => q.title === it.title));

  const load = async (it: ReadyItem) => {
    setBusy(it.id); setError(null);
    try {
      if (it.kind === 'questionnaire') {
        await createQuestionnaire(it.draft);
        await qc.invalidateQueries({ queryKey: ['questionnaires'] });
        setDone(d => [...d, it.id]);
        navigate('/admin/questionnaires');
      } else if (it.kind === 'poll') {
        await createPoll(it.poll);
        await qc.invalidateQueries({ queryKey: ['polls'] });
        setDone(d => [...d, it.id]);
        navigate('/admin/polls');
      } else if (it.kind === 'feature') {
        await it.action();
        setDone(d => [...d, it.id]);
        if (it.to) navigate(it.to);
      } else {
        const id = await createNews.mutateAsync({ ...it.doc, draft: true });
        setDone(d => [...d, it.id]);
        navigate(`/admin/updates/${id}`);
      }
    } catch (e) { setError(e); } finally { setBusy(null); }
  };

  return (
    <>
      <AdminPageHeader title="LOADER" sub="Things I've built for you, sorted by what they are. Load one and it lands as a draft you can review before anything goes public." />
      {error != null && <Box sx={{ mb: 2 }}><ErrorState error={error} title="Could not load it" /></Box>}
      {READY_GROUPS.map(g => {
        const items = READY_ITEMS.filter(it => it.kind === g.kind);
        return (
          <Box key={g.kind} sx={{ mb: 3 }}>
            <Label>{g.label}</Label>
            {items.length === 0 ? <EmptyState>{g.empty}</EmptyState> : (
              <Box sx={{ display: 'grid', gap: 1.25, mt: 1 }}>
                {items.map(it => (
                  <Card key={it.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    <Box sx={{ flex: 1, minWidth: 220 }}>
                      <Box sx={{ fontFamily: font.display, fontSize: 20 }}>{it.title}</Box>
                      <Box sx={{ fontSize: 13, color: color.muted, mt: 0.5 }}>{it.note}</Box>
                    </Box>
                    {loaded(it) ? <Box sx={{ fontSize: 13, color: color.muted, fontWeight: 700 }}>Already loaded</Box> : <Pill size="sm" variant="primary" disabled={busy !== null} onClick={() => void load(it)}>{busy === it.id ? 'Loading…' : 'Load'}</Pill>}
                  </Card>
                ))}
              </Box>
            )}
          </Box>
        );
      })}
    </>
  );
}
