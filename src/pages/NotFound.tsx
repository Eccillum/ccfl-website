import Box from '@mui/material/Box';
import { color } from '../theme/tokens';
import { DisplayTitle, Pill } from '../ui';

export default function NotFound() {
  return (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <DisplayTitle>PAGE NOT FOUND</DisplayTitle>
      <Box sx={{ color: color.muted, fontWeight: 600, my: 3 }}>That play got blown dead. The page you wanted is not here.</Box>
      <Pill to="/" variant="primary">Back to home</Pill>
    </Box>
  );
}
