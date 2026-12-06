import { useState } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import type { Article, Clause } from '../../features/constitution/charter';
import { CHARTER_DOC_ID, SEED_CHARTER, useCharter, type CharterDoc } from '../../features/constitution/useCharter';
import { useContentMutations } from '../../hooks/useContent';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, ErrorState, Label, Loading, Pill, useConfirm } from '../../ui';

const move = <T,>(list: T[], i: number, d: number): T[] => {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};
const rowsToText = (c: Clause) => (c.table?.rows ?? []).map(([k, v]) => `${k} | ${v}`).join('\n');
const textToRows = (t: string): Array<[string, string]> =>
  t.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf('|'); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });

function ClauseEditor({ c, onChange, onRemove, onMove }: { c: Clause; onChange: (c: Clause) => void; onRemove: () => void; onMove: (d: number) => void }) {
  return (
    <Box sx={{ background: color.card2, borderRadius: '14px', p: 1.5, display: 'grid', gap: 1.25 }}>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField size="small" label="Number" value={c.n} onChange={e => onChange({ ...c, n: e.target.value })} sx={{ width: 100 }} />
        <TextField size="small" label="Title" value={c.title} onChange={e => onChange({ ...c, title: e.target.value })} sx={{ flex: 1, minWidth: 180 }} />
        <FormControlLabel control={<Switch size="small" checked={!!c.sub} onChange={(_, v) => onChange({ ...c, sub: v })} />} label="Indented" />
      </Box>
      <TextField size="small" label="Text" value={c.body} onChange={e => onChange({ ...c, body: e.target.value })} multiline minRows={2} />
      {c.table ? (
        <Box sx={{ display: 'grid', gap: 1 }}>
          <TextField size="small" label="Table title" value={c.table.caption} onChange={e => onChange({ ...c, table: { caption: e.target.value, rows: c.table!.rows } })} />
          <TextField size="small" label="Table rows" value={rowsToText(c)} multiline minRows={3} helperText="One row per line: label | value" onChange={e => onChange({ ...c, table: { caption: c.table!.caption, rows: textToRows(e.target.value) } })} />
          <Box><Pill size="sm" onClick={() => onChange({ ...c, table: undefined })}>Remove table</Pill></Box>
        </Box>
      ) : (
        <Box><Pill size="sm" onClick={() => onChange({ ...c, table: { caption: 'Table', rows: [] } })}>Add table</Pill></Box>
      )}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Pill size="sm" onClick={() => onMove(-1)}>Up</Pill>
        <Pill size="sm" onClick={() => onMove(1)}>Down</Pill>
        <Pill size="sm" onClick={onRemove}>Delete clause</Pill>
      </Box>
    </Box>
  );
}

/** Edit the Charter shown on the Constitution page. Saved edits replace the built-in text. */
export default function AdminCharter() {
  const { charter, saved, isLoading } = useCharter();
  if (isLoading) return <Loading />;
  // Key on the saved state so the form starts from whatever is live.
  return <Editor key={saved ? 'saved' : 'seed'} start={charter} saved={saved} />;
}

