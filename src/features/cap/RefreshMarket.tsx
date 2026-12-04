import Box from '@mui/material/Box';
import { color } from '../../theme/tokens';
import { ErrorState, Pill } from '../../ui';
import { useRefreshMarket } from './negotiations';

/** Commissioner control: rebuild the player pricing snapshot from Sleeper now. It also refreshes itself every Tuesday. */
export default function RefreshMarket({ updatedAt }: { updatedAt?: number }) {
  const refresh = useRefreshMarket();
  return (
    <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center', flexWrap: 'wrap' }}>
      <Pill size="sm" disabled={refresh.isPending} onClick={() => refresh.mutate()}>{refresh.isPending ? 'Refreshing… (up to a minute)' : 'Refresh player pricing'}</Pill>
      <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 600 }}>
        {updatedAt ? `Last updated ${new Date(updatedAt).toLocaleString()}` : 'Not generated yet'}
        {refresh.isSuccess && ` · refreshed ${refresh.data.players} players`}
      </Box>
      {refresh.error && <ErrorState error={refresh.error} title="Could not refresh" />}
    </Box>
  );
}
