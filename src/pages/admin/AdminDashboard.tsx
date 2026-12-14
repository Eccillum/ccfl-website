import Box from '@mui/material/Box';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useCalendar } from '../../features/admin/calendar';
import { ROLLOVER_TASKS, useRollover } from '../../features/admin/rollover';
import { useRoadmap } from '../../features/admin/useRoadmap';
import { formatDate, type NewsItem } from '../../features/content';
import { usePolls } from '../../features/polls/usePolls';
import { isPollClosed } from '../../features/polls/store';
import { isQuestionnaireClosed } from '../../features/questionnaires/store';
import { useQuestionnaires } from '../../features/questionnaires/useQuestionnaires';
import { listTraffic, trafficDay } from '../../features/traffic/store';
import { useContent } from '../../hooks/useContent';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { isFirebaseConfigured } from '../../lib/firebase';
import { listApprovedUsers, listSignupRequests } from '../../lib/store/collections';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, DataRow, EmptyState, Label, Pill, SectionTitle, Tile } from '../../ui';

const H2 = { m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 } as const;
const SEASON_LABEL: Record<string, string> = { regular: 'regular season', post: 'playoffs', off: 'offseason', pre: 'preseason' };

function Stat({ label, value, sub, to }: { label: string; value: string | number; sub?: string; to?: string }) {
  return (
    <Card tone="card2" flat sx={{ textAlign: 'center', ...(to ? { display: 'block' } : {}) }} {...(to ? { component: RouterLink, to } : {})}>
      <Label>{label}</Label>
      <Box sx={{ fontFamily: font.display, fontSize: 40, lineHeight: 1.1, my: 0.5 }}>{value}</Box>
      {sub && <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{sub}</Box>}
    </Card>
  );
}

function Item({ ok, text, to, action = 'Open' }: { ok?: boolean; text: string; to: string; action?: string }) {
  return (
    <DataRow cols="14px minmax(0,1fr) auto" sx={{ alignItems: 'center' }}>
      <Box sx={{ width: 10, height: 10, borderRadius: '50%', background: ok ? color.green : color.gold }} />
      <span>{text}</span>
      <Pill size="sm" to={to}>{action}</Pill>
    </DataRow>
  );
}

/** Seven small bars of views per day, newest on the right. */
function TrafficCard() {
  const q = useQuery({ queryKey: ['admin', 'traffic', 7], queryFn: () => listTraffic(7), enabled: isFirebaseConfigured, retry: false });
  const days = Array.from({ length: 7 }, (_, i) => trafficDay(new Date(Date.now() - (6 - i) * 86_400_000)));
  const by = new Map((q.data ?? []).map(d => [d.day, d]));
  const rows = days.map(d => ({ day: d, views: by.get(d)?.views ?? 0, visitors: by.get(d)?.visitors ?? 0 }));
  const max = Math.max(1, ...rows.map(r => r.views));
  const total = rows.reduce((n, r) => n + r.views, 0);
  return (
    <Card>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}>
        <Box component="h2" sx={H2}>TRAFFIC</Box>
        <Pill size="sm" to="/admin/engagement">Engagement</Pill>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: 90 }}>
        {rows.map(r => <Box key={r.day} title={`${r.day}: ${r.views} views, ${r.visitors} visitors`} sx={{ flex: 1, height: `${Math.max(4, (r.views / max) * 100)}%`, background: r.day === days[6] ? color.gold : color.blue, borderRadius: '4px 4px 0 0' }} />)}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.75, fontSize: 11, fontWeight: 700, color: color.muted }}>
        <span>{rows[0].day.slice(5)}</span><span>{total} views in 7 days</span><span>today</span>
      </Box>
    </Card>
  );
}

/** The next few calendar events that are still open. */
function UpcomingCard() {
  const { events } = useCalendar();
  const today = trafficDay();
  const next = events.filter(e => !e.done && (e.endDate ?? e.date) >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  return (
    <Card>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}>
        <Box component="h2" sx={H2}>COMING UP</Box>
        <Pill size="sm" to="/admin/calendar">Calendar</Pill>
      </Box>
      {next.length === 0 ? <EmptyState>Nothing scheduled.</EmptyState> : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {next.map(e => (
            <DataRow key={e.id} cols="minmax(0,1fr) auto" sx={{ alignItems: 'center' }}>
              <Box sx={{ minWidth: 0, fontWeight: 800 }}>{e.title}</Box>
              <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 700 }}>{formatDate(e.date)}</Box>
            </DataRow>
          ))}
        </Box>
      )}
    </Card>
  );
}

