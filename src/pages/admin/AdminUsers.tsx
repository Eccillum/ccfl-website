import Box from '@mui/material/Box';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { isFirebaseConfigured } from '../../lib/firebase';
import {
  approveSignupRequest,
  listApprovedUsers,
  listSignupRequests,
  rejectSignupRequest,
  removeApprovedUser,
  setUserRole,
  setUserTeam,
  type Role,
  type SignupRequest,
  type TeamLink,
} from '../../lib/store/collections';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, DataRow, EmptyState, ErrorState, Loading, Pill, Tag } from '../../ui';

export default function AdminUsers() {
  const qc = useQueryClient();
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId).data?.teams ?? [];
  const linkFor = (teamRosterId: number): TeamLink | null => {
    const t = teams.find(x => x.rosterId === teamRosterId);
    return t?.ownerId ? { sleeperUserId: t.ownerId, sleeperUsername: t.user?.username ?? t.user?.display_name, rosterId: t.rosterId } : null;
  };
  /** The team whose Sleeper username matches what the manager typed on the request form. */
  const matchTeam = (username: string) => teams.find(t => (t.user?.username ?? '').toLowerCase() === username.trim().toLowerCase());
  const requests = useQuery({ queryKey: ['admin', 'requests'], queryFn: listSignupRequests, enabled: isFirebaseConfigured, retry: false });
  const approved = useQuery({ queryKey: ['admin', 'approved'], queryFn: listApprovedUsers, enabled: isFirebaseConfigured, retry: false });
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin'] });
  const approve = useMutation({ mutationFn: ({ r, role }: { r: SignupRequest; role: Role }) => {
      const t = matchTeam(r.username);
      return approveSignupRequest(r, role, t ? (linkFor(t.rosterId) ?? undefined) : undefined);
    }, onSuccess: refresh });
  const reject = useMutation({ mutationFn: rejectSignupRequest, onSuccess: refresh });
  const setRole = useMutation({ mutationFn: ({ email, role }: { email: string; role: Role }) => setUserRole(email, role), onSuccess: refresh });
  const remove = useMutation({ mutationFn: removeApprovedUser, onSuccess: refresh });
  const link = useMutation({ mutationFn: ({ email, rosterId }: { email: string; rosterId: number | null }) => setUserTeam(email, rosterId === null ? null : linkFor(rosterId)), onSuccess: refresh });
  const failure = approve.error ?? reject.error ?? setRole.error ?? remove.error ?? link.error;
  const pending = (requests.data ?? []).filter(r => r.status === 'pending');

  if (!isFirebaseConfigured) return (<><AdminPageHeader title="USERS" /><ErrorState title="Firebase is not configured" error="Add the VITE_FIREBASE_* values to .env to manage users." /></>);

  return (
    <>
      <AdminPageHeader title="USERS" sub="Who can sign in, and who owns what. Approve sign-up requests, change roles, or remove access." />
      {failure && <Box sx={{ mb: 2 }}><ErrorState error={failure} title="That change failed" /></Box>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, alignItems: 'start' }}>
        <Card>
          <Box component="h2" sx={{ m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 }}>REQUESTS {pending.length > 0 && <Tag tone="red">{pending.length}</Tag>}</Box>
          {requests.isLoading ? <Loading /> : requests.error ? <ErrorState error={requests.error} /> : pending.length === 0 ? <EmptyState>No pending requests.</EmptyState> : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {pending.map(r => (
                <DataRow key={r.id} cols="minmax(0,1fr)" sx={{ gap: '8px', p: 1.5 }}>
                  <Box>
                    <Box sx={{ fontWeight: 800 }}>{r.displayName || r.username}</Box>
                    <Box sx={{ fontSize: 12, color: color.muted, overflowWrap: 'anywhere' }}>{r.email} · Sleeper: {r.username}</Box>
                    <Box sx={{ fontSize: 12, mt: 0.5 }}>
                      {matchTeam(r.username) ? <Tag tone="green">Will link to {matchTeam(r.username)!.name}</Tag> : <Tag tone="gold">No Sleeper team matches that username. Link one after approving.</Tag>}
                    </Box>
                    {r.note && <Box sx={{ fontSize: 12, mt: 0.5 }}>{r.note}</Box>}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                    <Pill size="sm" variant="primary" onClick={() => approve.mutate({ r, role: 'member' })} disabled={approve.isPending}>Approve</Pill>
                    <Pill size="sm" onClick={() => approve.mutate({ r, role: 'commissioner' })} disabled={approve.isPending}>As commissioner</Pill>
                    <Pill size="sm" variant="danger" onClick={() => reject.mutate(r.id)} disabled={reject.isPending}>Reject</Pill>
                  </Box>
                </DataRow>
              ))}
            </Box>
          )}
        </Card>
        <Card>
          <Box component="h2" sx={{ m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 }}>APPROVED</Box>
          {approved.isLoading ? <Loading /> : approved.error ? <ErrorState error={approved.error} /> : (approved.data ?? []).length === 0 ? <EmptyState>No approved users yet.</EmptyState> : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {approved.data!.map(u => (
                <DataRow key={u.id} cols="minmax(0,1fr) auto" sx={{ p: 1.25 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Box sx={{ fontWeight: 800 }}>{u.displayName || u.email}</Box>
                    <Box sx={{ fontSize: 12, color: color.muted, overflowWrap: 'anywhere' }}>{u.email}</Box>
                    <TextField
                      select
                      size="small"
                      label="Sleeper team"
                      value={u.rosterId !== undefined && teams.some(t => t.rosterId === u.rosterId) ? u.rosterId : ''}
                      onChange={e => link.mutate({ email: u.email, rosterId: e.target.value === '' ? null : Number(e.target.value) })}
                      disabled={link.isPending}
                      sx={{ mt: 1, minWidth: 220 }}
                    >
                      <MenuItem value="">Not linked</MenuItem>
                      {teams.map(t => <MenuItem key={t.rosterId} value={t.rosterId}>{t.name}{t.user?.username ? ` (@${t.user.username})` : ''}</MenuItem>)}
                    </TextField>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
                    <Tag tone={u.role === 'commissioner' ? 'gold' : 'cream'}>{u.role}</Tag>
                    <Pill size="sm" onClick={() => setRole.mutate({ email: u.email, role: u.role === 'commissioner' ? 'member' : 'commissioner' })} disabled={setRole.isPending}>{u.role === 'commissioner' ? 'Demote' : 'Promote'}</Pill>
                    <Pill size="sm" variant="danger" onClick={() => { if (window.confirm(`Remove ${u.email}?`)) remove.mutate(u.email); }} disabled={remove.isPending}>Remove</Pill>
                  </Box>
                </DataRow>
              ))}
            </Box>
          )}
        </Card>
      </Box>
    </>
  );
}
