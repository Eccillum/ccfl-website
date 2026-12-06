import { useState } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import PollCard from '../../features/polls/PollCard';
import { pollUpdate } from '../../features/polls/pollUpdate';
import { useContent, useContentMutations } from '../../hooks/useContent';
import type { NewsItem } from '../../features/content';
import { closePoll, createPoll, deletePoll, POLL_TEMPLATES, type Poll } from '../../features/polls/store';
import { usePolls } from '../../features/polls/usePolls';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, ErrorState, Label, Loading, Pill, useConfirm } from '../../ui';

const H2 = { m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 } as const;

/** Value for a datetime-local input, in local time. */
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000);

function CreateForm({ onDone }: { onDone: () => void }) {
  const { create: createNews } = useContentMutations<Record<string, unknown>>('news');
  const [question, setQuestion] = useState('');
  const [intro, setIntro] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [deadline, setDeadline] = useState(localInput(inDays(3)));
  const [anonymous, setAnonymous] = useState(false);
  const [showResults, setShowResults] = useState<Poll['showResults']>('afterClose');
  const create = useMutation({
    mutationFn: async () => {
      const when = new Date(deadline);
      const pollId = await createPoll({ question, options, deadline: when, anonymous, showResults });
      // The poll lives in Headlines: publish the headline that carries it.
      await createNews.mutateAsync(pollUpdate(pollId, question, intro, when));
    },
    onSuccess: onDone,
  });
  const filled = options.map(o => o.trim()).filter(Boolean);
  const valid = question.trim().length > 0 && filled.length >= 2 && new Set(filled.map(o => o.toLowerCase())).size === filled.length && !Number.isNaN(new Date(deadline).getTime()) && new Date(deadline).getTime() > Date.now();

  const template = (t: keyof typeof POLL_TEMPLATES) => { setQuestion(q => POLL_TEMPLATES[t].question || q); setOptions([...POLL_TEMPLATES[t].options]); };

  return (
    <Card>
      <Box component="h2" sx={H2}>NEW POLL</Box>
      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Label>Start from</Label>
        <Pill size="sm" onClick={() => template('reaction')}>Reaction (trade, waiver, big move)</Pill>
        <Pill size="sm" onClick={() => template('yesNo')}>Yes / No</Pill>
      </Box>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <TextField size="small" label="Question" value={question} onChange={e => setQuestion(e.target.value)} inputProps={{ maxLength: 200 }} />
        <TextField size="small" label="Intro for the headline (optional)" value={intro} onChange={e => setIntro(e.target.value)} multiline minRows={2} helperText="Creating the poll also publishes a headline under Headlines > Polls. This text goes at the top of it." />
        <Box sx={{ display: 'grid', gap: 1 }}>
          <Label>Options</Label>
          {options.map((o, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1 }}>
              <TextField size="small" fullWidth placeholder={`Option ${i + 1}`} value={o} onChange={e => setOptions(prev => prev.map((x, j) => (j === i ? e.target.value : x)))} inputProps={{ maxLength: 80 }} />
              {options.length > 2 && <Pill size="sm" onClick={() => setOptions(prev => prev.filter((_, j) => j !== i))}>Remove</Pill>}
            </Box>
          ))}
          {options.length < 8 && <Box><Pill size="sm" onClick={() => setOptions(prev => [...prev, ''])}>Add option</Pill></Box>}
        </Box>
        <TextField size="small" type="datetime-local" label="Closes" value={deadline} onChange={e => setDeadline(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} helperText="Voting ends automatically at this time. You can also close it early." />
        <TextField select size="small" label="Results" value={showResults} onChange={e => setShowResults(e.target.value as Poll['showResults'])} helperText="You always see live results. This is what owners see.">
          <MenuItem value="afterClose">Hidden from owners until the poll closes</MenuItem>
          <MenuItem value="live">Owners see results as votes come in</MenuItem>
        </TextField>
        <FormControlLabel control={<Switch checked={anonymous} onChange={(_, v) => setAnonymous(v)} />} label="Anonymous: nobody, including you, can see who voted for what" />
        {anonymous && <Box sx={{ fontSize: 12, color: color.muted, mt: -1 }}>You will still see who has voted (turnout), just not their choice. This can&apos;t be changed after the poll is created.</Box>}
        {create.error != null && <ErrorState error={create.error} title="Could not create the poll" />}
        <Box><Pill size="sm" variant="primary" disabled={!valid || create.isPending} onClick={() => create.mutate()}>{create.isPending ? 'Creating…' : 'Create poll'}</Pill></Box>
      </Box>
    </Card>
  );
}

/** Create polls and watch the live results. */
export default function AdminPolls() {
  const confirm = useConfirm();
  const qc = useQueryClient();
  const polls = usePolls();
  const [creating, setCreating] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ['polls'] });
  const close = useMutation({ mutationFn: closePoll, onSuccess: refresh });
  const news = useContent<NewsItem>('news', []);
  const { remove: removeNews } = useContentMutations<Record<string, unknown>>('news');
  const remove = useMutation({
    mutationFn: async (id: string) => {
      await deletePoll(id);
      // Take its headline down with it, so Headlines doesn't keep a poll that no longer exists.
      for (const n of news.items.filter(x => x.pollId === id)) await removeNews.mutateAsync(n.id);
    },
    onSuccess: refresh,
  });

  return (
    <>
      <AdminPageHeader title="POLLS" sub="Ask the league a question. Owners vote once and can change their vote until it closes." actions={!creating ? <Pill size="sm" variant="primary" onClick={() => setCreating(true)}>New poll</Pill> : undefined} />
      {creating && <Box sx={{ mb: 3 }}><CreateForm onDone={() => { setCreating(false); void refresh(); }} /></Box>}
      {polls.isLoading ? <Loading /> : polls.error ? <ErrorState error={polls.error} title="Could not load polls" /> : (polls.data ?? []).length === 0 ? <EmptyState>No polls yet.</EmptyState> : (
        <Box sx={{ display: 'grid', gap: 2 }}>
          {polls.data?.map(p => (
            <Box key={p.id}>
              <PollCard poll={p} showVoters onClose={() => { void confirm({ message: 'Close this poll now? Owners will no longer be able to vote.', confirmLabel: 'Close poll' }).then(ok => { if (ok) close.mutate(p.id); }); }} onDelete={() => { void confirm({ message: 'Delete this poll and the headline that carries it? This cannot be undone.', confirmLabel: 'Delete', danger: true }).then(ok => { if (ok) remove.mutate(p.id); }); }} />
              <Box sx={{ fontSize: 11, color: color.muted, mt: 0.5, px: 1, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                {news.items.find(n => n.pollId === p.id) ? <Pill size="sm" to={`/updates/${news.items.find(n => n.pollId === p.id)?.id}`}>Open its headline</Pill> : <span>No headline yet.</span>}
                <span>Poll ID <code>{p.id}</code> (to embed it in another headline)</span>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </>
  );
}
