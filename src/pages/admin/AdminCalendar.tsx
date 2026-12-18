import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useContent } from '../../hooks/useContent';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { downloadIcs } from '../../features/admin/ics';
import { useAuth } from '../../auth/AuthContext';
import type { FlagKey } from '../../features/flags';
import { useDraftStart, type Banner } from '../../features/banners/useBanners';
import { bannerTemplate, canBanner, desiredBanners, syncBanners, useCalendar, withDraft, WHO, type CalEvent } from '../../features/admin/calendar';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, Pill, Tag } from '../../ui';

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const nice = (s: string) => parse(s).toLocaleDateString([], { month: 'short', day: 'numeric' });
const dayDiff = (s: string, from: string) => Math.round((parse(s).getTime() - parse(from).getTime()) / 86_400_000);
const whoLabel = (w: string) => (w === 'Commissioner' ? 'Commissioners' : w);
/** The same colors as text on the dark rows: blue switches to its lighter shade. */
const whoText = (w: string) => (w === 'Owners' ? color.blueText : whoColor(w));
const whoColor = (w: string) => (w === 'Owners' ? color.blue : w === 'System' ? color.muted : w === 'All' ? color.green : color.gold);
const spans = (ev: CalEvent, d: string) => ev.date <= d && d <= (ev.endDate || ev.date);