/** A short roadmap summary with a way into the full page. */
function RoadmapSummary() {
  const { items } = useRoadmap();
  const count = (k: string) => items.filter(i => i.stage === k).length;
  const building = items.filter(i => i.stage === 'now');
  return (
    <Card>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}>
        <Box component="h2" sx={H2}>ROADMAP</Box>
        <Pill size="sm" to="/admin/roadmap">Open</Pill>
      </Box>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', fontSize: 11, fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase', mb: 1.25 }}>
        <Box component="span" sx={{ color: color.green }}>{count('done')} shipped</Box>
        <Box component="span" sx={{ color: color.gold }}>{count('now')} in build</Box>
        <Box component="span">{count('next')} planned</Box>
        <Box component="span" sx={{ color: color.muted }}>{count('later')} ideas</Box>
      </Box>
      {building.length > 0 && <Box sx={{ fontWeight: 800 }}>Building now: {building.map(b => b.title).join(', ')}</Box>}
    </Card>
  );
}

/** The commissioner's home: what needs doing, quick ways in, and the state of the league feed. */
export default function AdminDashboard() {
  const { hasFlag } = useAuth();
  const { leagueId, season, week, seasonType } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId);
  const qc = useQueryClient();
  const users = useQuery({ queryKey: ['admin', 'approved'], queryFn: listApprovedUsers, enabled: isFirebaseConfigured, retry: false });
  const requests = useQuery({ queryKey: ['admin', 'requests'], queryFn: listSignupRequests, enabled: isFirebaseConfigured, retry: false });
  const news = useContent<NewsItem>('news', []);
  const polls = usePolls();
  const forms = useQuestionnaires();
  const openPolls = (polls.data ?? []).filter(p => !isPollClosed(p)).length;
  const openForms = (forms.data ?? []).filter(f => f.published && !isQuestionnaireClosed(f)).length;
  const drafts = news.items.filter(n => n.draft).length;

  const pending = (requests.data ?? []).filter(r => r.status === 'pending').length;
  const posts = [...news.items].sort((a, b) => b.date.localeCompare(a.date));
  const lastPost = posts[0];
  const daysSince = lastPost ? Math.floor((Date.now() - new Date(lastPost.date).getTime()) / 86_400_000) : undefined;
  const stale = daysSince === undefined || daysSince > 7;
  const synced = teams.dataUpdatedAt ? new Date(teams.dataUpdatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '—';
  const roll = useRollover(Number(season) + 1);
  const rollTasks = ROLLOVER_TASKS.filter(t => !t.flag || hasFlag(t.flag));
  const rollDone = rollTasks.filter(t => roll.state.done[t.id]).length;
  const live = seasonType === 'regular' || seasonType === 'post';

  return (
    <>
      <AdminPageHeader title="COMMISSIONER" sub="Everything you run in one place." />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1.75 }}>
        <Stat label="Teams" value={teams.data?.teams.length ?? '—'} sub={`${season} season`} />
        <Stat label={live ? 'Week' : 'Season'} value={live ? week : season} sub={SEASON_LABEL[seasonType ?? ''] ?? seasonType} />
        <Stat label="Members" value={isFirebaseConfigured ? users.data?.length ?? '—' : '—'} sub="approved to sign in" to="/admin/users" />
        <Stat label="Requests" value={isFirebaseConfigured ? pending : '—'} sub="waiting for review" to="/admin/users" />
      </Box>

      <SectionTitle variant="plain">Quick actions</SectionTitle>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: '14px' }}>
        <Tile to="/admin/updates" label="Post a headline" icon="chat" />
        <Tile to="/admin/polls" label="Polls" icon="bars" />
        <Tile to="/admin/questionnaires" label="Questionnaires" icon="doc" />
        <Tile to="/admin/reads" label="Reads" icon="list" />
        <Tile to="/admin/engagement" label="Engagement" icon="trend" />
        <Tile to="/admin/calendar" label="Calendar" icon="cal" />
        <Tile to="/admin/banners" label="Banners" icon="banner" />
        <Tile to="/admin/users" label="Users" icon="users" />
        <Tile to="/admin/rollover" label="Rollover" icon="list" />
        <Tile to="/admin/league" label="League" icon="gear" />
        <Tile to="/admin/commish" label="Loader" icon="star" />
        <Tile to="/admin/labs" label="Labs" icon="bolt" />
        <Tile to="/admin/testers" label="Testers" icon="flask" />
        {hasFlag('cap') && <Tile to="/admin/cap" label="Cap & Contracts" icon="coin" isNew />}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, mt: 3.5, alignItems: 'start' }}>
        <Card>
          <Box component="h2" sx={H2}>NEEDS ATTENTION</Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <Item ok={pending === 0} text={pending ? `${pending} sign-up request${pending > 1 ? 's' : ''} waiting` : 'No sign-up requests waiting'} to="/admin/users" action={pending ? 'Review' : 'Open'} />
            <Item ok={!stale} text={daysSince === undefined ? 'No headlines published yet' : stale ? `Last headline was ${daysSince} days ago` : 'A headline went out this week'} to="/admin/updates" action="Write" />
            <Item ok text={openPolls ? `${openPolls} poll${openPolls > 1 ? 's' : ''} open for voting` : 'No polls open'} to="/admin/polls" action={openPolls ? 'View' : 'New'} />
            <Item ok text={openForms ? `${openForms} questionnaire${openForms > 1 ? 's' : ''} open` : 'No questionnaires open'} to="/admin/questionnaires" action={openForms ? 'View' : 'New'} />
            <Item ok={rollDone === rollTasks.length} text={`${roll.state.season} rollover: ${rollDone} of ${rollTasks.length} done`} to="/admin/rollover" action={rollDone === rollTasks.length ? 'Open' : 'Continue'} />
            {drafts > 0 && <Item text={`${drafts} draft headline${drafts > 1 ? 's' : ''} not published`} to="/admin/updates" action="Open" />}
            {!isFirebaseConfigured && <Item text="Firebase is not configured, so nothing can be saved" to="/admin/league" action="Check" />}
          </Box>
        </Card>
        <Card>
          <Box component="h2" sx={H2}>LEAGUE SYNC</Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <DataRow cols="minmax(0,1fr) auto"><span>Sleeper league</span><b style={{ color: teams.error ? color.red : color.green }}>{teams.error ? 'Error' : teams.data ? 'Connected' : 'Connecting'}</b></DataRow>
            <DataRow cols="minmax(0,1fr) auto"><span>Last sync</span><b>{synced}</b></DataRow>
            <DataRow cols="minmax(0,1fr) auto"><span>Content database</span><b style={{ color: isFirebaseConfigured ? color.green : color.gold }}>{isFirebaseConfigured ? 'Firebase connected' : 'Not configured'}</b></DataRow>
          </Box>
          <Box sx={{ mt: 1.75, display: 'flex', gap: 1 }}>
            <Pill size="sm" onClick={() => void qc.invalidateQueries({ queryKey: ['sleeper'] })}>Sync now</Pill>
            <Pill size="sm" to="/admin/league">League details</Pill>
          </Box>
        </Card>
        <TrafficCard />
        <UpcomingCard />
      </Box>

      <Card sx={{ mt: 2.5 }}>
        <Box component="h2" sx={H2}>RECENT HEADLINES</Box>
        {posts.length === 0 ? <EmptyState>Nothing published yet. Your first headline will show on Home and Headlines.</EmptyState> : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {posts.slice(0, 5).map(p => (
              <DataRow key={p.id} cols="minmax(0,1fr) auto" sx={{ alignItems: 'center' }}>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ fontWeight: 800 }}>{p.title}</Box>
                  <Box sx={{ fontSize: 12, color: color.muted }}>{p.category} · {formatDate(p.date)}{p.featured ? ' · featured' : ''}</Box>
                </Box>
                <Pill size="sm" to={`/admin/updates/${p.id}`}>Edit</Pill>
              </DataRow>
            ))}
          </Box>
        )}
      </Card>

      <Box sx={{ mt: 2.5 }}><RoadmapSummary /></Box>
    </>
  );
}
