import { useState, type FormEvent, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useContent, useContentMutations } from '../../hooks/useContent';
import { isFirebaseConfigured } from '../../lib/firebase';
import type { ContentCollection, WithId } from '../../lib/store/collections';
import { color, font } from '../../theme/tokens';
import { Card, DataRow, EmptyState, ErrorState, Loading, Pill, Tag, useConfirm } from '../../ui';

export type FieldDef = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'select' | 'date' | 'number' | 'url' | 'checkbox';
  options?: readonly string[];
  required?: boolean;
  placeholder?: string;
};

type Doc = Record<string, unknown>;

type Props = {
  collection: ContentCollection;
  singular: string;
  fields: readonly FieldDef[];
  /** Main line for a stored item. */
  titleOf: (item: WithId<Doc>) => ReactNode;
  /** Secondary line. */
  subOf?: (item: WithId<Doc>) => ReactNode;
  /** Initial form values for a new item. */
  defaults?: Doc;
};

const blank = (fields: readonly FieldDef[], defaults: Doc = {}): Doc =>
  Object.fromEntries(fields.map(f => [f.key, defaults[f.key] ?? (f.type === 'checkbox' ? false : f.type === 'select' ? f.options?.[0] ?? '' : '')]));

/** Add / edit / delete form + list for any commissioner-managed Firestore collection. */
export default function ContentManager({ collection, singular, fields, titleOf, subOf, defaults }: Props) {
  const confirm = useConfirm();
  const { items, isSample, isLoading, error } = useContent<Doc>(collection);
  const { create, save, remove } = useContentMutations<Doc>(collection);
  const [form, setForm] = useState<Doc>(() => blank(fields, defaults));
  const [editing, setEditing] = useState<string>();
  const busy = create.isPending || save.isPending || remove.isPending;
  const failure = create.error ?? save.error ?? remove.error;

  const reset = () => { setForm(blank(fields, defaults)); setEditing(undefined); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const data = Object.fromEntries(fields.map(f => [f.key, f.type === 'number' && form[f.key] !== '' ? Number(form[f.key]) : form[f.key]]));
    if (editing) await save.mutateAsync({ id: editing, data });
    else await create.mutateAsync(data);
    reset();
  };
  const startEdit = (item: WithId<Doc>) => {
    setEditing(item.id);
    setForm({ ...blank(fields, defaults), ...Object.fromEntries(fields.map(f => [f.key, item[f.key] ?? blank([f], defaults)[f.key]])) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const del = (item: WithId<Doc>) => {
    void confirm({ message: `Delete this ${singular}?`, confirmLabel: 'Delete', danger: true }).then(ok => { if (ok) remove.mutate(item.id); });
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, alignItems: 'start' }}>
      <Card component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
        <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 28 }}>{editing ? `EDIT ${singular.toUpperCase()}` : `NEW ${singular.toUpperCase()}`}</Box>
        {!isFirebaseConfigured && <ErrorState title="Firebase is not configured" error="Add the VITE_FIREBASE_* values to .env to save content." />}
        {fields.map(f =>
          f.type === 'checkbox' ? (
            <Box key={f.key} component="label" sx={{ display: 'flex', gap: 1, alignItems: 'center', fontWeight: 700 }}>
              <input type="checkbox" checked={Boolean(form[f.key])} onChange={e => setForm({ ...form, [f.key]: e.target.checked })} />
              {f.label}
            </Box>
          ) : (
            <TextField
              key={f.key}
              label={f.label}
              size="small"
              required={f.required}
              select={f.type === 'select'}
              multiline={f.type === 'textarea'}
              minRows={f.type === 'textarea' ? 4 : undefined}
              type={f.type === 'date' || f.type === 'number' || f.type === 'url' ? f.type : 'text'}
              placeholder={f.placeholder}
              value={String(form[f.key] ?? '')}
              onChange={e => setForm({ ...form, [f.key]: e.target.value })}
              slotProps={{ inputLabel: { shrink: f.type === 'date' ? true : undefined } }}
            >
              {f.options?.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
            </TextField>
          ),
        )}
        {failure && <ErrorState error={failure} title="Could not save" />}
        <Box sx={{ display: 'flex', gap: 1.25 }}>
          <Pill type="submit" variant="primary" disabled={busy || !isFirebaseConfigured}>{editing ? 'Save changes' : `Add ${singular}`}</Pill>
          {editing && <Pill onClick={reset}>Cancel</Pill>}
        </Box>
      </Card>

      <Card>
        <Box component="h2" sx={{ m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 }}>SAVED</Box>
        {isLoading ? <Loading /> : error ? <ErrorState error={error} /> : isSample ? <EmptyState>Nothing saved yet.</EmptyState> : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {items.map(item => (
              <DataRow key={item.id} cols="minmax(0,1fr) auto" sx={{ outline: item.id === editing ? `2px solid ${color.gold}` : undefined }}>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{titleOf(item)}</Box>
                  {subOf && <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{subOf(item)}</Box>}
                </Box>
                <Box sx={{ display: 'flex', gap: 0.75 }}>
                  <Pill size="sm" onClick={() => startEdit(item)}>Edit</Pill>
                  <Pill size="sm" variant="danger" onClick={() => del(item)} disabled={busy}>Delete</Pill>
                </Box>
              </DataRow>
            ))}
          </Box>
        )}
        <Box sx={{ mt: 1.5 }}><Tag tone="cream" sx={{ background: color.card2, color: color.muted }}>{collection}</Tag></Box>
      </Card>
    </Box>
  );
}
