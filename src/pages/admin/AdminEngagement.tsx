import { useMemo } from 'react';
import Box from '@mui/material/Box';
import { useQuery } from '@tanstack/react-query';
import { listBallots, listAllResponses, listDiscordLinked } from '../../features/engagement/store';
import { usePetitions } from '../../features/petitions/store';
import { isPollClosed } from '../../features/polls/store';
import { usePolls } from '../../features/polls/usePolls';
import { listPresence } from '../../features/presence/store';
import { listTraffic } from '../../features/traffic/store';
import { listReads } from '../../features/reads/store';
import { listQuestionnaires } from '../../features/questionnaires/store';
import { formatDate, type NewsItem } from '../../features/content';
import { useContent } from '../../hooks/useContent';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { isFirebaseConfigured } from '../../lib/firebase';
import { listApprovedUsers } from '../../lib/store/collections';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, ErrorState, Label, Loading, Tag } from '../../ui';

const H2 = { m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 } as const;
const useAdminQuery = <T,>(key: string, fn: () => Promise<T>) => useQuery({ queryKey: ['admin', 'engagement', key], queryFn: fn, enabled: isFirebaseConfigured, retry: false, staleTime: 30_000 });
const ago = (d?: Date) => {
  if (!d) return 'Never';
  const m = Math.max(1, Math.round((Date.now() - d.getTime()) / 60000));
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};
// Page keys are the first two parts of the address (see pathKey). Names match the menu and button labels on the site.
const PAGE_NAMES: Record<string, string> = {
  home: 'Home', standings: 'Standings', updates: 'Headlines', headlines: 'Headlines', profiles: 'Managers', managers: 'Managers', rivalries: 'Rivalries', draft: 'Draft', records: 'Records', champions: 'Champions',
  'trophy-room': 'Trophy Room', rivalry: 'Rivalries', medals: 'Medals', polls: 'Polls', questionnaires: 'Questionnaires', petitions: 'Petitions',
  constitution: 'Constitution', history: 'History', legal: 'Legal', terms: 'Terms of Service', privacy: 'Privacy Policy', login: 'Log in', signup: 'Sign up',
  contracts: 'My Team', 'my-team': 'My Team', 'contracts-league': 'League Cap', 'my-team-league': 'League Cap', 'contracts-restructure': 'Restructure', 'my-team-restructure': 'Restructure', 'contracts-trades': 'Trade Builder', 'my-team-trades': 'Trade Builder', 'contracts-audit': 'Cap Audit', 'my-team-audit': 'Cap Audit',
};
const pageName = (k: string, teamNames: Map<string, string>) => {
  if (PAGE_NAMES[k]) return PAGE_NAMES[k];
  const mgr = k.startsWith('managers-') ? k.slice(9) : k.startsWith('profiles-') ? k.slice(9) : null;
  if (mgr) return `Manager: ${teamNames.get(mgr) ?? mgr}`;
  if (k.startsWith('updates-') || k.startsWith('headlines-')) return 'Headline article';
  if (k.startsWith('contracts-') || k.startsWith('my-team-')) return 'Player contract';
  if (k.startsWith('cap-')) return 'Cap tools';
  return `/${k.split('-').map(x => (x === 'id' ? ':id' : x)).join('/')}`;
};
const COLS = 'minmax(150px,1.4fr) 0.9fr 0.7fr 0.9fr 0.8fr 1.3fr 0.8fr';

function Cell({ done, total, text }: { done?: boolean; total?: boolean; text: string }) {
  return <Box sx={{ fontWeight: 800, color: total === false ? color.muted : done ? color.green : color.gold }}>{text}</Box>;
}

