import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { color, font } from '../../theme/tokens';
import { Card, ErrorState, Pill, Tag, useConfirm } from '../../ui';
import { formatRemaining } from './time';
import { castVote, fetchResults, isPollClosed, type LeagueVote, type Outcome, type Poll } from './store';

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

const RULING = {
  passed: { tone: 'green', title: 'PASSED' },
  failed: { tone: 'cream', title: 'FAILED' },
  noquorum: { tone: 'cream', title: 'NO QUORUM' },
} as const;

/** The ruling on a closed league vote. It sits on the headline that carries the poll, which is the record of it. */
function Ruling({ outcome, leagueVote, turnout }: { outcome: Outcome; leagueVote: LeagueVote; turnout: number }) {
  const t = RULING[outcome.result];
  const pct = Math.round(outcome.share * 100);
  const detail = outcome.result === 'noquorum'
    ? `Only ${turnout} of the ${leagueVote.quorum} owners needed took part, so the vote does not count.`
    : `${outcome.yes} yes, ${outcome.no} no, ${outcome.abstain} abstained. ${pct}% of ballots in favor; ${Math.round(leagueVote.threshold * 100)}% was needed.`;
  return (
    <Box sx={{ mb: 1.5, p: '12px 14px', borderRadius: '14px', border: `2px solid ${outcome.result === 'passed' ? color.gold : color.line}`, background: 'rgba(255,255,255,0.04)' }}>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 0.5 }}><Tag tone={t.tone}>Ruling</Tag><Box sx={{ fontFamily: font.display, fontSize: 22 }}>{t.title}</Box></Box>
      <Box sx={{ fontSize: 13, lineHeight: 1.5 }}>{detail}</Box>
      {outcome.result === 'passed' && <Box sx={{ fontSize: 12, color: color.muted, mt: 0.5 }}>Takes effect next season unless the proposal said otherwise, and goes in the Charter change log.</Box>}
    </Box>
  );
}

