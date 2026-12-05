import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { color, font } from '../../theme/tokens';
import { Card, ErrorState, Pill, Tag } from '../../ui';
import { formatRemaining } from './time';
import { castVote, fetchResults, isPollClosed, type Poll } from './store';

const when = (d: Date) => d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function useNow(live: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!live) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [live]);
  return now;
}

function Bar({ share, lead }: { share: number; lead: boolean }) {
  return (
    <Box sx={{ height: 8, borderRadius: 4, background: color.card2, overflow: 'hidden', mt: 0.75 }}>
      <Box sx={{ height: '100%', width: `${Math.round(share * 100)}%`, background: lead ? color.gold : color.muted, transition: 'width .3s' }} />
    </Box>
  );
}

/** One poll: vote while it is open, see tallies when the rules allow, final results once it closes. */
export default function PollCard({ poll, onClose, onDelete, showVoters, resultsOnly }: {
  poll: Poll; onClose?: () => void; onDelete?: () => void;
  /** Names of who voted for what. Only the commissioner page passes this: nowhere else ever shows names. */
  showVoters?: boolean;
  /** Show the results instead of the voting buttons (for an update, once the poll has closed). */
  resultsOnly?: boolean;
}) {
  const { user, isMember, isCommissioner } = useAuth();
  const qc = useQueryClient();
  const now = useNow(!poll.closedAt);
  const closed = isPollClosed(poll, now);
  const canVote = (isMember || isCommissioner) && !!user;
  const results = useQuery({ queryKey: ['poll', poll.id, 'results'], queryFn: () => fetchResults(poll.id), enabled: canVote, refetchInterval: closed ? false : 30_000, retry: false });
  const vote = useMutation({ mutationFn: (optionId: string) => castVote(poll.id, optionId), onSuccess: () => qc.invalidateQueries({ queryKey: ['poll', poll.id, 'results'] }) });

  const r = results.data;
  const total = r?.counts ? Object.values(r.counts).reduce((a, b) => a + b, 0) : 0;
  const top = r?.counts ? Math.max(...Object.values(r.counts)) : 0;
  const showTally = !!r?.visible && !!r.counts;
  const voted = r?.myVote;

  return (
    <Card>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 1 }}>
        <Tag tone={closed ? 'cream' : 'green'}>{closed ? 'Closed' : 'Open'}</Tag>
        {poll.anonymous && <Tag tone="cream">Anonymous</Tag>}
        <Box sx={{ ml: 'auto', fontSize: 11, color: color.muted, fontWeight: 700 }}>{closed ? `Ended ${when((poll.closedAt ?? poll.deadline).toDate())}` : `${formatRemaining(poll.deadline.toMillis() - now)} left · closes ${when(poll.deadline.toDate())}`}</Box>
      </Box>
      <Box sx={{ fontFamily: font.display, fontSize: 24, lineHeight: 1.15, mb: 1.5 }}>{poll.question}</Box>

      <Box sx={{ display: 'grid', gap: 1 }}>
        {poll.options.map(o => {
          const n = r?.counts?.[o.id] ?? 0;
          const mine = voted === o.id;
          const interactive = !closed && canVote && !resultsOnly;
          const won = closed && showTally && total > 0 && n === top;
          return (
            <Box
              key={o.id}
              component={interactive ? 'button' : 'div'}
              {...(interactive ? { type: 'button', onClick: () => vote.mutate(o.id), disabled: vote.isPending } : {})}
              sx={{ all: 'unset', boxSizing: 'border-box', display: 'block', width: '100%', p: '10px 14px', borderRadius: '14px', border: `2px solid ${mine ? color.gold : color.line}`, background: mine ? 'rgba(255,255,255,0.05)' : 'transparent', cursor: interactive ? 'pointer' : 'default', '&:hover': interactive ? { borderColor: color.cream } : undefined, '&:focus-visible': { outline: `2px solid ${color.cream}`, outlineOffset: 2 } }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, fontWeight: 700 }}>
                <span>{mine ? '✓ ' : ''}{o.label}{won ? ' 🏆' : ''}</span>
                {showTally && <span style={{ color: color.muted }}>{n} · {total ? Math.round((n / total) * 100) : 0}%</span>}
              </Box>
              {showTally && <Bar share={total ? n / total : 0} lead={n > 0 && n === top} />}
            </Box>
          );
        })}
      </Box>

      <Box sx={{ mt: 1.5, fontSize: 12, color: color.muted, lineHeight: 1.5 }}>
        {!user ? 'Log in to vote.' : !canVote ? 'Only approved league members can vote.' : results.isLoading ? 'Loading…' : (
          <>
            {r ? `${r.turnout} vote${r.turnout === 1 ? '' : 's'} so far. ` : ''}
            {!closed && voted && !resultsOnly ? 'You can change your vote until it closes. ' : ''}
            {!closed && !voted && !resultsOnly ? 'Tap an option to vote. ' : ''}
            {r && !r.visible ? 'Results appear when voting closes. ' : ''}
            {r?.visible && isCommissioner && !closed && poll.showResults === 'afterClose' ? 'Only you can see these live results. ' : ''}
            {closed && showTally ? 'Final results.' : ''}
            {poll.anonymous ? 'Votes are anonymous: nobody, including the commissioner, can see who voted for what.' : ''}
          </>
        )}
      </Box>
      {showVoters && r?.voters && r.voters.length > 0 && (
        <Box sx={{ mt: 1, fontSize: 12, color: color.muted }}>
          {r.voters.map(v => `${v.email.split('@')[0]}: ${poll.options.find(o => o.id === v.optionId)?.label ?? '?'}`).join(' · ')}
        </Box>
      )}
      {!!results.error && <Box sx={{ mt: 1 }}><ErrorState error={results.error} title="Could not load results" /></Box>}
      {!!vote.error && <Box sx={{ mt: 1 }}><ErrorState error={vote.error} title="Could not record your vote" /></Box>}
      {(onClose || onDelete) && (
        <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
          {onClose && !closed && <Pill size="sm" onClick={onClose}>Close now</Pill>}
          {onDelete && <Pill size="sm" onClick={onDelete}>Delete</Pill>}
        </Box>
      )}
    </Card>
  );
}