function Editor({ ev, onSave, onCancel, onDelete }: { ev: CalEvent; onSave: (e: CalEvent) => void; onCancel: () => void; onDelete?: () => void }) {
  const [f, setF] = useState(ev);
  const set = (p: Partial<CalEvent>) => setF(x => ({ ...x, ...p }));
  const ok = f.title.trim() && f.date;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      <TextField size="small" label="What" value={f.title} onChange={e => set({ title: e.target.value })} />
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
        <TextField size="small" type="date" label="Date" value={f.date} onChange={e => set({ date: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField size="small" type="date" label="Ends (optional)" value={f.endDate ?? ''} onChange={e => set({ endDate: e.target.value || undefined })} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField size="small" label="Time (optional)" placeholder="11:59 pm" value={f.time ?? ''} onChange={e => set({ time: e.target.value || undefined })} />
        <TextField select size="small" label="Who acts" value={f.who} onChange={e => set({ who: e.target.value })}>
          {WHO.map(w => <MenuItem key={w} value={w}>{w}</MenuItem>)}
        </TextField>
      </Box>
      <Box component="label" sx={{ display: 'flex', gap: 1.25, alignItems: 'center', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
        <Box component="input" type="checkbox" checked={f.flag === 'cap'} onChange={e => set({ flag: e.target.checked ? 'cap' : undefined })} sx={{ accentColor: color.green, width: 16, height: 16 }} />
        Part of Cap &amp; Contracts <Box component="span" sx={{ color: color.muted, fontWeight: 600 }}>(hidden, with its banner, unless that Labs flag is on)</Box>
      </Box>
      {canBanner(f) && (
        <Box component="label" sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start', cursor: 'pointer', background: color.row, borderRadius: '12px', p: '10px 12px' }}>
          <Box component="input" type="checkbox" checked={!!f.banner} onChange={e => set({ banner: e.target.checked || undefined })} sx={{ mt: '3px', accentColor: color.green, width: 16, height: 16 }} />
          <Box>
            <Box sx={{ fontWeight: 800, fontSize: 13.5 }}>Show a countdown banner on the site</Box>
            <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 600, mt: '2px' }}>
              Says “{bannerTemplate(f).start} 3d 4h”{bannerTemplate(f).end ? `, then “${bannerTemplate(f).end} …” once it opens` : ''}. Owners see it at the top of every page.
            </Box>
          </Box>
        </Box>
      )}
      <TextField size="small" label="Note" multiline minRows={2} value={f.note ?? ''} onChange={e => set({ note: e.target.value || undefined })} />
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Pill size="sm" onClick={() => ok && onSave({ ...f, title: f.title.trim(), endDate: f.endDate && f.endDate > f.date ? f.endDate : undefined })}>Save</Pill>
        <Pill size="sm" onClick={onCancel}>Cancel</Pill>
        {onDelete && <Pill size="sm" onClick={onDelete}>Delete</Pill>}
      </Box>
    </Box>
  );
}

const when = (ev: CalEvent) => `${nice(ev.date)}${ev.endDate ? ` - ${nice(ev.endDate)}` : ''}${ev.time ? `, ${ev.time}` : ''}`;

function Countdown({ ev, today }: { ev: CalEvent; today: string }) {
  if (ev.done) return <Tag tone="green">Done</Tag>;
  const end = ev.endDate || ev.date;
  if (ev.date <= today && today <= end) return <Tag tone="gold">{ev.date === end ? 'Today' : 'Happening now'}</Tag>;
  const n = dayDiff(ev.date, today);
  if (n < 0) return <Tag tone="blue">Passed</Tag>;
  return <Tag tone="cream">{n === 1 ? 'Tomorrow' : `In ${n} days`}</Tag>;
}

/** The commissioner calendar: a month grid, or a full list you can filter, with check-offs for what is done. */
export default function AdminCalendar() {
  const stored = useCalendar();
  const { save, saving, error } = stored;
  const draftAt = useDraftStart();
  const { hasFlag } = useAuth();
  const allEvents = withDraft(stored.events, draftAt);
  // Contract and cap events only show while the Cap & Contracts flag is on (Labs).
  const events = allEvents.filter(ev => !ev.flag || hasFlag(ev.flag as FlagKey));
  const today = new Date();
  const todayIso = iso(today.getFullYear(), today.getMonth(), today.getDate());
  const [mode, setMode] = useState<'month' | 'list'>('month');
  const [show, setShow] = useState<'upcoming' | 'all' | 'done'>('upcoming');
  const [whoF, setWhoF] = useState('');
  const [q, setQ] = useState('');
  const [view, setView] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [editing, setEditing] = useState<CalEvent | null>(null);
  const isNew = editing && !events.some(x => x.id === editing.id);

  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''));
  const banners = useContent<Banner>('banners', []);
  const qc = useQueryClient();
  const refreshBanners = (list: CalEvent[]) => { void syncBanners(withDraft(list, draftAt), banners.items).then(n => { if (n) void qc.invalidateQueries({ queryKey: ['content', 'banners'] }); }).catch(() => undefined); };
  const commit = (next: CalEvent[], after?: () => void) => save(next, { onSuccess: () => { refreshBanners(next); after?.(); } });
  // Keep the site banners in step with the calendar when the page opens (the starting list is not saved until an edit).
  const tried = useRef('');
  useEffect(() => {
    if (banners.isLoading) return;
    const sig = JSON.stringify(desiredBanners(allEvents)) + banners.items.length;
    if (tried.current === sig) return;
    tried.current = sig;
    refreshBanners(stored.events);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [banners.isLoading, banners.items, stored.events, draftAt]);
  const upsert = (ev: CalEvent) => { commit(stored.events.some(x => x.id === ev.id) ? stored.events.map(x => (x.id === ev.id ? ev : x)) : [...stored.events, ev], () => setEditing(null)); };
  const toggle = (ev: CalEvent) => commit(stored.events.map(x => (x.id === ev.id ? { ...x, done: !x.done } : x)));
  const shift = (n: number) => setView(v => { const d = new Date(v.y, v.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const blank = (date = todayIso): CalEvent => ({ id: `e${Date.now().toString(36)}`, date, title: '', who: 'Commissioner' });

  const first = new Date(view.y, view.m, 1).getDay();
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, i) => (i < first || i >= first + days ? null : i - first + 1));

  const shown = sorted.filter(ev => {
    if (show === 'upcoming' && (ev.done || (ev.endDate || ev.date) < todayIso)) return false;
    if (show === 'done' && !ev.done) return false;
    if (whoF && ev.who !== whoF) return false;
    if (q.trim() && !`${ev.title} ${ev.note ?? ''}`.toLowerCase().includes(q.trim().toLowerCase())) return false;
    return true;
  });
  const byMonth = new Map<string, CalEvent[]>();
  shown.forEach(ev => { const k = ev.date.slice(0, 7); byMonth.set(k, [...(byMonth.get(k) ?? []), ev]); });
  const nextUp = sorted.filter(ev => !ev.done && (ev.endDate || ev.date) >= todayIso).slice(0, 5);
  const counts = { open: events.filter(e => !e.done).length, done: events.filter(e => e.done).length };

  const toggleBtn = (on: boolean) => ({ cursor: 'pointer', px: 2, py: 0.75, borderRadius: 999, fontSize: 12, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', background: on ? color.cream : 'transparent', color: on ? color.ground : color.muted, border: 0, fontFamily: 'inherit' }) as const;

  return (
    <>
      <AdminPageHeader title="CALENDAR" />
      {error && <Box sx={{ color: color.redText, fontSize: 13, fontWeight: 700, mb: 1.5 }}>Could not save: {error.message}</Box>}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        <Box sx={{ display: 'inline-flex', background: color.card2, borderRadius: 999, p: '4px' }}>
          <Box component="button" type="button" onClick={() => setMode('month')} sx={toggleBtn(mode === 'month')}>Month</Box>
          <Box component="button" type="button" onClick={() => setMode('list')} sx={toggleBtn(mode === 'list')}>List</Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ fontSize: 12, fontWeight: 700, color: color.muted }}>{saving ? 'Saving…' : `${counts.open} open · ${counts.done} done`}</Box>
          <Pill size="sm" onClick={() => downloadIcs(sorted.filter(e => !e.done), 'ccfl-commissioner-calendar')}>Add to calendar</Pill>
          <Pill size="sm" onClick={() => setEditing(blank())}>Add event</Pill>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: mode === 'month' ? 'minmax(0,1fr) 380px' : 'minmax(0,1fr)' }, gap: 2.5, alignItems: 'start' }}>
        {mode === 'month' ? (
          <Card>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 28 }}>{MONTHS[view.m].toUpperCase()} {view.y}</Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Pill size="sm" onClick={() => shift(-1)}>Prev</Pill>
                <Pill size="sm" onClick={() => setView({ y: today.getFullYear(), m: today.getMonth() })}>Today</Pill>
                <Pill size="sm" onClick={() => shift(1)}>Next</Pill>
              </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0,1fr))', gap: '4px' }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <Box key={d} sx={{ fontSize: 11, fontWeight: 800, color: color.muted, textAlign: 'center', letterSpacing: '.08em' }}>{d.toUpperCase()}</Box>)}
              {cells.map((d, i) => {
                const ds = d ? iso(view.y, view.m, d) : '';
                const list = d ? sorted.filter(ev => spans(ev, ds)) : [];
                return (
                  <Box key={i} onClick={() => d && setEditing(blank(ds))} sx={{ minHeight: { xs: 56, md: 92 }, borderRadius: '12px', p: '5px', background: d ? color.card2 : 'transparent', border: ds === todayIso ? `2px solid ${color.gold}` : '2px solid transparent', cursor: d ? 'pointer' : 'default', minWidth: 0, overflow: 'hidden' }}>
                    {d && <Box sx={{ fontSize: 12, fontWeight: 800, color: ds === todayIso ? color.gold : color.muted, mb: '3px' }}>{d}</Box>}
                    {list.map(ev => (
                      <Box key={ev.id} onClick={x => { x.stopPropagation(); setEditing(ev); }} title={ev.title} sx={{ fontSize: 11, fontWeight: 700, lineHeight: 1.25, mb: '2px', px: '5px', py: '1px', borderRadius: '4px', background: whoColor(ev.who), color: color.ground, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', opacity: ev.done ? 0.45 : 1, textDecoration: ev.done ? 'line-through' : 'none', display: { xs: 'none', md: 'block' } }}>{ev.title}</Box>
                    ))}
                    {list.length > 0 && <Box sx={{ display: { xs: 'block', md: 'none' }, width: 8, height: 8, borderRadius: '50%', background: color.gold }} />}
                  </Box>
                );
              })}
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 2, fontSize: 11, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase' }}>
              {['Commissioner', 'Owners', 'System', 'All'].map(w => <Box key={w} component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, color: color.muted }}><Box component="span" sx={{ width: 10, height: 10, borderRadius: '4px', background: whoColor(w) }} />{whoLabel(w)}</Box>)}
            </Box>
          </Card>
        ) : (
          <Card>
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center', mb: 2.5 }}>
              <Box sx={{ display: 'inline-flex', background: color.card2, borderRadius: 999, p: '4px' }}>
                {(['upcoming', 'all', 'done'] as const).map(k => <Box key={k} component="button" type="button" onClick={() => setShow(k)} sx={toggleBtn(show === k)}>{k}</Box>)}
              </Box>
              <TextField select size="small" value={whoF} onChange={e => setWhoF(e.target.value)} slotProps={{ select: { displayEmpty: true } }} sx={{ minWidth: 170 }}>
                <MenuItem value="">Everyone</MenuItem>
                {WHO.map(w => <MenuItem key={w} value={w}>{whoLabel(w)}</MenuItem>)}
              </TextField>
              <TextField size="small" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} sx={{ flex: 1, minWidth: 160 }} />
            </Box>
            {shown.length === 0 && <EmptyState>Nothing matches. Try “All” or clear the search.</EmptyState>}
            {[...byMonth.entries()].map(([k, list]) => (
              <Box key={k} sx={{ mb: 3 }}>
                <Box sx={{ fontFamily: font.display, fontSize: 24, letterSpacing: '.04em', mb: 1.25 }}>{MONTHS[Number(k.slice(5)) - 1].toUpperCase()} {k.slice(0, 4)}</Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                  {list.map(ev => {
                    const d = parse(ev.date);
                    return (
                      <Box key={ev.id} sx={{ display: 'grid', gridTemplateColumns: { xs: '56px minmax(0,1fr)', sm: '64px minmax(0,1fr) auto' }, gap: 2, alignItems: 'center', background: color.row, borderRadius: '12px', borderLeft: `6px solid ${whoColor(ev.who)}`, p: '12px 16px 12px 14px', opacity: ev.done ? 0.55 : 1 }}>
                        <Box sx={{ textAlign: 'center', background: color.card, borderRadius: '12px', py: 0.75 }}>
                          <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: color.muted }}>{d.toLocaleDateString([], { month: 'short' }).toUpperCase()}</Box>
                          <Box sx={{ fontFamily: font.display, fontSize: 28, lineHeight: 1 }}>{d.getDate()}</Box>
                          <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted }}>{d.toLocaleDateString([], { weekday: 'short' })}</Box>
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Box sx={{ fontWeight: 800, fontSize: 15, textDecoration: ev.done ? 'line-through' : 'none' }}>{ev.title}</Box>
                          <Box sx={{ fontSize: 12.5, color: color.muted, fontWeight: 700, mt: '2px' }}>{when(ev)} · <Box component="span" sx={{ color: whoText(ev.who) }}>{whoLabel(ev.who)}</Box></Box>
                          {ev.note && <Box sx={{ fontSize: 13, color: color.muted, mt: 0.75, lineHeight: 1.5 }}>{ev.note}</Box>}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, gridColumn: { xs: '1 / -1', sm: 'auto' }, justifyContent: { xs: 'space-between', sm: 'flex-end' } }}>
                          <Countdown ev={ev} today={todayIso} />
                          <Box component="label" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 12, fontWeight: 700, color: color.muted, cursor: 'pointer' }}>
                            <Box component="input" type="checkbox" checked={!!ev.done} onChange={() => toggle(ev)} sx={{ accentColor: color.green, width: 16, height: 16 }} /> Done
                          </Box>
                          <Pill size="sm" onClick={() => downloadIcs([ev], ev.title)}>Add to calendar</Pill>
                          <Pill size="sm" onClick={() => setEditing(ev)}>Edit</Pill>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            ))}
          </Card>
        )}

        {mode === 'month' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, minWidth: 0 }}>
            {(
              <Card>
                <Box component="h2" sx={{ m: '0 0 12px', fontFamily: font.display, fontWeight: 400, fontSize: 24 }}>COMING UP</Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {nextUp.map(ev => (
                    <Box key={ev.id} onClick={() => setEditing(ev)} sx={{ cursor: 'pointer', background: color.row, borderRadius: '12px', borderLeft: `5px solid ${whoColor(ev.who)}`, p: '9px 12px' }}>
                      <Box sx={{ fontWeight: 800, fontSize: 13.5 }}>{ev.title}</Box>
                      <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 700 }}>{when(ev)} · {whoLabel(ev.who)}</Box>
                    </Box>
                  ))}
                  {nextUp.length === 0 && <EmptyState>Nothing coming up.</EmptyState>}
                </Box>
                <Box sx={{ mt: 1.5 }}><Pill size="sm" onClick={() => setMode('list')}>See the full list</Pill></Box>
              </Card>
            )}
          </Box>
        )}
      </Box>
      <Dialog open={!!editing} onClose={() => setEditing(null)} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { background: color.card, backgroundImage: 'none', border: `2.5px solid ${color.cream}`, borderRadius: '24px', p: 3 } } }}>
        {editing && (
          <>
            {error && <Box sx={{ color: color.redText, fontSize: 13, fontWeight: 700, mb: 1.5 }}>Could not save: {error.message}</Box>}
            <Box component="h2" sx={{ m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 26 }}>{isNew ? 'NEW EVENT' : 'EDIT EVENT'}</Box>
            <Editor key={editing.id} ev={editing} onSave={upsert} onCancel={() => setEditing(null)} onDelete={isNew ? undefined : () => { commit(stored.events.filter(x => x.id !== editing.id), () => setEditing(null)); }} />
          </>
        )}
      </Dialog>
    </>
  );
}
