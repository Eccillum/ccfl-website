import Box from '@mui/material/Box';
import { color } from '../../theme/tokens';
import { isActive } from './store';

/** Green when the person was seen on the site in the last couple of minutes; a dim ring otherwise. */
export default function PresenceDot({ seen }: { seen?: Date }) {
  const active = isActive(seen);
  const title = active ? 'Active on the site now' : seen ? `Last seen ${seen.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` : 'Not seen yet';
  return (
    <Box component="span" title={title} aria-label={active ? 'Active now' : 'Not active'} sx={{ display: 'inline-block', flex: 'none', width: 9, height: 9, borderRadius: '50%', mr: 1, verticalAlign: 'middle', boxSizing: 'border-box', background: active ? color.green : 'transparent', border: active ? 'none' : `2px solid ${color.muted}`, opacity: active ? 1 : 0.5 }} />
  );
}