/** One poll: vote while it is open, see tallies when the rules allow, final results once it closes. */
export default function PollCard({ poll, onClose, onDelete, showVoters, resultsOnly, hideQuestion }: {
  poll: Poll; onClose?: () => void; onDelete?: () => void;
  /** Names of who voted for what. Only the commissioner page passes this: nowhere else ever shows names. */
  showVoters?: boolean;
  /** Show the results instead of the voting buttons (for an update, once the poll has closed). */
  resultsOnly?: boolean;
  /** Leave the question out when the page around the card already states it. */
  hideQuestion?: boolean;
}) {
  const { user, team, isCommissioner } = useAuth();
  const qc = useQueryClient();
  const now = useNow(!poll.closedAt);
  const closed = isPollClosed(poll, now);
  const canSee = true; // polls are public to watch
  // Only managers (accounts linked to a team) vote; everyone approved can watch.
  const canVote = !!user && !!team;
  const results = useQuery({ queryKey: ['poll', poll.id, 'results'], queryFn: () => fetchResults(poll.id), enabled: canSee, refetchInterval: closed ? false : 30_000, retry: false });
  const confirm = useConfirm();
  // Votes are final, so ask before sending one.
  const cast = (optionId: string, label: string) => { void confirm({ message: `Vote "${label}"? Your vote is final and can't be changed.`, confirmLabel: 'Cast vote' }).then(ok => { if (ok) vote.mutate(optionId); }); };
  const vote = useMutation({ mutationFn: (optionId: string) => castVote(poll.id, optionId), onSuccess: () => qc.invalidateQueries({ queryKey: ['poll', poll.id, 'results'] }) });

  const r = results.data;
  const total = r?.counts ? Object.values(r.counts).reduce((a, b) => a + b, 0) : 0;
  const top = r?.counts ? Math.max(...Object.values(r.counts)) : 0;
  const showTally = !!r?.visible && !!r.counts;
  const voted = r?.myVote;

  if (poll.leagueVote) {
    const lv = poll.leagueVote;
    const tone = { yes: color.green, no: color.red, abstain: color.muted } as Record<string, string>;
    const chip = (label: string, value: string) => (
      <Box sx={{ flex: 1, minWidth: 96, p: '10px 12px', borderRadius: '14px', background: color.card2, textAlign: 'center' }}>
        <Box sx={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.14em', color: color.muted, textTransform: 'uppercase' }}>{label}</Box>
        <Box sx={{ fontFamily: font.display, fontSize: 24, lineHeight: 1.2, mt: 0.25 }}>{value}</Box>
      </Box>
    );
    return (
      <Card>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 1.5 }}>
          <Tag tone="gold">Official league vote</Tag>
          {poll.anonymous && <Tag tone="cream">Anonymous</Tag>}
          <Tag tone={closed ? 'cream' : 'green'}>{closed ? 'Closed' : 'Voting open'}</Tag>
        </Box>
        {!hideQuestion && <Box sx={{ fontFamily: font.display, fontSize: 28, lineHeight: 1.15, mb: 1.5, overflowWrap: 'anywhere' }}>{poll.question}</Box>}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {chip(closed ? 'Ended' : 'Time left', closed ? when((poll.closedAt ?? poll.deadline).toDate()) : formatRemaining(poll.deadline.toMillis() - now))}
          {chip('To pass', `${Math.round(lv.threshold * 100)}%`)}
          {chip('Quorum', `${lv.quorum} of 12`)}
        </Box>
        {r?.outcome && <Ruling outcome={r.outcome} leagueVote={lv} turnout={r.turnout} />}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.25 }}>
          {poll.options.map(o => {
            const n = r?.counts?.[o.id] ?? 0;
            const mine = voted === o.id;
            const interactive = !closed && canVote && !resultsOnly && !voted;
            const c = tone[o.id] ?? color.cream;
            return (
              <Box
                key={o.id}
                component={interactive ? 'button' : 'div'}
                {...(interactive ? { type: 'button', onClick: () => cast(o.id, o.label), disabled: vote.isPending } : {})}
                sx={{ all: 'unset', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0.5, minHeight: 88, p: '12px', borderRadius: '18px', textAlign: 'center', border: `2.5px solid ${mine ? c : color.line}`, background: mine ? `${c}26` : 'transparent', cursor: interactive ? 'pointer' : 'default', transition: 'border-color .15s, transform .15s', '&:hover': interactive ? { borderColor: c, transform: 'translateY(-2px)' } : undefined, '&:focus-visible': { outline: `2px solid ${color.cream}`, outlineOffset: 2 } }}
              >
                <Box sx={{ fontFamily: font.display, fontSize: 28, lineHeight: 1, color: mine ? c : color.cream }}>{mine ? '✓ ' : ''}{o.label.toUpperCase()}</Box>
                {showTally && <Box sx={{ fontSize: 12, fontWeight: 700, color: color.muted }}>{n} {n === 1 ? 'vote' : 'votes'}</Box>}
              </Box>
            );
          })}
        </Box>
        <Box sx={{ mt: 1.5, fontSize: 12, color: color.muted, lineHeight: 1.5 }}>
          {!user ? 'Log in to vote.' : !canVote ? 'Only team managers can vote. Your account is not linked to a team.' : results.isLoading ? 'Loading…' : (
            <>
              {r ? `${r.turnout} of 12 have voted. ` : ''}
              {!closed && voted && !resultsOnly ? 'Your vote is in. Votes are final. ' : ''}
              {!closed && !voted && !resultsOnly ? 'Tap Yes, No or Abstain. Your vote is final. Abstaining counts toward the quorum but is not a ballot. ' : ''}
              {r && !r.visible ? 'Results appear when voting closes. ' : ''}
              {poll.anonymous ? 'Anonymous: nobody can see who voted for what.' : ''}
            </>
          )}
        </Box>
        {showVoters && r?.voters && r.voters.length > 0 && (
          <Box sx={{ mt: 1, fontSize: 12, color: color.muted }}>{r.voters.map(v => `${v.email.split('@')[0]}: ${poll.options.find(o => o.id === v.optionId)?.label ?? '?'}`).join(' · ')}</Box>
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

  return (
    <Card>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 1 }}>
        <Tag tone={closed ? 'cream' : 'green'}>{closed ? 'Closed' : 'Open'}</Tag>
        {poll.anonymous && <Tag tone="cream">Anonymous</Tag>}
        <Box sx={{ ml: 'auto', fontSize: 11, color: color.muted, fontWeight: 700 }}>{closed ? `Ended ${when((poll.closedAt ?? poll.deadline).toDate())}` : `${formatRemaining(poll.deadline.toMillis() - now)} left · closes ${when(poll.deadline.toDate())}`}</Box>
      </Box>
      {!hideQuestion && <Box sx={{ fontFamily: font.display, fontSize: 24, lineHeight: 1.15, mb: 1.5 }}>{poll.question}</Box>}

      <Box sx={{ display: 'grid', gap: 1 }}>
        {poll.options.map(o => {
          const n = r?.counts?.[o.id] ?? 0;
          const mine = voted === o.id;
          const interactive = !closed && canVote && !resultsOnly && !voted;
          const won = closed && showTally && total > 0 && n === top;
          return (
            <Box
              key={o.id}
              component={interactive ? 'button' : 'div'}
              {...(interactive ? { type: 'button', onClick: () => cast(o.id, o.label), disabled: vote.isPending } : {})}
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
            {!closed && voted && !resultsOnly ? 'Your vote is in. Votes are final. ' : ''}
            {!closed && !voted && !resultsOnly ? 'Tap an option to vote. Your vote is final. ' : ''}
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
