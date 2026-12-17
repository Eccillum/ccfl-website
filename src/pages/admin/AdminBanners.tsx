import { useState } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { presetDocId, useBannerData, type PresetState } from '../../features/banners/useBanners';
import { formatRemaining, topOfHourAhead } from '../../features/polls/time';
import { useContentMutations } from '../../hooks/useContent';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, ErrorState, Loading, Pill, Tag, useConfirm } from '../../ui';

const pad = (n: number) => String(n).padStart(2, '0');
const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const when = (iso: string) => new Date(iso).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric' });

/** One standing banner. Dates from Sleeper fill in on their own; edit to change the wording, date or link. */
function PresetCard({ p, now }: { p: PresetState; now: number }) {
  const confirm = useConfirm();
  const { save, remove } = useContentMutations<Record<string, unknown>>('banners');
  const [editing, setEditing] = useState(false);
  const base = p.at ? new Date(p.at) : topOfHourAhead(24 * 7);
  const [text, setText] = useState(p.text);
  const [date, setDate] = useState(localDate(base));
  const [hour, setHour] = useState(pad(base.getHours()));
  const [link, setLink] = useState(p.override?.link ?? p.link);
  const id = presetDocId(p.id);
  const passed = !!p.at && new Date(p.at).getTime() <= now;
  const status = p.live ? <Tag tone="green">Live now</Tag> : !p.active ? <Tag tone="cream">Off</Tag> : !p.at ? <Tag tone="gold">Needs a date</Tag> : passed ? <Tag tone="cream">Passed</Tag> : <Tag tone="green">Ready</Tag>;
  const at = new Date(`${date}T${hour}:00`);
  const valid = text.trim().length > 0 && !Number.isNaN(at.getTime()) && (!link.trim() || link.trim().startsWith('/'));
  const write = (data: Record<string, unknown>) => save.mutate({ id, data: { preset: p.id, ...data } });
  return (
    <Card>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }}>
        {status}
        <Box sx={{ fontFamily: font.display, fontSize: 20 }}>{p.label}</Box>
        <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 700 }}>{p.at ? `${when(p.at)}${p.source === 'sleeper' ? ' · from Sleeper' : ''}${!passed ? ` · ${formatRemaining(new Date(p.at).getTime() - now)} left` : ''}` : 'No date yet'}</Box>
      </Box>
      <Box sx={{ fontWeight: 800 }}>{p.text}</Box>
      <Box sx={{ fontSize: 12, color: color.muted, mt: 0.25 }}>{p.hint}</Box>
      {editing ? (
        <Box sx={{ display: 'grid', gap: 1.5, mt: 1.5 }}>
          <TextField size="small" label="Message" value={text} onChange={e => setText(e.target.value)} slotProps={{ htmlInput: { maxLength: 80 } }} />
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <TextField size="small" type="date" label="Date" value={date} onChange={e => e.target.value && setDate(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField select size="small" label="At" value={hour} onChange={e => setHour(e.target.value)} sx={{ minWidth: 130 }}>
              {Array.from({ length: 24 }, (_, h) => <MenuItem key={h} value={pad(h)}>{`${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`}</MenuItem>)}
            </TextField>
          </Box>
          <TextField size="small" label="Link" value={link} onChange={e => setLink(e.target.value)} error={!!link.trim() && !link.trim().startsWith('/')} helperText="A page on this site, starting with /" />
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Pill size="sm" variant="primary" disabled={!valid || save.isPending} onClick={() => { write({ message: text.trim(), at: at.toISOString(), link: link.trim(), active: true }); setEditing(false); }}>Save</Pill>
            <Pill size="sm" onClick={() => setEditing(false)}>Cancel</Pill>
          </Box>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
          <Pill size="sm" onClick={() => setEditing(true)}>Edit</Pill>
          <Pill size="sm" onClick={() => write({ active: !p.active })}>{p.active ? 'Turn off' : 'Turn on'}</Pill>
          {p.override && <Pill size="sm" onClick={() => { void confirm({ message: 'Go back to the preset wording and date?', confirmLabel: 'Reset' }).then(ok => { if (ok) remove.mutate(id); }); }}>Reset</Pill>}
        </Box>
      )}
    </Card>
  );
}

