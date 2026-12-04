import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { color } from '../theme/tokens';
import { DisplayTitle } from './primitives';

/** Title block at the top of every commissioner page. */
export function AdminPageHeader({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <Box sx={{ mb: 2.75, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
      <Box>
        <DisplayTitle accent="blue" size={48} align="left">{title}</DisplayTitle>
        {sub && <Box sx={{ color: color.muted, fontWeight: 600, mt: 1.75, maxWidth: 760, lineHeight: 1.5 }}>{sub}</Box>}
      </Box>
      {actions}
    </Box>
  );
}
