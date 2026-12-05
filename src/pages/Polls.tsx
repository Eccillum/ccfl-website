import Box from '@mui/material/Box';
import { useAuth } from '../auth/AuthContext';
import PollCard from '../features/polls/PollCard';
import { isPollClosed } from '../features/polls/store';
import { usePolls } from '../features/polls/usePolls';
import { color, font } from '../theme/tokens';
import { DisplayTitle, EmptyState, ErrorState, Loading } from '../ui';

const H2 = { m: '0 0 12px', pb: 1, fontFamily: font.display, fontWeight: 400, fontSize: 26, borderBottom: `3px solid ${color.line}` } as const;

/** League polls: open ones to vote on, closed ones with final results. */
export default function Polls() {
  const { isMember, isCommissioner, ready } = useAuth();
  const polls = usePolls(isMember || isCommissioner);
  if (!ready) return <Loading />;
  const all = polls.data ?? [];
  const open = all.filter(p => !isPollClosed(p));
  const closed = all.filter(p => isPollClosed(p));
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
      <DisplayTitle>POLLS</DisplayTitle>
      {!isMember && !isCommissioner ? <EmptyState>Log in with an approved league account to see and vote in polls.</EmptyState>
        : polls.isLoading ? <Loading /> : polls.error ? <ErrorState error={polls.error} title="Could not load polls" /> : (
          <>
            <Box>
              <Box component="h2" sx={H2}>OPEN</Box>
              {open.length === 0 ? <EmptyState>No open polls right now.</EmptyState> : <Box sx={{ display: 'grid', gap: 2 }}>{open.map(p => <PollCard key={p.id} poll={p} />)}</Box>}
            </Box>
            {closed.length > 0 && (
              <Box>
                <Box component="h2" sx={H2}>CLOSED</Box>
                <Box sx={{ display: 'grid', gap: 2 }}>{closed.map(p => <PollCard key={p.id} poll={p} />)}</Box>
              </Box>
            )}
          </>
        )}
    </Box>
  );
}
