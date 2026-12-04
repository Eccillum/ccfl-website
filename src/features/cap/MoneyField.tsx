import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { color } from '../../theme/tokens';
import { Pill } from '../../ui';

type Props = {
  label: string;
  /** The value as text, in millions ("12.5"). */
  value: string;
  onChange: (next: string) => void;
  /** Size of the +/- step, in millions. Default 0.1 ($100,000). */
  step?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  /** Digits after the decimal point. Default 1. */
  decimals?: number;
  suffix?: string;
};

/** Keeps only digits and one decimal point, and trims to `decimals` places. Anything else is dropped as it is typed. */
function cleanNumber(raw: string, decimals: number): string {
  let out = raw.replace(/[^\d.]/g, '');
  const dot = out.indexOf('.');
  if (dot !== -1) out = out.slice(0, dot + 1) + out.slice(dot + 1).replace(/\./g, '');
  if (decimals === 0) out = out.replace(/\./g, '');
  else if (dot !== -1) out = out.slice(0, out.indexOf('.') + 1 + decimals);
  return out.slice(0, 7);
}

/** A number-only field with plus and minus buttons. Typing is filtered, never trusted as free text. */
export default function MoneyField({ label, value, onChange, step = 0.1, min = 0, max = 500, disabled, decimals = 1, suffix }: Props) {
  const n = Number(value);
  const bump = (dir: 1 | -1) => {
    const base = Number.isFinite(n) ? n : 0;
    // Round to avoid 0.1 + 0.2 style drift, then clamp.
    const next = Math.min(max, Math.max(min, Math.round((base + dir * step) * 10 ** decimals) / 10 ** decimals));
    onChange(next.toFixed(decimals));
  };
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.75 }}>
      <TextField
        size="small"
        label={label}
        value={value}
        disabled={disabled}
        onChange={e => onChange(cleanNumber(e.target.value, decimals))}
        onBlur={() => { if (value !== '' && Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)).toFixed(decimals)); }}
        onKeyDown={e => { if (e.key === 'ArrowUp') { e.preventDefault(); bump(1); } else if (e.key === 'ArrowDown') { e.preventDefault(); bump(-1); } }}
        slotProps={{ htmlInput: { inputMode: decimals ? 'decimal' : 'numeric', pattern: decimals ? '[0-9]*[.]?[0-9]*' : '[0-9]*', autoComplete: 'off', maxLength: 7 } }}
        sx={{ flex: 1, minWidth: 90 }}
      />
      <Pill size="sm" disabled={disabled || n <= min} onClick={() => bump(-1)} aria-label={`Decrease ${label}`}>−</Pill>
      <Pill size="sm" disabled={disabled || n >= max} onClick={() => bump(1)} aria-label={`Increase ${label}`}>+</Pill>
      {suffix && <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 700, alignSelf: 'center' }}>{suffix}</Box>}
    </Box>
  );
}
