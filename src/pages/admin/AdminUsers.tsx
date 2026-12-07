import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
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
  updateApprovedUser,
  type ApprovedUser,
  type Role,
  type SignupRequest,
  type TeamLink,
  type WithId,
} from '../../lib/store/collections';
import PresenceDot from '../../features/presence/PresenceDot';
import { listPresence } from '../../features/presence/store';
import { color, font } from '../../theme/tokens';
import EditUserDialog from './EditUserDialog';
import TeamFirstNames from './TeamFirstNames';
import { AdminPageHeader, Card, DataHead, DataRow, EmptyState, ErrorState, Label, Loading, Pill, Tag, TeamName, useConfirm } from '../../ui';

const COLS = 'minmax(190px,1.2fr) minmax(210px,1.2fr) 140px 90px 140px';
const H2 = { m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 } as const;
const FILTERS = ['All', 'Commissioners', 'Members', 'No team'] as const;
type Filter = (typeof FILTERS)[number];
const compact = { '& .MuiInputBase-root': { fontSize: 13, background: color.card }, '& .MuiInputBase-input': { py: '7px' } } as const;

function Stat({ label, value, tone }: { label: string; value: number | string; tone?: string }) {
  return (
    <Card tone="card2" flat sx={{ textAlign: 'center', py: 1.5 }}>
      <Label>{label}</Label>
      <Box sx={{ fontFamily: font.display, fontSize: 34, lineHeight: 1.1, color: tone ?? color.cream }}>{value}</Box>
    </Card>
  );
}