function Editor({ start, saved }: { start: CharterDoc; saved: boolean }) {
  const [doc, setDoc] = useState<CharterDoc>(() => structuredClone(start));
  const { save } = useContentMutations<Record<string, unknown>>('charter');
  const confirm = useConfirm();
  const [justSaved, setJustSaved] = useState(false);

  const edit = (fn: (d: CharterDoc) => void) => { setJustSaved(false); setDoc(d => { const n = structuredClone(d); fn(n); return n; }); };
  const art = (ai: number, fn: (a: Article) => void) => edit(d => fn(d.articles[ai]));

  const doSave = () => save.mutate(
    { id: CHARTER_DOC_ID, data: { status: doc.status, commissioners: doc.commissioners, json: JSON.stringify(doc.articles) } },
    { onSuccess: () => setJustSaved(true) },
  );
  const reset = async () => {
    if (await confirm({ message: 'Replace the form with the text that ships with the site? Nothing is saved until you press Save.', confirmLabel: 'Reset' })) { setDoc(structuredClone(SEED_CHARTER)); setJustSaved(false); }
  };

  return (
    <>
      <AdminPageHeader title="CHARTER" sub={saved ? 'Showing your saved edit on the Constitution page.' : 'Showing the built-in text. Your first save replaces it.'} actions={<Pill size="sm" variant="primary" disabled={save.isPending} onClick={doSave}>{save.isPending ? 'Saving…' : 'Save charter'}</Pill>} />
      {save.error != null && <ErrorState error={save.error} title="Could not save the charter" />}
      {justSaved && <Box sx={{ mb: 2, color: color.green, fontWeight: 800 }}>Saved. The Constitution page is updated.</Box>}
      <Card sx={{ mb: 2, display: 'grid', gap: 1.5 }}>
        <TextField size="small" label="Status line" value={doc.status} onChange={e => edit(d => { d.status = e.target.value; })} />
        <TextField size="small" label="Commissioners" value={doc.commissioners} onChange={e => edit(d => { d.commissioners = e.target.value; })} />
      </Card>
      <Box sx={{ display: 'grid', gap: 2 }}>
        {doc.articles.map((a, ai) => (
          <Card key={ai}>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mb: 1.5 }}>
              <TextField size="small" label="Numeral" value={a.numeral} onChange={e => art(ai, x => { x.numeral = e.target.value; })} sx={{ width: 100 }} />
              <TextField size="small" label="Article title" value={a.title} onChange={e => art(ai, x => { x.title = e.target.value; })} sx={{ flex: 1, minWidth: 200 }} />
              <FormControlLabel control={<Switch size="small" checked={!!a.archived} onChange={(_, v) => art(ai, x => { x.archived = v; })} />} label="Archived" />
            </Box>
            <Box sx={{ display: 'grid', gap: 1.25 }}>
              {a.clauses.map((c, ci) => (
                <ClauseEditor key={ci} c={c}
                  onChange={n => art(ai, x => { x.clauses[ci] = n; })}
                  onMove={d => art(ai, x => { x.clauses = move(x.clauses, ci, d); })}
                  onRemove={async () => { if (await confirm({ message: `Delete clause ${c.n}? Nothing changes on the site until you save.`, confirmLabel: 'Delete', danger: true })) art(ai, x => { x.clauses.splice(ci, 1); }); }} />
              ))}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
              <Pill size="sm" onClick={() => art(ai, x => { x.clauses.push({ n: '', title: '', body: '' }); })}>Add clause</Pill>
              <Pill size="sm" onClick={() => edit(d => { d.articles = move(d.articles, ai, -1); })}>Move article up</Pill>
              <Pill size="sm" onClick={() => edit(d => { d.articles = move(d.articles, ai, 1); })}>Move article down</Pill>
              <Pill size="sm" onClick={async () => { if (await confirm({ message: `Delete Article ${a.numeral} and all its clauses? Nothing changes on the site until you save.`, confirmLabel: 'Delete', danger: true })) edit(d => { d.articles.splice(ai, 1); }); }}>Delete article</Pill>
            </Box>
          </Card>
        ))}
      </Box>
      <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
        <Pill size="sm" onClick={() => edit(d => { d.articles.push({ numeral: '', title: '', clauses: [] }); })}>Add article</Pill>
        <Pill size="sm" onClick={reset}>Reset to built-in text</Pill>
        <Pill size="sm" variant="primary" disabled={save.isPending} onClick={doSave}>{save.isPending ? 'Saving…' : 'Save charter'}</Pill>
      </Box>
      <Label sx={{ display: 'block', mt: 2, fontFamily: font.body }}>Clause numbers are typed by hand, so renumber if you add or remove clauses. Links such as "see 3.2" in the text are not updated for you.</Label>
    </>
  );
}