/** Banners: the strip at the top of the site. A one-off can count down to a date or just say something. */
export default function AdminBanners() {
  const confirm = useConfirm();
  const { custom: items, presets, isLoading } = useBannerData();
  const { create, save, remove } = useContentMutations<Record<string, unknown>>('banners');
  const start = topOfHourAhead(24);
  const [message, setMessage] = useState('');
  const [date, setDate] = useState(localDate(start));
  const [hour, setHour] = useState(pad(start.getHours()));
  const [link, setLink] = useState('');
  const [dated, setDated] = useState(true);

  const at = new Date(`${date}T${hour}:00`);
  const valid = message.trim().length > 0 && (!dated || at.getTime() > Date.now()) && (!link.trim() || link.trim().startsWith('/'));
  const add = () => create.mutate({ message: message.trim(), at: dated ? at.toISOString() : '', active: true, ...(link.trim() ? { link: link.trim() } : {}) }, { onSuccess: () => { setMessage(''); setLink(''); } });
  const sorted = [...items].sort((a, b) => a.at.localeCompare(b.at));
  const now = Date.now();
  const showing = sorted.find(b => b.active !== false && (!b.at || new Date(b.at).getTime() > now));

  return (
    <>
      <AdminPageHeader title="BANNERS" sub="One shows at a time. A banner with no date stays up until you turn it off; otherwise the soonest countdown shows." />
      <Box component="h2" sx={{ m: '0 0 10px', fontFamily: font.display, fontWeight: 400, fontSize: 28 }}>PRESETS</Box>
      <Box sx={{ display: 'grid', gap: 1.5, mb: 3 }}>{presets.map(p => <PresetCard key={`${p.id}-${p.at ?? ''}-${p.active}`} p={p} now={Date.now()} />)}</Box>
      <Card sx={{ mb: 3 }}>
        <Box component="h2" sx={{ m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 }}>ONE-OFF BANNER</Box>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <TextField size="small" label="Message" placeholder="Rookie draft starts in" value={message} onChange={e => setMessage(e.target.value)} inputProps={{ maxLength: 80 }} helperText={dated ? 'The countdown is added after it, like “Rookie draft starts in 3d 4h”.' : 'Shows exactly as written until you turn it off or delete it.'} />
          <FormControlLabel control={<Switch checked={dated} onChange={e => setDated(e.target.checked)} />} label="Count down to a date" />
          {dated && <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <TextField size="small" type="date" label="Date" value={date} onChange={e => e.target.value && setDate(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField select size="small" label="At" value={hour} onChange={e => setHour(e.target.value)} sx={{ minWidth: 130 }}>
              {Array.from({ length: 24 }, (_, h) => <MenuItem key={h} value={pad(h)}>{`${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`}</MenuItem>)}
            </TextField>
          </Box>}
          <TextField size="small" label="Link (optional)" placeholder="/headlines" value={link} onChange={e => setLink(e.target.value)} helperText="A page on this site, starting with /. Makes the whole banner clickable." error={!!link.trim() && !link.trim().startsWith('/')} />
          {create.error != null && <ErrorState error={create.error} title="Could not add the banner" />}
          <Box><Pill size="sm" variant="primary" disabled={!valid || create.isPending} onClick={add}>{create.isPending ? 'Adding…' : 'Add banner'}</Pill></Box>
        </Box>
      </Card>
      {isLoading ? <Loading /> : sorted.length === 0 ? <EmptyState>No banners yet.</EmptyState> : (
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          {sorted.map(b => {
            const passed = !!b.at && new Date(b.at).getTime() <= now;
            return (
              <Card key={(b as unknown as { id: string }).id}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 0.5 }}>
                  {b === showing ? <Tag tone="green">Showing now</Tag> : passed ? <Tag tone="cream">Passed</Tag> : b.active === false ? <Tag tone="cream">Off</Tag> : <Tag tone="gold">Waiting</Tag>}
                  <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 700 }}>{!b.at ? 'No date · stays until turned off' : `${when(b.at)}${!passed ? ` · ${formatRemaining(new Date(b.at).getTime() - now)} left` : ''}`}</Box>
                </Box>
                <Box sx={{ fontWeight: 800 }}>{b.message}{b.calendar && <Box component="span" sx={{ ml: 1 }}><Tag tone="blue">From calendar</Tag></Box>}</Box>
                {b.link && <Box sx={{ fontSize: 12, color: color.muted }}>Links to {b.link}</Box>}
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  {b.calendar ? <Pill size="sm" to="/admin/calendar">Change in calendar</Pill> : <>
                  {!passed && <Pill size="sm" onClick={() => save.mutate({ id: (b as unknown as { id: string }).id, data: { active: b.active === false } })}>{b.active === false ? 'Turn on' : 'Turn off'}</Pill>}
                  <Pill size="sm" onClick={() => { void confirm({ message: 'Delete this banner?', confirmLabel: 'Delete', danger: true }).then(ok => { if (ok) remove.mutate((b as unknown as { id: string }).id); }); }}>Delete</Pill>
                  </>}
                </Box>
              </Card>
            );
          })}
        </Box>
      )}
    </>
  );
}
