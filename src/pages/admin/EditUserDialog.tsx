import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { franchiseAvatar, largeAvatar } from '../../data/franchises';
import { saveTeamArt, useTeamArt, type ArtKind } from '../../features/teamArt/store';
import type { Team } from '../../lib/league';
import type { ApprovedUser, Role } from '../../lib/store/collections';
import { color, font } from '../../theme/tokens';
import { ErrorState, Label, Pill, TeamAvatar, useConfirm } from '../../ui';

export type UserEdit = { displayName: string; role: Role; rosterId: number | null };

const sectionTitle = { fontFamily: font.display, fontSize: 15, letterSpacing: '0.08em', color: color.gold, mb: 1.25 } as const;

/** One image slot: what it looks like now, where it shows, and the buttons to change it. */
function ArtSlot({ slug, kind, title, where, current, custom }: { slug: string; kind: ArtKind; title: string; where: string; current?: string; custom: boolean }) {
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const change = useMutation({
    mutationFn: (file: File | null) => saveTeamArt(slug, kind, file),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teamArt'] }),
  });
  return (
    <Box sx={{ background: color.card2, borderRadius: '16px', p: 1.5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, textAlign: 'center' }}>
      <Box sx={{ width: 96, height: 96, borderRadius: kind === 'logo' ? '50%' : '16px', overflow: 'hidden', background: color.card, border: `2px solid ${custom ? color.gold : color.line}`, display: 'grid', placeItems: 'center' }}>
        {current ? <Box component="img" src={current} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <Box sx={{ color: color.muted, fontSize: 12 }}>None</Box>}
      </Box>
      <Box>
        <Box sx={{ fontWeight: 800 }}>{title}</Box>
        <Box sx={{ fontSize: 12, color: color.muted }}>{where}</Box>
        <Box sx={{ fontSize: 12, fontWeight: 800, color: custom ? color.gold : color.muted, mt: 0.25 }}>{custom ? 'Your upload' : 'Default'}</Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Pill size="sm" variant="primary" disabled={change.isPending} onClick={() => input.current?.click()}>{change.isPending ? 'Saving…' : custom ? 'Replace' : 'Upload'}</Pill>
        {custom && <Pill size="sm" disabled={change.isPending} onClick={() => change.mutate(null)}>Use default</Pill>}
      </Box>
      <input ref={input} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) change.mutate(f); e.target.value = ''; }} />
      {change.isError && <Box sx={{ color: color.redText, fontSize: 12 }}>Could not save that image. Try a different file.</Box>}
    </Box>
  );
}

/** Edit one approved account: name, team link and role, plus the linked team's logo and portrait. The email is the account's id, so it is shown but fixed. */
export default function EditUserDialog({ user, teams, isMe, saving, error, onSave, onClose }: {
  user: ApprovedUser; teams: Team[]; isMe: boolean; saving: boolean; error?: unknown; onSave: (edit: UserEdit) => void; onClose: () => void;
}) {
  const [displayName, setDisplayName] = useState(user.displayName ?? '');
  const [role, setRole] = useState<Role>(user.role);
  const [rosterId, setRosterId] = useState<number | ''>(user.rosterId !== undefined && teams.some(t => t.rosterId === user.rosterId) ? user.rosterId : '');
  const joined = user.approvedAt?.toDate();
  const promoting = role === 'commissioner' && user.role !== 'commissioner';
  const confirm = useConfirm();
  const team = teams.find(t => t.rosterId === rosterId);
  const slug = team?.franchise?.id;
  const art = useTeamArt().data?.[slug ?? ''];

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { background: color.card, color: color.cream, border: `2.5px solid ${color.line}`, borderRadius: '24px', backgroundImage: 'none', p: { xs: 2, sm: 3 } } } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, mb: 2.5 }}>
        {team ? <TeamAvatar team={team} size={56} /> : <Box sx={{ width: 56, height: 56, borderRadius: '50%', background: color.card2, display: 'grid', placeItems: 'center', fontFamily: font.display, fontSize: 26 }}>{(displayName || user.email).charAt(0).toUpperCase()}</Box>}
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ fontFamily: font.display, fontSize: 26, lineHeight: 1.1, overflowWrap: 'anywhere' }}>{displayName || 'Member'}</Box>
          <Box sx={{ fontSize: 13, color: color.muted, overflowWrap: 'anywhere' }}>{user.email}{joined ? ` · Joined ${joined.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}` : ''}</Box>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gap: 3 }}>
        <Box>
          <Box sx={sectionTitle}>ABOUT THEM</Box>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField size="small" label="First name" value={displayName} onChange={e => setDisplayName(e.target.value)} disabled={saving} />
            <TextField select size="small" label="Role" value={role} onChange={e => setRole(e.target.value as Role)} disabled={saving || isMe} helperText={isMe ? 'You cannot change your own role.' : promoting ? 'Commissioners can change everything on the site.' : undefined}>
              <MenuItem value="member">Member</MenuItem>
              <MenuItem value="commissioner">Commissioner</MenuItem>
            </TextField>
          </Box>
        </Box>

        <Box>
          <Box sx={sectionTitle}>THEIR TEAM</Box>
          <TextField select fullWidth size="small" label="Team" value={rosterId} onChange={e => setRosterId(e.target.value === '' ? '' : Number(e.target.value))} disabled={saving} helperText="The only team they can manage on Contracts.">
            <MenuItem value="">Not linked</MenuItem>
            {teams.map(t => <MenuItem key={t.rosterId} value={t.rosterId}>{t.name}{t.user?.username ? ` (@${t.user.username})` : ''}</MenuItem>)}
          </TextField>
        </Box>

        <Box>
          <Box sx={sectionTitle}>TEAM LOGO AND PORTRAIT</Box>
          {slug && team ? (
            <>
              <Box sx={{ fontSize: 13, color: color.muted, mb: 1.25 }}>Replace the artwork for {team.name}. Pictures are cropped to a square from the middle and saved the moment you pick them, no need to press Save.</Box>
              <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                <ArtSlot slug={slug} kind="logo" title="Logo (headshot)" where="Small, in circles all over the site" current={art?.logo ?? franchiseAvatar(slug)} custom={!!art?.logo} />
                <ArtSlot slug={slug} kind="portrait" title="Portrait" where="Large, on the team page and champion card" current={art?.portrait ?? largeAvatar(team.avatarUrl)} custom={!!art?.portrait} />
              </Box>
            </>
          ) : (
            <Box sx={{ fontSize: 13, color: color.muted }}>{team ? 'Pictures can only be set for the twelve league teams.' : <><Label>Link a team first</Label>Pick a team above and save, then come back to change its logo and portrait.</>}</Box>
          )}
        </Box>

        {!!error && <ErrorState error={error} title="Could not save" />}
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', borderTop: `2px dashed ${color.line}`, pt: 2 }}>
          <Pill size="sm" onClick={onClose} disabled={saving}>Close</Pill>
          <Pill size="sm" variant="primary" disabled={saving} onClick={() => { const save = () => onSave({ displayName, role, rosterId: rosterId === '' ? null : rosterId }); if (promoting) void confirm({ message: `Make ${user.email} a commissioner?`, confirmLabel: 'Make commissioner' }).then(ok => { if (ok) save(); }); else save(); }}>{saving ? 'Saving…' : 'Save changes'}</Pill>
        </Box>
      </Box>
    </Dialog>
  );
}
