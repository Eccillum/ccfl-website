import { useCallback, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import { color, font } from '../../theme/tokens';
import { Pill } from '../primitives';
import { ConfirmContext, type Confirm, type ConfirmOptions } from './context';

/** Mount once near the root. Any component can then ask a yes/no question through useConfirm(). */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const confirm: Confirm = useCallback(opts => new Promise<boolean>(resolve => {
    resolver.current?.(false); // a second question while one is open cancels the first
    resolver.current = resolve;
    setOptions(typeof opts === 'string' ? { message: opts } : opts);
  }), []);

  const settle = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOptions(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog
        open={options !== null}
        onClose={() => settle(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { background: color.card, color: color.cream, border: `2.5px solid ${color.line}`, borderRadius: '24px', backgroundImage: 'none', p: { xs: 2, sm: 3 } } } }}
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
      >
        <Box id="confirm-title" sx={{ fontFamily: font.display, fontSize: 26, mb: 1 }}>{(options?.title ?? 'Are you sure?').toUpperCase()}</Box>
        <Box id="confirm-message" sx={{ color: color.muted, lineHeight: 1.55, mb: 2.5 }}>{options?.message}</Box>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <Pill size="sm" onClick={() => settle(false)}>Cancel</Pill>
          <Pill size="sm" variant={options?.danger ? 'danger' : 'primary'} autoFocus onClick={() => settle(true)}>{options?.confirmLabel ?? 'Confirm'}</Pill>
        </Box>
      </Dialog>
    </ConfirmContext.Provider>
  );
}
