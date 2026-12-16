import { useState } from 'react';
import Box from '@mui/material/Box';
import Switch from '@mui/material/Switch';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FLAGS, TESTER_FLAGS } from '../../features/flags';
import { useLeagueTeams, useCurrentLeague } from '../../hooks/useSleeper';
import { listApprovedUsers, setApprovedUserFlag, type ApprovedUser } from '../../lib/store/collections';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, ErrorState, Loading, Tag } from '../../ui';

/** Pick which approved accounts get a feature that is still being built. They see the manager pages only. */
export default function AdminTesters() {
  const qc = useQueryClient();
  const users = useQuery({ queryKey: ['admin', 'approved'], queryFn: listApprovedUsers, retry: false });
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId).data?.teams ?? [];
  const [busy, setBusy] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState('');

  const teamName = (u: ApprovedUser) => teams.find(t => t.rosterId === u.rosterId)?.short;
  const toggle = async (u: ApprovedUser, key: string, on: boolean) => {
    setBusy(`${u.email}:${key}`);
    setError(null);
    setSaved('');
    try {
      // Show the change straight away; the save below confirms it (or rolls it back on error).
      qc.setQueryData<ApprovedUser[]>(['admin', 'approved'], old => old?.map(x => (x.email === u.email ? { ...x, flags: { ...x.flags, [key]: on } } : x)));
      await setApprovedUserFlag(u.email, key, on);
      setSaved(`${teamName(u) ?? u.email}: ${FLAGS.find(f => f.key === key)?.label} ${on ? 'on' : 'off'}. Saved.`);
    } catch (e) {
      setError(e);
      await qc.invalidateQueries({ queryKey: ['admin', 'approved'] });
    } finally {
      setBusy('');
    }
  };

  const list = (users.data ?? []).filter(u => u.role !== 'commissioner').sort((a, b) => (teamName(a) ?? 'zzz').localeCompare(teamName(b) ?? 'zzz'));

  return (
    <>
      <AdminPageHeader title="TESTERS" sub="Turn an unfinished feature on for specific people. They see the manager pages only; nobody else sees anything change." />
      <Card tone="card2" flat sx={{ mb: 2.5, fontSize: 13, color: color.muted, lineHeight: 1.5 }}>
        Switch a feature on for an account and it appears the next time they sign in or refresh. Your own switches stay under Labs.
      </Card>
      {users.isLoading ? <Loading /> : users.error ? <ErrorState error={users.error} /> : list.length === 0 ? <EmptyState>No approved accounts yet.</EmptyState> : (
        <Box sx={{ display: 'grid', gap: 1.25 }}>
          {list.map(u => (
            <Card key={u.email} sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ flex: 1, minWidth: 200 }}>
                <Box sx={{ fontFamily: font.display, fontSize: 20, textTransform: 'uppercase' }}>{teamName(u) ?? u.displayName ?? 'No team linked'}</Box>
                <Box sx={{ color: color.muted, fontSize: 12 }}>{u.displayName ?? u.email}</Box>
              </Box>
              {TESTER_FLAGS.map(f => {
                const on = u.flags?.[f.key] === true;
                return (
                  <Box key={f.key} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Tag tone={on ? 'green' : 'cream'}>{f.label}</Tag>
                    <Switch checked={on} disabled={busy === `${u.email}:${f.key}`} onChange={(_, c) => void toggle(u, f.key, c)} slotProps={{ input: { 'aria-label': `${f.label} for ${u.displayName ?? u.email}` } }} />
                  </Box>
                );
              })}
            </Card>
          ))}
        </Box>
      )}
      {saved && <Box role="status" sx={{ mt: 2, color: color.green, fontWeight: 700 }}>{saved}</Box>}
      {error !== null && <Box sx={{ mt: 2 }}><ErrorState error={error} title="Could not save" /></Box>}
    </>
  );
}
