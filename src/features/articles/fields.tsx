/* eslint-disable react-refresh/only-export-components */
// Custom Puck fields for the update editor: a color picker and an image picker.
import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import type { CustomField } from '@puckeditor/core';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../../lib/firebase';
import { color } from '../../theme/tokens';

const SWATCHES = [
  { label: 'Cream', value: color.cream },
  { label: 'Gold', value: color.gold },
  { label: 'Green', value: color.green },
  { label: 'Red', value: color.red },
  { label: 'Blue', value: color.blue },
  { label: 'Grey', value: color.muted },
  { label: 'Black', value: color.ground },
  { label: 'White', value: '#FFFFFF' },
];

const btn = { all: 'unset', boxSizing: 'border-box', cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: '4px 8px', border: '1px solid #888', borderRadius: 6 } as const;

function ColorPicker({ value, onChange, readOnly }: { value: string; onChange: (v: string) => void; readOnly?: boolean }) {
  return (
    <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
      {SWATCHES.map(s => (
        <Box key={s.value} component="button" type="button" title={s.label} aria-label={s.label} disabled={readOnly} onClick={() => onChange(s.value)}
          sx={{ all: 'unset', cursor: 'pointer', width: 24, height: 24, borderRadius: '50%', background: s.value, border: value.toLowerCase() === s.value.toLowerCase() ? '3px solid #4a7dff' : '2px solid #888', boxSizing: 'border-box' }} />
      ))}
      <Box component="input" type="color" aria-label="Custom color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff'} disabled={readOnly} onChange={e => onChange(e.target.value)} sx={{ width: 30, height: 26, p: 0, border: 'none', background: 'none', cursor: 'pointer' }} />
      <Box component="button" type="button" disabled={readOnly || !value} onClick={() => onChange('')} sx={btn}>Default</Box>
    </Box>
  );
}

/** A color field. Empty means "use the block's normal color". */
export const colorField = (label: string): CustomField<string> => ({
  type: 'custom',
  label,
  render: ({ value, onChange, readOnly }) => <ColorPicker value={value ?? ''} onChange={v => onChange(v)} readOnly={readOnly} />,
});

const MAX_EDGE = 1400;
/** Shrinks a picked image to WebP. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('encode failed'))), 'image/webp', 0.85));
}

/** Uploads a picked image to Firebase Storage and returns its public link. */
async function upload(file: File): Promise<string> {
  if (!storage) throw new Error('Storage is not configured');
  const blob = await shrink(file);
  const r = ref(storage, `images/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`);
  await uploadBytes(r, blob, { contentType: 'image/webp', cacheControl: 'public,max-age=31536000,immutable' });
  return getDownloadURL(r);
}

function ImagePicker({ value, onChange, readOnly }: { value: string; onChange: (v: string) => void; readOnly?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true); setError('');
    try {
      onChange(await upload(file));
    } catch { setError('Could not upload that image. Check you are signed in as commissioner, or paste a web link instead.'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  };
  const isData = value.startsWith('data:');
  return (
    <Box sx={{ display: 'grid', gap: 0.75 }}>
      {value && <Box component="img" src={value} alt="" sx={{ maxWidth: '100%', maxHeight: 120, objectFit: 'contain', borderRadius: 1, background: '#0003' }} />}
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
        <Box component="button" type="button" disabled={readOnly || busy} onClick={() => input.current?.click()} sx={btn}>{busy ? 'Working…' : value ? 'Replace image' : 'Upload image'}</Box>
        {value && <Box component="button" type="button" disabled={readOnly} onClick={() => onChange('')} sx={btn}>Remove</Box>}
        <input ref={input} type="file" accept="image/*" hidden onChange={e => void pick(e.target.files?.[0])} />
      </Box>
      <Box component="input" type="text" placeholder="…or paste an image link" value={isData ? '' : value} disabled={readOnly} onChange={e => onChange(e.target.value)} sx={{ font: 'inherit', fontSize: 13, p: '6px 8px', borderRadius: 1, border: '1px solid #888' }} />
      {error && <Box sx={{ color: '#d33', fontSize: 12 }}>{error}</Box>}
    </Box>
  );
}

/** An image field: upload from your computer (uploaded to Firebase Storage) or paste a link. */
export const imageField = (label: string): CustomField<string> => ({
  type: 'custom',
  label,
  render: ({ value, onChange, readOnly }) => <ImagePicker value={value ?? ''} onChange={v => onChange(v)} readOnly={readOnly} />,
});