/** Who is taking part: accounts, Discord, reads, votes, surveys and petitions, per team. */
export default function AdminEngagement() {
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId);
  const owners = useAdminQuery('owners', listApprovedUsers);
  const presence = useAdminQuery('presence', listPresence);
  const discord = useAdminQuery('discord', listDiscordLinked);
  const reads = useAdminQuery('reads', listReads);
  const ballots = useAdminQuery('ballots', listBallots);
  const responses = useAdminQuery('responses', listAllResponses);
  const surveys = useAdminQuery('surveys', () => listQuestionnaires(true));
  const traffic = useAdminQuery('traffic', () => listTraffic(30));
  const polls = usePolls();
  const petitions = usePetitions();
  const news = useContent<NewsItem>('news', []);

  const all = [owners, presence, discord, reads, ballots, responses, surveys, teams];
  const rows = useMemo(() => {
    const byRoster = new Map((owners.data ?? []).filter(u => typeof u.rosterId === 'number').map(u => [u.rosterId as number, u]));
    const recent = [...news.items].filter(n => !n.draft && !n.pollId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    const pollList = (polls.data ?? []).filter(p => !isPollClosed(p) || Date.now() - p.deadline.toMillis() < 30 * 86_400_000);
    const openSurveys = (surveys.data ?? []).filter(s => s.published);
    return (teams.data?.teams ?? []).map(t => {
      const u = byRoster.get(t.rosterId);
      const email = u?.email.toLowerCase();
      const has = (f: (e: string) => boolean) => (email ? f(email) : false);
      return {
        team: t, user: u, email,
        seen: email ? presence.data?.[email] : undefined,
        discord: has(e => !!discord.data?.has(e)),
        read: recent.filter(n => has(e => (reads.data ?? []).some(r => r.articleId === n.id && r.email.toLowerCase() === e))).length,
        readOf: recent.length,
        voted: pollList.filter(p => has(e => (ballots.data ?? []).some(b => b.pollId === p.id && b.email.toLowerCase() === e))).length,
        votedOf: pollList.length,
        answered: openSurveys.filter(s => has(e => (responses.data ?? []).some(r => r.questionnaireId === s.id && r.email.toLowerCase() === e))).length,
        answeredOf: openSurveys.length,
        signed: (petitions.data ?? []).filter(p => has(e => p.signers.includes(e))).length,
      };
    });
  }, [owners.data, presence.data, discord.data, reads.data, ballots.data, responses.data, surveys.data, teams.data, polls.data, petitions.data, news.items]);

  if (!isFirebaseConfigured) return (<><AdminPageHeader title="ENGAGEMENT" /><ErrorState title="Firebase is not configured" error="Add the VITE_FIREBASE_* values to .env." /></>);
  if (all.some(x => x.isLoading) || news.isLoading) return <Loading />;
  const failed = all.find(x => x.error)?.error;

  const linked = rows.filter(r => r.user);
  const onDiscord = rows.filter(r => r.discord).length;
  const weekAgo = Date.now() - 7 * 86_400_000;
  const seenWeek = rows.filter(r => r.seen && r.seen.getTime() > weekAgo).length;
  const readAvg = rows.length && rows[0].readOf ? Math.round((rows.reduce((a, r) => a + r.read / r.readOf, 0) / rows.length) * 100) : 0;
  const open = (polls.data ?? []).filter(p => !isPollClosed(p));
  const unlinked = rows.filter(r => !r.user);

  const trafficDays = traffic.data ?? [];
  const last14 = trafficDays.slice(0, 14);
  const maxViews = Math.max(1, ...last14.map(d => d.views));
  const weekDays = trafficDays.slice(0, 7);
  const week = { views: weekDays.reduce((a, d) => a + d.views, 0), visitors: weekDays.reduce((a, d) => a + d.visitors, 0), members: weekDays.reduce((a, d) => a + d.members, 0) };
  // Unique visitors across the week: distinct browser ids. Days from before ids were kept fall back to their daily count.
  const uniqueIds = new Set(weekDays.flatMap(d => d.ids));
  const idless = weekDays.filter(d => d.ids.length === 0).reduce((a, d) => a + d.visitors, 0);
  const uniqueWeek = uniqueIds.size + idless;
  const best = [...trafficDays].sort((a, b) => b.views - a.views)[0];
  const pageTotals = new Map<string, number>();
  for (const d of weekDays) for (const [k, n] of Object.entries(d.paths)) pageTotals.set(k, (pageTotals.get(k) ?? 0) + n);
  const topPages = [...pageTotals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  const tile = (label: string, value: string, sub: string) => (
    <Card sx={{ textAlign: 'center' }}><Label>{label}</Label><Box sx={{ fontFamily: font.display, fontSize: 40, lineHeight: 1.1, my: 0.5 }}>{value}</Box><Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{sub}</Box></Card>
  );

  return (
    <>
      <AdminPageHeader title="ENGAGEMENT" sub="Site traffic, and who is taking part, per team. Use it before a vote to see who is missing." />
      {failed != null && <Box sx={{ mb: 2 }}><ErrorState error={failed} title="Some numbers could not load" /></Box>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        {tile('Accounts linked', `${linked.length}/${rows.length}`, 'teams with a manager account')}
        {tile('On Discord', `${onDiscord}/${rows.length}`, 'linked to the bot')}
        {tile('Seen this week', `${seenWeek}/${rows.length}`, 'opened the site in 7 days')}
        {tile('Headlines read', `${readAvg}%`, 'of the last 5, on average')}
      </Box>

      <Card sx={{ mb: 3 }}>
        <Box component="h2" sx={H2}>TRAFFIC</Box>
        {trafficDays.length === 0 ? (
          <Box sx={{ color: color.muted, fontSize: 14 }}>No visits recorded yet. Every page view, signed in or not, is counted once this version of the site is live. Your own visits and the admin pages are left out.</Box>
        ) : (
          <>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 2.5 }}>
              {tile('Page views', String(week.views), 'last 7 days')}
              {tile('Unique visitors', String(uniqueWeek), idless ? 'last 7 days (older days counted daily)' : 'different browsers, last 7 days')}
              {tile('Not signed in', `${week.visitors ? Math.round(((week.visitors - week.members) / week.visitors) * 100) : 0}%`, 'of visitors, last 7 days')}
              {tile('Best day', String(best?.views ?? 0), best ? `views on ${best.day}` : 'no data')}
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' }, gap: 3 }}>
              <Box>
                <Label>Last 14 days</Label>
                <Box sx={{ display: 'grid', gap: '4px', mt: 1 }}>
                  {last14.map(d => (
                    <Box key={d.day} sx={{ display: 'grid', gridTemplateColumns: '64px 1fr 96px', gap: 1, alignItems: 'center', fontSize: 12, fontWeight: 700 }}>
                      <span style={{ color: color.muted }}>{d.day.slice(5)}</span>
                      <Box sx={{ height: 10, borderRadius: 5, background: color.card2 }}><Box sx={{ width: `${Math.round((d.views / maxViews) * 100)}%`, height: '100%', borderRadius: 5, background: color.green }} /></Box>
                      <span>{d.views} views · {d.visitors} vis.</span>
                    </Box>
                  ))}
                </Box>
              </Box>
              <Box>
                <Label>Top pages, last 7 days</Label>
                <Box sx={{ display: 'grid', gap: '4px', mt: 1 }}>
                  {topPages.map(([k, n]) => (
                    <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, fontSize: 13, fontWeight: 700 }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pageName(k, new Map((teams.data?.teams ?? []).map(t => [t.id, t.short])))}</span><span>{n}</span>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
            <Box sx={{ mt: 1.5, fontSize: 12, color: color.muted, lineHeight: 1.5 }}>
              Counted in your own database: no names, emails or IP addresses. Visitors are browsers, so one person on a phone and a laptop counts twice. Days run on Eastern time.
            </Box>
          </>
        )}
      </Card>

      {open.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <Box component="h2" sx={H2}>OPEN VOTES</Box>
          <Box sx={{ display: 'grid', gap: 2 }}>
            {open.map(p => {
              const voted = rows.filter(r => r.email && (ballots.data ?? []).some(b => b.pollId === p.id && b.email.toLowerCase() === r.email));
              const missing = rows.filter(r => !voted.includes(r));
              const need = p.leagueVote?.quorum;
              return (
                <Box key={p.id} sx={{ borderTop: `1px solid ${color.line}`, pt: 1.5 }}>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                    {p.leagueVote && <Tag tone="gold">Official vote</Tag>}
                    <Box sx={{ fontWeight: 800 }}>{p.question}</Box>
                  </Box>
                  <Box sx={{ fontSize: 13, mt: 0.5, color: need && voted.length < need ? color.gold : color.green, fontWeight: 800 }}>
                    {voted.length} of {rows.length} have voted{need ? ` · ${need} needed for quorum${voted.length >= need ? ', met' : `, ${need - voted.length} more`}` : ''} · closes {p.deadline.toDate().toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric' })}
                  </Box>
                  {missing.length > 0 && <Box sx={{ fontSize: 12, color: color.muted, mt: 0.5 }}>Still to vote: {missing.map(r => r.team.short || r.team.name).join(', ')}</Box>}
                </Box>
              );
            })}
          </Box>
        </Card>
      )}

      <Card>
        <Box component="h2" sx={H2}>BY TEAM</Box>
        {rows.length === 0 ? <EmptyState>No teams loaded yet.</EmptyState> : (
          <Box sx={{ overflowX: 'auto' }}>
            <Box sx={{ minWidth: 820 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: COLS, gap: 1.5, pb: 1, borderBottom: `2px solid ${color.line}` }}>
                {['Team', 'Last seen', 'Discord', 'Headlines', 'Polls', 'Questionnaires', 'Petitions'].map(h => <Label key={h}>{h}</Label>)}
              </Box>
              {rows.map(r => (
                <Box key={r.team.id} sx={{ display: 'grid', gridTemplateColumns: COLS, gap: 1.5, py: 1.25, borderBottom: `1px solid ${color.line}`, alignItems: 'center', fontSize: 14 }}>
                  <Box sx={{ minWidth: 0 }}><Box sx={{ fontWeight: 800, overflowWrap: 'anywhere', lineHeight: 1.25 }}>{r.team.name}</Box><Box sx={{ fontSize: 11, color: color.muted, overflowWrap: 'anywhere' }}>{r.user ? r.user.displayName || r.user.email.split('@')[0] : 'No account linked'}</Box></Box>
                  <Cell done={!!r.seen && r.seen.getTime() > weekAgo} text={ago(r.seen)} />
                  <Cell done={r.discord} text={r.discord ? 'Linked' : 'No'} />
                  <Cell done={r.readOf > 0 && r.read === r.readOf} total={r.readOf > 0} text={`${r.read}/${r.readOf}`} />
                  <Cell done={r.voted === r.votedOf} total={r.votedOf > 0} text={`${r.voted}/${r.votedOf}`} />
                  <Cell done={r.answered === r.answeredOf} total={r.answeredOf > 0} text={`${r.answered}/${r.answeredOf}`} />
                  <Cell done={r.signed > 0} total={r.signed > 0} text={String(r.signed)} />
                </Box>
              ))}
            </Box>
          </Box>
        )}
        <Box sx={{ mt: 1.5, fontSize: 12, color: color.muted, lineHeight: 1.5 }}>
          Headlines: the last 5 news headlines opened. Polls: open polls plus those closed in the last 30 days. Questionnaires: published ones. {unlinked.length > 0 ? `No account linked: ${unlinked.map(r => r.team.short || r.team.name).join(', ')}. Link them in Admin > Users.` : ''} Updated {formatDate(new Date().toISOString().slice(0, 10))}.
        </Box>
      </Card>
    </>
  );
}
