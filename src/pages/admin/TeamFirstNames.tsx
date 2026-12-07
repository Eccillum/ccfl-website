import { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Team } from '../../lib/league';
import { getManagerNames, setManagerFirstName } from '../../lib/store/collections';
import { color } from '../../theme/tokens';
import { Card, ErrorState, Label, Pill, TeamName } from '../../ui';

function Row({ team, saved }: { team: Team; saved: string }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? saved;
  const dirty = draft !== null && draft.trim() !== saved && draft.trim() !== '';
  const save = useMutation({
    mutationFn: () => setManagerFirstName(team.rosterId, value),
    onSuccess: () => { setDraft(null); qc.invalidateQueries({ queryKey: ['managerNames'] }); },
  });
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'minmax(0,1fr) 220px auto' }, gap: 1, alignItems: 'center', background: color.card2, borderRadius: '12px', px: 1.25, py: 0.9 }}>
      <TeamName team={team} size={26} short />
      <TextField size="small" placeholder="First name" value={value} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && dirty) save.mutate(); }} slotProps={{ htmlInput: { maxLength: 30, 'aria-label': `First name for ${team.short}` } }} />
      <Pill size="sm" variant={dirty ? 'primary' : undefined} disabled={!dirty || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Saving…' : 'Save'}</Pill>
      {save.error != null && <Box role="alert" sx={{ gridColumn: '1 / -1', color: color.red, fontSize: 12 }}>{save.error instanceof Error ? save.error.message : 'Could not save.'}</Box>}
    </Box>
  );
}

/** The commissioner sets the first name shown on every team's profile, whether or not that manager has signed up yet. */
export default function TeamFirstNames({ teams }: { teams: Team[] }) {
  const names = useQuery({ queryKey: ['managerNames'], queryFn: getManagerNames, retry: false });
  return (
    <Card sx={{ mt: 2 }}>
      <Label>First names by team</Label>
      <Box sx={{ color: color.muted, fontSize: 13, mt: 0.5, mb: 1.25 }}>Shown on each team&apos;s profile. Managers can also change their own.</Box>
      {names.error ? <ErrorState error={names.error} title="Could not load first names" /> : (
        <Box sx={{ display: 'grid', gap: 0.75 }}>
          {[...teams].sort((a, b) => a.short.localeCompare(b.short)).map(t => <Row key={`${t.rosterId}-${names.data?.get(t.rosterId) ?? ''}`} team={t} saved={names.data?.get(t.rosterId) ?? ''} />)}
        </Box>
      )}
    </Card>
  );
}
