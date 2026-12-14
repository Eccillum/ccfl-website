import { useState } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { STAGES, type RoadItem, type RoadmapKind } from '../../features/admin/roadmap';
import { useRoadmap } from '../../features/admin/useRoadmap';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, Pill, Tag } from '../../ui';

const H2 = { m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 } as const;
const KIND: Record<RoadmapKind, { label: string; tone: 'green' | 'gold' | 'blue' | 'cream' }> = {
  done: { label: 'Shipped', tone: 'green' },
  now: { label: 'In build', tone: 'gold' },
  next: { label: 'Planned', tone: 'cream' },
  later: { label: 'Idea', tone: 'blue' },
};

function Chip({ children }: { children: string }) {
  return <Box component="span" sx={{ display: 'inline-block', background: color.row, borderRadius: 999, px: 1.25, py: '3px', fontSize: 11, fontWeight: 700 }}>{children}</Box>;
}

function Node({ kind, n }: { kind: RoadmapKind; n?: number }) {
  const base = { position: 'absolute', top: 0, zIndex: 1, borderRadius: '50%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font.display } as const;
  if (kind === 'done') return <Box sx={{ ...base, width: 32, height: 32, left: 6, background: color.green, border: `2.5px solid ${color.cream}`, color: color.ground, fontSize: 16 }}>✓</Box>;
  if (kind === 'now') return <Box sx={{ ...base, width: 44, height: 44, left: 0, background: color.gold, border: `2.5px solid ${color.ground}`, outline: `3px dashed ${color.gold}`, outlineOffset: 3, color: color.ground, fontSize: 18 }}>▶</Box>;
  if (kind === 'next') return <Box sx={{ ...base, width: 36, height: 36, left: 4, background: color.card, border: `2.5px solid ${color.cream}`, fontSize: 16 }}>{n}</Box>;
  return <Box sx={{ ...base, width: 32, height: 32, left: 6, border: '2.5px dashed #6A6F7C' }} />;
}

const rail = (k: RoadmapKind) => ({ '&::before': { content: '""', position: 'absolute', left: '20px', top: 0, bottom: 0, borderLeft: `3px ${k === 'done' ? 'solid' : 'dashed'} ${k === 'done' ? color.green : '#4A4E5A'}` } });

const splitChips = (t: string) => t.split(',').map(c => c.trim()).filter(Boolean);

function ItemEditor({ item, onSave, onCancel }: { item: RoadItem; onSave: (i: RoadItem) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(item.title);
  const [note, setNote] = useState(item.note ?? '');
  const [chips, setChips] = useState((item.chips ?? []).join(', '));
  const [needs, setNeeds] = useState(item.needs ?? '');
  const save = () => onSave({ ...item, title: title.trim(), note: note.trim() || undefined, chips: splitChips(chips).length ? splitChips(chips) : undefined, needs: needs.trim() || undefined });
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      <TextField size="small" label="Title" value={title} onChange={e => setTitle(e.target.value)} />
      <TextField size="small" label="Note" multiline minRows={2} value={note} onChange={e => setNote(e.target.value)} />
      <TextField size="small" label="Tags (comma separated)" value={chips} onChange={e => setChips(e.target.value)} />
      <TextField size="small" label="Needs from you (optional)" value={needs} onChange={e => setNeeds(e.target.value)} />
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Pill size="sm" onClick={() => title.trim() && save()}>Save</Pill>
        <Pill size="sm" onClick={onCancel}>Cancel</Pill>
      </Box>
    </Box>
  );
}

function RoadmapCard() {
  const { items, save, saving, error } = useRoadmap();
  const [editing, setEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [idea, setIdea] = useState('');
  const counts = STAGES.map(s => [s.kind, items.filter(i => i.stage === s.kind).length] as const);
  const segColor = (k: RoadmapKind) => (k === 'done' ? color.green : k === 'now' ? color.gold : 'transparent');
  const ordered = STAGES.flatMap(s => items.filter(i => i.stage === s.kind));
  const commit = (next: RoadItem[]) => save(next);
  const patch = (id: string, change: Partial<RoadItem>) => commit(items.map(i => (i.id === id ? { ...i, ...change } : i)));
  const nudge = (id: string, dir: -1 | 1) => {
    const it = items.find(i => i.id === id);
    if (!it) return;
    const same = items.filter(i => i.stage === it.stage);
    const at = same.findIndex(i => i.id === id);
    const other = same[at + dir];
    if (!other) return;
    const next = [...items];
    const a = next.findIndex(i => i.id === id);
    const b = next.findIndex(i => i.id === other.id);
    [next[a], next[b]] = [next[b], next[a]];
    commit(next);
  };
  const moveTo = (id: string, stage: RoadmapKind) => {
    const it = items.find(i => i.id === id);
    if (!it || it.stage === stage) return;
    // Shipped means nothing is left to decide, so drop the "Needs" line.
    const moved = stage === 'done' ? { ...it, stage, needs: undefined } : { ...it, stage };
    let next = [...items.filter(i => i.id !== id), moved];
    // Shipping something pulls the top "Up next" item into development.
    if (stage === 'done') {
      const top = next.find(i => i.stage === 'next');
      if (top) next = [...next.filter(i => i.id !== top.id), { ...top, stage: 'now' }];
    }
    commit(next);
  };
  const addIdea = () => {
    const title = idea.trim();
    if (!title) return;
    commit([...items, { id: `i${Date.now().toString(36)}`, title, stage: 'later' }]);
    setIdea('');
  };
  let step = 0;
  return (
    <Card>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5, flexWrap: 'wrap', mb: 0.5 }}>
        <Box component="h2" sx={{ ...H2, mb: 0 }}>DEVELOPMENT ROADMAP</Box>
        <Pill size="sm" onClick={() => { setEditing(e => !e); setEditId(null); }}>{editing ? 'Done editing' : 'Edit roadmap'}</Pill>
      </Box>
      <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 700, mb: 2 }}>
        {editing ? (saving ? 'Saving…' : 'Move items with the arrows or pick a new stage. Changes save as you go.') : 'Features for the CCFL site, in build order.'}
      </Box>
      {error && <Box sx={{ color: color.red, fontSize: 12, fontWeight: 700, mb: 1.5 }}>Could not save: {error.message}</Box>}
      <Box sx={{ display: 'flex', gap: '4px' }}>
        {ordered.map(i => (
          <Box key={i.id} sx={{ flex: 1, height: 14, borderRadius: '5px', boxSizing: 'border-box', background: segColor(i.stage), border: i.stage === 'done' || i.stage === 'now' ? `2px solid ${color.ground}` : i.stage === 'next' ? `2px solid ${color.cream}` : '2px dashed #6A6F7C' }} />
        ))}
      </Box>
      <Box sx={{ display: 'flex', gap: 1.75, flexWrap: 'wrap', mt: 1.25, mb: 3, fontSize: 11, fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase' }}>
        {counts.map(([k, n]) => <Box key={k} component="span" sx={{ color: k === 'done' ? color.green : k === 'now' ? color.gold : k === 'later' ? color.muted : color.cream }}>{n} {k === 'done' ? 'shipped' : k === 'now' ? 'in build' : k === 'next' ? 'planned' : 'ideas'}</Box>)}
      </Box>
      {STAGES.map(g => {
        const list = items.filter(i => i.stage === g.kind);
        return (
          <Box key={g.kind}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '44px minmax(0,1fr)', columnGap: 2 }}>
              <Box sx={{ position: 'relative', ...rail(g.kind) }} />
              <Box sx={{ mb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: color.card2, borderRadius: 999, px: 2.5, py: 1 }}>
                <Box component="h3" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 20, letterSpacing: '.07em', textTransform: 'uppercase' }}>{g.name}</Box>
                <Box component="span" sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '.06em', color: color.muted, textTransform: 'uppercase' }}>{g.caption}</Box>
              </Box>
            </Box>
            {editing && g.kind === 'later' && (
              <Box sx={{ display: 'grid', gridTemplateColumns: '44px minmax(0,1fr)', columnGap: 2, mb: 1.75 }}>
                <Box sx={{ position: 'relative', ...rail('later') }} />
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField size="small" fullWidth placeholder="Add an idea…" value={idea} onChange={e => setIdea(e.target.value)} onKeyDown={e => e.key === 'Enter' && addIdea()} />
                  <Pill size="sm" onClick={addIdea}>Add</Pill>
                </Box>
              </Box>
            )}
            {list.map((i, at) => {
              if (g.kind === 'next') step += 1;
              return (
                <Box key={i.id} sx={{ display: 'grid', gridTemplateColumns: '44px minmax(0,1fr)', columnGap: 2 }}>
                  <Box sx={{ position: 'relative', ...rail(g.kind) }}>
                    <Node kind={g.kind} n={step} />
                  </Box>
                  <Box sx={{ background: g.kind === 'later' ? 'transparent' : color.card, border: `2.5px ${g.kind === 'later' ? 'dashed #4A4E5A' : 'solid ' + (g.kind === 'now' ? color.gold : color.cream)}`, borderRadius: '20px', mb: 1.75, p: g.kind === 'now' ? '18px 20px' : '14px 18px', boxShadow: g.kind === 'later' ? 'none' : g.kind === 'now' ? '6px 6px 0 #000' : '4px 4px 0 #000', minWidth: 0 }}>
                    {editId === i.id ? (
                      <ItemEditor item={i} onSave={n => { patch(i.id, n); setEditId(null); }} onCancel={() => setEditId(null)} />
                    ) : (
                      <>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.25, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                          <Box component="h4" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: g.kind === 'now' ? 26 : 20, lineHeight: 1.15 }}>{i.title}</Box>
                          {i.needs ? <Tag tone="gold">Needs decision</Tag> : <Tag tone={KIND[g.kind].tone}>{KIND[g.kind].label}</Tag>}
                        </Box>
                        {i.note && <Box sx={{ color: color.muted, fontSize: 13, fontWeight: 600, mt: 0.5, lineHeight: 1.45 }}>{i.note}</Box>}
                        {i.chips && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.25 }}>{i.chips.map(c => <Chip key={c}>{c}</Chip>)}</Box>}
                        {i.needs && <Box sx={{ mt: 1.25, fontSize: 12, fontWeight: 700, color: color.muted }}>Needs: <Box component="b" sx={{ color: color.cream }}>{i.needs}</Box></Box>}
                        {!editing && i.to && <Box sx={{ mt: 1.5 }}><Pill size="sm" to={i.to}>{i.toLabel ?? 'Open'}</Pill></Box>}
                        {editing && (
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mt: 1.5 }}>
                            <Pill size="sm" onClick={() => nudge(i.id, -1)} disabled={at === 0}>Up</Pill>
                            <Pill size="sm" onClick={() => nudge(i.id, 1)} disabled={at === list.length - 1}>Down</Pill>
                            <TextField select size="small" value={i.stage} onChange={e => moveTo(i.id, e.target.value as RoadmapKind)} sx={{ minWidth: 150 }}>
                              {STAGES.map(s => <MenuItem key={s.kind} value={s.kind}>{s.name}</MenuItem>)}
                            </TextField>
                            <Pill size="sm" onClick={() => setEditId(i.id)}>Edit</Pill>
                            <Pill size="sm" onClick={() => commit(items.filter(x => x.id !== i.id))}>Delete</Pill>
                          </Box>
                        )}
                      </>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>
        );
      })}
    </Card>
  );
}

export default function AdminRoadmap() {
  return (
    <>
      <AdminPageHeader title="ROADMAP" sub="What is shipped, being built, planned and still just an idea for the CCFL site." />
      <RoadmapCard />
    </>
  );
}
