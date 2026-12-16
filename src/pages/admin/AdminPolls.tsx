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
import { closePoll, createPoll, deletePoll, LEAGUE_QUORUM, MIN_VOTE_HOURS, POLL_TEMPLATES, VOTE_LEVELS, type Poll } from '../../features/polls/store';
import { useRosterNames } from '../../features/petitions/useRosterNames';
import { deletePetition, PETITION_SIGNATURES, setPetitionStatus, usePetitions } from '../../features/petitions/store';
import { topOfHourAhead } from '../../features/polls/time';
import { usePolls } from '../../features/polls/usePolls';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, ErrorState, Label, Loading, Pill, useConfirm } from '../../ui';

const H2 = { m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 } as const;

/** Value for a datetime-local input, in local time. */
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

function CreateForm({ onDone, preset }: { onDone: () => void; preset?: { question: string; intro: string } }) {
  const { create: createNews } = useContentMutations<Record<string, unknown>>('news');
  const [question, setQuestion] = useState(preset?.question ?? '');
  const [intro, setIntro] = useState(preset?.intro ?? '');
  const [official, setOfficial] = useState(!!preset);
  const [level, setLevel] = useState<keyof typeof VOTE_LEVELS>('standard');
  const [options, setOptions] = useState(['', '']);
  const [deadline, setDeadline] = useState(localInput(topOfHourAhead(24)));
  const [kind, setKind] = useState<'poll' | 'ack'>('poll');
  const [anonymous, setAnonymous] = useState(false);
  const [showResults, setShowResults] = useState<Poll['showResults']>('afterClose');
  const create = useMutation({
    mutationFn: async () => {
      const when = new Date(deadline);
      const pollId = await createPoll({ question, options, deadline: when, anonymous, showResults, ...(official ? { leagueVote: { quorum: LEAGUE_QUORUM, threshold: VOTE_LEVELS[level].threshold } } : {}) });
      // The poll lives in Headlines: publish the headline that carries it.
      await createNews.mutateAsync(pollUpdate(pollId, question, intro, when, official));
    },
    onSuccess: onDone,
  });
  const filled = options.map(o => o.trim()).filter(Boolean);
  const minClose = Date.now() + (official ? MIN_VOTE_HOURS * 3_600_000 : 0);
  const valid = question.trim().length > 0 && (official || filled.length >= (kind === 'ack' ? 1 : 2)) && new Set(filled.map(o => o.toLowerCase())).size === filled.length && !Number.isNaN(new Date(deadline).getTime()) && new Date(deadline).getTime() > minClose;

  const template = (t: keyof typeof POLL_TEMPLATES) => { setQuestion(q => POLL_TEMPLATES[t].question || q); setOptions([...POLL_TEMPLATES[t].options]); };

  return (
    <Card>
      <Box component="h2" sx={H2}>NEW POLL</Box>
      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Label>Start from</Label>
        <Pill size="sm" onClick={() => { setKind('poll'); template('reaction'); }}>Reaction (trade, waiver, big move)</Pill>
        <Pill size="sm" onClick={() => { setKind('poll'); template('yesNo'); }}>Yes / No</Pill>
        <Pill size="sm" onClick={() => { setKind('ack'); setOfficial(false); template('acknowledge'); }}>Acknowledgment</Pill>
      </Box>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <FormControlLabel control={<Switch checked={official} onChange={(_, v) => { setOfficial(v); if (v) { setKind('poll'); setDeadline(localInput(topOfHourAhead(MIN_VOTE_HOURS))); } else setDeadline(localInput(topOfHourAhead(24))); }} />} label="Official league vote (Charter 1.6): Yes / No / Abstain, quorum and pass level enforced" />
        {official && (
          <>
            <TextField select size="small" label="Pass level" value={level} onChange={e => setLevel(e.target.value as keyof typeof VOTE_LEVELS)} helperText={`Needs ${LEAGUE_QUORUM} of 12 owners to take part. The voting window must be at least ${MIN_VOTE_HOURS} hours.`}>
              {Object.entries(VOTE_LEVELS).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
            </TextField>
            <Box sx={{ fontSize: 12, color: color.muted, mt: -1 }}>When it closes, the headline shows the ruling: passed, failed, or no quorum. Put the exact wording of the proposal in the question or the intro.</Box>
          </>
        )}
        <TextField size="small" label="Question" value={question} onChange={e => setQuestion(e.target.value)} inputProps={{ maxLength: 200 }} />
        <TextField size="small" label="Intro for the headline (optional)" value={intro} onChange={e => setIntro(e.target.value)} multiline minRows={2} helperText="Creating the poll also publishes a headline under Headlines > Polls. This text goes at the top of it." />
        {!official && <Box sx={{ display: 'grid', gap: 1 }}>
          <Label>Options</Label>
          {options.map((o, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1 }}>
              <TextField size="small" fullWidth placeholder={`Option ${i + 1}`} value={o} onChange={e => setOptions(prev => prev.map((x, j) => (j === i ? e.target.value : x)))} inputProps={{ maxLength: 80 }} />
              {options.length > (kind === 'ack' ? 1 : 2) && <Pill size="sm" onClick={() => setOptions(prev => prev.filter((_, j) => j !== i))}>Remove</Pill>}
            </Box>
          ))}
          {options.length < 8 && <Box><Pill size="sm" onClick={() => setOptions(prev => [...prev, ''])}>Add option</Pill></Box>}
        </Box>}
        <Box>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <TextField size="small" type="date" label="Closes on" value={deadline.slice(0, 10)} onChange={e => e.target.value && setDeadline(`${e.target.value}T${deadline.slice(11, 13)}:00`)} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField select size="small" label="At" value={deadline.slice(11, 13)} onChange={e => setDeadline(`${deadline.slice(0, 10)}T${e.target.value}:00`)} sx={{ minWidth: 130 }}>
              {Array.from({ length: 24 }, (_, h) => <MenuItem key={h} value={String(h).padStart(2, '0')}>{`${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`}</MenuItem>)}
            </TextField>
          </Box>
          <Box sx={{ fontSize: 12, color: color.muted, mt: 0.75 }}>Voting ends automatically at this time, always on the hour. Starts 24 hours out (72 for an official vote). You can also close it early.</Box>
        </Box>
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

/** Petitions from owners. At 3 signatures the commissioner has to put it to a vote (Charter 1.6.1). */
function PetitionsPanel({ onVote }: { onVote: (p: { id: string; question: string; intro: string }) => void }) {
  const qc = useQueryClient();
  const confirm = useConfirm();
  const list = usePetitions();
  const nameOf = useRosterNames();
  const refresh = () => qc.invalidateQueries({ queryKey: ['petitions'] });
  const status = useMutation({ mutationFn: ({ id, s }: { id: string; s: 'voted' | 'dismissed' }) => setPetitionStatus(id, s), onSuccess: refresh });
  const del = useMutation({ mutationFn: deletePetition, onSuccess: refresh });
  const open = (list.data ?? []).filter(p => p.status === 'open');
  if (open.length === 0) return null;
  return (
    <Card sx={{ mb: 3 }}>
      <Box component="h2" sx={H2}>PETITIONS</Box>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {open.map(p => {
          const enough = p.signers.length >= PETITION_SIGNATURES;
          return (
            <Box key={p.id} sx={{ borderTop: `1px solid ${color.line}`, pt: 1.5 }}>
              <Box sx={{ fontWeight: 800 }}>{p.title}</Box>
              {p.body && <Box sx={{ fontSize: 13, color: color.muted, whiteSpace: 'pre-wrap', mt: 0.5 }}>{p.body}</Box>}
              <Box sx={{ fontSize: 12, color: enough ? color.gold : color.muted, mt: 0.5, fontWeight: 700 }}>
                {p.signers.length} of {PETITION_SIGNATURES} signatures{enough ? ': you have to put this to a vote' : ''} · {p.signers.map(nameOf).join(', ')}
              </Box>
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Pill size="sm" variant={enough ? 'primary' : undefined} onClick={() => { onVote({ id: p.id, question: p.title, intro: p.body }); }}>Open a vote</Pill>
                <Pill size="sm" onClick={() => { void confirm({ message: 'Dismiss this petition?', confirmLabel: 'Dismiss' }).then(ok => { if (ok) status.mutate({ id: p.id, s: 'dismissed' }); }); }}>Dismiss</Pill>
                <Pill size="sm" onClick={() => { void confirm({ message: 'Delete this petition?', confirmLabel: 'Delete', danger: true }).then(ok => { if (ok) del.mutate(p.id); }); }}>Delete</Pill>
              </Box>
            </Box>
          );
        })}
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
  const [preset, setPreset] = useState<{ id: string; question: string; intro: string }>();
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
      <AdminPageHeader title="POLLS" sub="Managers vote once. Votes are final." actions={!creating ? <Pill size="sm" variant="primary" onClick={() => setCreating(true)}>New poll</Pill> : undefined} />
      <PetitionsPanel onVote={p => { setPreset(p); setCreating(true); }} />
      {creating && <Box sx={{ mb: 3 }}><CreateForm key={preset?.id ?? 'new'} preset={preset} onDone={() => { if (preset) void setPetitionStatus(preset.id, 'voted').then(() => qc.invalidateQueries({ queryKey: ['petitions'] })); setPreset(undefined); setCreating(false); void refresh(); }} /></Box>}
      {polls.isLoading ? <Loading /> : polls.error ? <ErrorState error={polls.error} title="Could not load polls" /> : (polls.data ?? []).length === 0 ? <EmptyState>No polls yet.</EmptyState> : (
        <Box sx={{ display: 'grid', gap: 2 }}>
          {polls.data?.map(p => (
            <Box key={p.id}>
              <PollCard poll={p} showVoters onClose={() => { void confirm({ message: 'Close this poll now? Owners will no longer be able to vote.', confirmLabel: 'Close poll' }).then(ok => { if (ok) close.mutate(p.id); }); }} onDelete={() => { void confirm({ message: 'Delete this poll and the headline that carries it? This cannot be undone.', confirmLabel: 'Delete', danger: true }).then(ok => { if (ok) remove.mutate(p.id); }); }} />
              <Box sx={{ fontSize: 11, color: color.muted, mt: 0.5, px: 1, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                {news.items.find(n => n.pollId === p.id) ? <Pill size="sm" to={`/headlines/${news.items.find(n => n.pollId === p.id)?.id}`}>Open its headline</Pill> : <span>No headline yet.</span>}
                <span>Poll ID <code>{p.id}</code> (to embed it in another headline)</span>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </>
  );
}
