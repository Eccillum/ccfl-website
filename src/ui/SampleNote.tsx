import Box from '@mui/material/Box';
import { color } from '../theme/tokens';
import { Tag } from './primitives';

/** Flags a section that is showing the design's sample data instead of commissioner-entered content. */
export function SampleNote({ show = true }: { show?: boolean }) {
  if (!show) return null;
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, color: color.muted, fontSize: 11, fontWeight: 700 }}>
      <Tag tone="gold">Sample data</Tag>
      <span>Replace it in the commissioner area.</span>
    </Box>
  );
}