/** Approve sign-ups, link each account to its Sleeper team, set roles, and remove access. */
export default function AdminUsers() {
  const confirm = useConfirm();
  const qc = useQueryClient();
  const { user } = useAuth();
  const me = user?.email?.toLowerCase();
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId).data?.teams ?? [];
  const teamById = (rosterId?: number) => teams.find(t => t.rosterId === rosterId);
  const linkFor = (rosterId: number): TeamLink | null => {
    const t = teamById(rosterId);
    return t?.ownerId ? { sleeperUserId: t.ownerId, sleeperUsername: t.user?.username ?? t.user?.display_name, rosterId: t.rosterId } : null;
  };
  const matchTeam = (username: string) => teams.find(t => (t.user?.username ?? '').toLowerCase() === username.trim().toLowerCase());

  const requests = useQuery({ queryKey: ['admin', 'requests'], queryFn: listSignupRequests, enabled: isFirebaseConfigured, retry: false });
  const approved = useQuery({ queryKey: ['admin', 'approved'], queryFn: listApprovedUsers, enabled: isFirebaseConfigured, retry: false });
  const presence = useQuery({ queryKey: ['presence'], queryFn: listPresence, enabled: isFirebaseConfigured, retry: false, refetchInterval: 30_000 });
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin'] });
  const approve = useMutation({
    mutationFn: ({ r, role }: { r: SignupRequest; role: Role }) => {
      const t = matchTeam(r.username);
      return approveSignupRequest(r, role, t ? (linkFor(t.rosterId) ?? undefined) : undefined);
    },
    onSuccess: refresh,
  });
  const reject = useMutation({ mutationFn: rejectSignupRequest, onSuccess: refresh });
  const setRole = useMutation({ mutationFn: ({ email, role }: { email: string; role: Role }) => setUserRole(email, role), onSuccess: refresh });
  const remove = useMutation({ mutationFn: removeApprovedUser, onSuccess: refresh });
  const link = useMutation({ mutationFn: ({ email, rosterId }: { email: string; rosterId: number | null }) => setUserTeam(email, rosterId === null ? null : linkFor(rosterId)), onSuccess: refresh });
  const [editing, setEditing] = useState<ApprovedUser | null>(null);
  const edit = useMutation({
    mutationFn: ({ email, e }: { email: string; e: { displayName: string; role: Role; rosterId: number | null } }) => updateApprovedUser(email, { displayName: e.displayName, role: e.role, link: e.rosterId === null ? null : linkFor(e.rosterId) }),
    onSuccess: () => { setEditing(null); refresh(); },
  });
  const failure = approve.error ?? reject.error ?? setRole.error ?? remove.error ?? link.error;
  const busy = approve.isPending || reject.isPending || setRole.isPending || remove.isPending || link.isPending;

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const pending = (requests.data ?? []).filter(r => r.status === 'pending');
  const everyone = useMemo(() => approved.data ?? [], [approved.data]);
  const linked = (u: ApprovedUser) => u.rosterId !== undefined && teams.some(t => t.rosterId === u.rosterId);
  const claimed = new Set(everyone.filter(linked).map(u => u.rosterId));
  const unclaimed = teams.filter(t => !claimed.has(t.rosterId));

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...everyone]
      .filter(u => (filter === 'All') || (filter === 'Commissioners' && u.role === 'commissioner') || (filter === 'Members' && u.role === 'member') || (filter === 'No team' && !(u.rosterId !== undefined && teams.some(t => t.rosterId === u.rosterId))))
      .filter(u => !q || `${u.displayName ?? ''} ${u.email} ${teamById(u.rosterId)?.name ?? ''}`.toLowerCase().includes(q))
      .sort((a, b) => (a.displayName || a.email).localeCompare(b.displayName || b.email));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [everyone, query, filter, teams]);

  if (!isFirebaseConfigured) return (<><AdminPageHeader title="USERS" /><ErrorState title="Firebase is not configured" error="Add the VITE_FIREBASE_* values to .env to manage users." /></>);

  const loading = requests.isLoading || approved.isLoading;
  const commissioners = everyone.filter(u => u.role === 'commissioner').length;
  const noTeam = everyone.filter(u => !linked(u)).length;

  return (
    <>
      <AdminPageHeader title="USERS" sub="Who can sign in, which team each person manages, and what they can do." />
      {failure && <Box sx={{ mb: 2 }}><ErrorState error={failure} title="That change failed" /></Box>}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1.75, mb: 2.5 }}>
        <Stat label="Members" value={approved.isLoading ? '—' : everyone.length} />
        <Stat label="Commissioners" value={approved.isLoading ? '—' : commissioners} tone={color.gold} />
        <Stat label="No team linked" value={approved.isLoading ? '—' : noTeam} tone={noTeam ? color.red : color.green} />
        <Stat label="Requests" value={requests.isLoading ? '—' : pending.length} tone={pending.length ? color.gold : color.green} />
      </Box>

      {pending.length > 0 && (
        <Card sx={{ mb: 2.5, outline: `3px solid ${color.gold}`, outlineOffset: -3 }}>
          <Box component="h2" sx={H2}>NEEDS YOUR APPROVAL <Tag tone="red">{pending.length}</Tag></Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {pending.map(r => {
              const match = matchTeam(r.username);
              return (
                <DataRow key={r.id} cols="minmax(0,1fr) auto" sx={{ alignItems: 'center', gap: '12px', p: 1.5 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Box sx={{ fontWeight: 800 }}>{r.displayName || r.username}</Box>
                    <Box sx={{ fontSize: 12, color: color.muted, overflowWrap: 'anywhere' }}>{r.email} · Sleeper @{r.username}</Box>
                    <Box sx={{ mt: 0.75 }}>
                      {match ? <Tag tone="green">Links to {match.name}</Tag> : <Tag tone="gold">No team matches that username. Link one after approving.</Tag>}
                    </Box>
                    {r.note && <Box sx={{ fontSize: 12, mt: 0.75, fontStyle: 'italic' }}>&ldquo;{r.note}&rdquo;</Box>}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <Pill size="sm" variant="primary" onClick={() => approve.mutate({ r, role: 'member' })} disabled={busy}>Approve</Pill>
                    <Pill size="sm" onClick={() => { void confirm({ message: `Approve ${r.email} as a commissioner? They can change everything on the site.`, confirmLabel: 'Approve' }).then(ok => { if (ok) approve.mutate({ r, role: 'commissioner' }); }); }} disabled={busy}>As commissioner</Pill>
                    <Pill size="sm" variant="danger" onClick={() => reject.mutate(r.id)} disabled={busy}>Reject</Pill>
                  </Box>
                </DataRow>
              );
            })}
          </Box>
        </Card>
      )}

      <Card>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 1.75 }}>
          <Box component="h2" sx={{ ...H2, m: 0 }}>MEMBERS</Box>
          <TextField size="small" placeholder="Search name, email or team" value={query} onChange={e => setQuery(e.target.value)} sx={{ ...compact, minWidth: { xs: '100%', sm: 280 } }} inputProps={{ 'aria-label': 'Search members' }} />
        </Box>
        <Box role="group" aria-label="Filter members" sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {FILTERS.map(f => <Pill key={f} size="sm" active={filter === f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</Pill>)}
        </Box>

        {loading ? <Loading /> : approved.error ? <ErrorState error={approved.error} /> : rows.length === 0 ? (
          <EmptyState>{everyone.length === 0 ? 'No approved members yet. Approved sign-ups show up here.' : 'No one matches that filter.'}</EmptyState>
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Box sx={{ minWidth: 760 }}>
              <DataHead cols={COLS} labels={['Member', 'Team', 'Role', 'Joined', '']} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {rows.map((u: WithId<ApprovedUser>) => {
                  const isMe = u.email.toLowerCase() === me;
                  const joined = u.approvedAt?.toDate();
                  const seen = presence.data?.[u.email.toLowerCase()];
                  return (
                    <DataRow key={u.id} cols={COLS} sx={{ alignItems: 'center' }}>
                      <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <PresenceDot seen={seen} />
                          {u.displayName || u.email}{isMe && <Box component="span" sx={{ ml: 0.75, color: color.muted, fontWeight: 700, fontSize: 11 }}>(you)</Box>}</Box>
                        <Box sx={{ fontSize: 11, color: color.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</Box>
                      </Box>
                      <TextField
                        select size="small" value={linked(u) ? u.rosterId : ''}
                        onChange={e => link.mutate({ email: u.email, rosterId: e.target.value === '' ? null : Number(e.target.value) })}
                        disabled={busy} sx={compact} inputProps={{ 'aria-label': `Team for ${u.email}` }}
                        SelectProps={{ displayEmpty: true, renderValue: v => (v === '' || v === undefined ? <Box component="span" sx={{ color: color.red, fontWeight: 700 }}>Not linked</Box> : (teamById(Number(v)) ? <TeamName team={teamById(Number(v))!} size={22} short /> : String(v))) }}
                      >
                        <MenuItem value="">Not linked</MenuItem>
                        {teams.map(t => <MenuItem key={t.rosterId} value={t.rosterId}>{t.name}{t.user?.username ? ` (@${t.user.username})` : ''}</MenuItem>)}
                      </TextField>
                      <TextField
                        select size="small" value={u.role} disabled={busy || isMe} sx={compact} title={isMe ? 'You cannot change your own role' : undefined}
                        onChange={e => {
                          const role = e.target.value as Role;
                          if (role === 'commissioner') { void confirm({ message: `Make ${u.email} a commissioner? They can change everything on the site.`, confirmLabel: 'Make commissioner' }).then(ok => { if (ok) setRole.mutate({ email: u.email, role }); }); return; }
                          setRole.mutate({ email: u.email, role });
                        }}
                        inputProps={{ 'aria-label': `Role for ${u.email}` }}
                      >
                        <MenuItem value="member">Member</MenuItem>
                        <MenuItem value="commissioner">Commissioner</MenuItem>
                      </TextField>
                      <Box sx={{ fontSize: 12, color: color.muted }}>{joined ? joined.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</Box>
                      <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'flex-end' }}>
                      <Pill size="sm" disabled={busy} onClick={() => { edit.reset(); setEditing(u); }}>Edit</Pill>
                      <Pill size="sm" variant="danger" disabled={busy || isMe} onClick={() => { void confirm({ message: `Remove ${u.email}? They will no longer be able to sign in.`, confirmLabel: 'Remove', danger: true }).then(ok => { if (ok) remove.mutate(u.email); }); }}>Remove</Pill>
                      </Box>
                    </DataRow>
                  );
                })}
              </Box>
            </Box>
          </Box>
        )}

        {!loading && unclaimed.length > 0 && everyone.length > 0 && (
          <Box sx={{ mt: 2.5, pt: 2, borderTop: `2px dashed ${color.line}` }}>
            <Label>Teams with no linked account ({unclaimed.length})</Label>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
              {unclaimed.map(t => <Box key={t.rosterId} sx={{ background: color.card2, borderRadius: '999px', px: 1.25, py: 0.5 }}><TeamName team={t} size={22} short /></Box>)}
            </Box>
          </Box>
        )}
      </Card>
      {!loading && teams.length > 0 && <TeamFirstNames teams={teams} />}
      {editing && (
        <EditUserDialog
          key={editing.email} user={editing} teams={teams} isMe={editing.email.toLowerCase() === me}
          saving={edit.isPending} error={edit.error} onClose={() => setEditing(null)}
          onSave={e => edit.mutate({ email: editing.email, e })}
        />
      )}
    </>
  );
}
