import { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { useRosterNames } from '../features/petitions/useRosterNames';
import { PETITION_SIGNATURES, signPetition, startPetition, usePetitions } from '../features/petitions/store';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, ErrorState, Loading, Pill, Tag } from '../ui';

/** Charter 1.6.1: any 3 owners can force a vote on any issue, including a commissioner decision. */
export default function Petitions() {
  const { user, team, ready } = useAuth();
  const qc = useQueryClient();
  const list = usePetitions();
  const manager = !!user && !!team; // only managers start or sign
  const me = team?.rosterId ?? -1;
  const nameOf = useRosterNames();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const refresh = () => qc.invalidateQueries({ queryKey: ['petitions'] });
  const start = useMutation({ mutationFn: () => startPetition({ title, body, rosterId: me }), onSuccess: () => { setTitle(''); setBody(''); void refresh(); } });
  const sign = useMutation({ mutationFn: (id: string) => signPetition(id, me), onSuccess: refresh });
  if (!ready) return <Loading />;
  const petitions = (list.data ?? []).filter(p => p.status !== 'dismissed');
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <DisplayTitle>PETITIONS</DisplayTitle>
      {(
        <>
          <Box sx={{ color: color.muted, fontSize: 14, lineHeight: 1.6, maxWidth: 680 }}>
            Any owner can start a petition on any issue, including a commissioner decision. When {PETITION_SIGNATURES} owners have signed, the commissioners have to put it to a league vote (Charter 1.6.1). Anyone can read petitions; only team managers can start or sign one. Signatures are visible.
          </Box>
          {manager && <Card>
            <Box component="h2" sx={{ m: '0 0 12px', fontFamily: font.display, fontWeight: 400, fontSize: 26 }}>START A PETITION</Box>
            <Box sx={{ display: 'grid', gap: 2 }}>
              <TextField size="small" label="What do you want voted on?" value={title} onChange={e => setTitle(e.target.value)} inputProps={{ maxLength: 150 }} />
              <TextField size="small" label="Why, and the exact wording you want (optional)" value={body} onChange={e => setBody(e.target.value)} multiline minRows={3} inputProps={{ maxLength: 1500 }} />
              {start.error != null && <ErrorState error={start.error} title="Could not start the petition" />}
              <Box><Pill size="sm" variant="primary" disabled={!title.trim() || start.isPending} onClick={() => start.mutate()}>{start.isPending ? 'Starting…' : 'Start petition'}</Pill></Box>
            </Box>
          </Card>}
          {list.isLoading ? <Loading /> : list.error ? <ErrorState error={list.error} title="Could not load petitions" /> : petitions.length === 0 ? <EmptyState>No petitions right now.</EmptyState> : (
            <Box sx={{ display: 'grid', gap: 2 }}>
              {petitions.map(p => {
                const signed = p.signers.includes(me);
                const ready3 = p.signers.length >= PETITION_SIGNATURES;
                return (
                  <Card key={p.id}>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 1 }}>
                      <Tag tone={p.status === 'voted' ? 'blue' : ready3 ? 'gold' : 'cream'}>{p.status === 'voted' ? 'Put to a vote' : ready3 ? 'Enough signatures' : 'Collecting signatures'}</Tag>
                      <Box sx={{ ml: 'auto', fontSize: 11, color: color.muted, fontWeight: 700 }}>Started by {nameOf(p.createdBy)}</Box>
                    </Box>
                    <Box sx={{ fontFamily: font.display, fontSize: 24, lineHeight: 1.15 }}>{p.title}</Box>
                    {p.body && <Box sx={{ mt: 1, fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{p.body}</Box>}
                    <Box sx={{ mt: 1.5, display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                      <Box sx={{ fontWeight: 800 }}>{p.signers.length} of {PETITION_SIGNATURES} signatures</Box>
                      {p.status === 'open' && manager && !signed && <Pill size="sm" variant="primary" disabled={sign.isPending} onClick={() => sign.mutate(p.id)}>Sign</Pill>}
                      {signed && <Box sx={{ fontSize: 12, color: color.muted }}>You signed this.</Box>}
                    </Box>
                    <Box sx={{ mt: 1, fontSize: 12, color: color.muted }}>Signed by {p.signers.map(nameOf).join(', ')}</Box>
                  </Card>
                );
              })}
            </Box>
          )}
          {sign.error != null && <ErrorState error={sign.error} title="Could not sign" />}
        </>
      )}
    </Box>
  );
}
