import { useState } from 'react';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import type { Team } from '../../lib/league';
import type { ApprovedUser, Role } from '../../lib/store/collections';
import { color, font } from '../../theme/tokens';
import { ErrorState, Label, Pill, useConfirm } from '../../ui';

export type UserEdit = { displayName: string; role: Role; rosterId: number | null };

/** Edit one approved account: display name, team link and role. The email is the account's id, so it is shown but fixed. */
export default function EditUserDialog({ user, teams, isMe, saving, error, onSave, onClose }: {
  user: ApprovedUser; teams: Team[]; isMe: boolean; saving: boolean; error?: unknown; onSave: (edit: UserEdit) => void; onClose: () => void;
}) {
  const [displayName, setDisplayName] = useState(user.displayName ?? '');
  const [role, setRole] = useState<Role>(user.role);
  const [rosterId, setRosterId] = useState<number | ''>(user.rosterId !== undefined && teams.some(t => t.rosterId === user.rosterId) ? user.rosterId : '');
  const joined = user.approvedAt?.toDate();
  const promoting = role === 'commissioner' && user.role !== 'commissioner';
  const confirm = useConfirm();

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="xs" slotProps={{ paper: { sx: { background: color.card, color: color.cream, border: `2.5px solid ${color.line}`, borderRadius: '24px', backgroundImage: 'none', p: { xs: 2, sm: 3 } } } }}>
      <Box sx={{ fontFamily: font.display, fontSize: 28, mb: 2 }}>EDIT MEMBER</Box>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <Box>
          <Label>Email</Label>
          <Box sx={{ fontSize: 14, overflowWrap: 'anywhere' }}>{user.email}</Box>
          <Box sx={{ fontSize: 11, color: color.muted }}>The sign-in email can&apos;t be changed. Remove the member and approve a new request to use a different one.{joined ? ` Joined ${joined.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}.` : ''}</Box>
        </Box>
        <TextField size="small" label="Display name" value={displayName} onChange={e => setDisplayName(e.target.value)} disabled={saving} />
        <TextField select size="small" label="Team" value={rosterId} onChange={e => setRosterId(e.target.value === '' ? '' : Number(e.target.value))} disabled={saving} helperText="The only team they can manage on Contracts.">
          <MenuItem value="">Not linked</MenuItem>
          {teams.map(t => <MenuItem key={t.rosterId} value={t.rosterId}>{t.name}{t.user?.username ? ` (@${t.user.username})` : ''}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Role" value={role} onChange={e => setRole(e.target.value as Role)} disabled={saving || isMe} helperText={isMe ? 'You cannot change your own role.' : promoting ? 'Commissioners can change everything on the site.' : undefined}>
          <MenuItem value="member">Member</MenuItem>
          <MenuItem value="commissioner">Commissioner</MenuItem>
        </TextField>
        {!!error && <ErrorState error={error} title="Could not save" />}
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <Pill size="sm" onClick={onClose} disabled={saving}>Cancel</Pill>
          <Pill size="sm" variant="primary" disabled={saving} onClick={() => { const save = () => onSave({ displayName, role, rosterId: rosterId === '' ? null : rosterId }); if (promoting) void confirm({ message: `Make ${user.email} a commissioner?`, confirmLabel: 'Make commissioner' }).then(ok => { if (ok) save(); }); else save(); }}>{saving ? 'Saving…' : 'Save'}</Pill>
        </Box>
      </Box>
    </Dialog>
  );
}
