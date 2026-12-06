import Box from '@mui/material/Box';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { ROADMAP, ROADMAP_UPDATED, type RoadmapStatus } from '../../features/admin/roadmap';
import { formatDate, type NewsItem } from '../../features/content';
import { usePolls } from '../../features/polls/usePolls';
import { isPollClosed } from '../../features/polls/store';
import { useContent } from '../../hooks/useContent';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { isFirebaseConfigured } from '../../lib/firebase';
import { listApprovedUsers, listSignupRequests } from '../../lib/store/collections';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, DataRow, EmptyState, Label, Pill, SectionTitle, Tag, Tile } from '../../ui';

const H2 = { m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 } as const;
const STATUS: Record<RoadmapStatus, { label: string; tone: 'green' | 'gold' | 'blue' | 'cream' }> = {
  done: { label: 'Done', tone: 'green' },
  next: { label: 'Next', tone: 'gold' },
  no: { label: 'Decided', tone: 'blue' },
  later: { label: 'Later', tone: 'cream' },
};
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
  const openPolls = (polls.data ?? []).filter(p => !isPollClosed(p)).length;
  const drafts = news.items.filter(n => n.draft).length;

  const pending = (requests.data ?? []).filter(r => r.status === 'pending').length;
  const posts = [...news.items].sort((a, b) => b.date.localeCompare(a.date));
  const lastPost = posts[0];
  const daysSince = lastPost ? Math.floor((Date.now() - new Date(lastPost.date).getTime()) / 86_400_000) : undefined;
  const stale = daysSince === undefined || daysSince > 7;
  const synced = teams.dataUpdatedAt ? new Date(teams.dataUpdatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '—';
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
        <Tile to="/admin/polls" label="Polls" icon="bars" isNew />
        <Tile to="/admin/questionnaires" label="Questionnaires" icon="doc" isNew />
        <Tile to="/admin/reads" label="Reads" icon="list" />
        <Tile to="/admin/engagement" label="Engagement" icon="bars" />
        <Tile to="/admin/banners" label="Banners" icon="cal" />
        <Tile to="/admin/users" label="Users" icon="users" />
        <Tile to="/admin/league" label="League" icon="gear" />
        <Tile to="/admin/labs" label="Labs" icon="bolt" />
        <Tile to="/admin/testers" label="Testers" icon="users" />
        <Tile to="/rivalry" label="Rivalry Cards" icon="swords" />
        {hasFlag('cap') && <Tile to="/cap" label="Cap & Contracts" icon="coin" isNew />}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, mt: 3.5, alignItems: 'start' }}>
        <Card>
          <Box component="h2" sx={H2}>NEEDS ATTENTION</Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <Item ok={pending === 0} text={pending ? `${pending} sign-up request${pending > 1 ? 's' : ''} waiting` : 'No sign-up requests waiting'} to="/admin/users" action={pending ? 'Review' : 'Open'} />
            <Item ok={!stale} text={daysSince === undefined ? 'No headlines published yet' : stale ? `Last headline was ${daysSince} days ago` : 'A headline went out this week'} to="/admin/updates" action="Write" />
            <Item ok text={openPolls ? `${openPolls} poll${openPolls > 1 ? 's' : ''} open for voting` : 'No polls open'} to="/admin/polls" action={openPolls ? 'View' : 'New'} />
            {drafts > 0 && <Item text={`${drafts} draft headline${drafts > 1 ? 's' : ''} not published`} to="/admin/updates" action="Open" />}
            {hasFlag('cap') && <Item ok text="Trades and contracts" to="/cap" />}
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
                <Pill size="sm" to="/admin/updates">Edit</Pill>
              </DataRow>
            ))}
          </Box>
        )}
      </Card>

      <Card sx={{ mt: 2.5 }}>
        <Box component="h2" sx={{ ...H2, mb: 0.5 }}>ROADMAP</Box>
        <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 700, mb: 2 }}>Updated {ROADMAP_UPDATED}</Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 3 }}>
          {ROADMAP.map(g => (
            <Box key={g.name}>
              <Label>{g.name}</Label>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px', mt: 0.75 }}>
                {g.items.map(i => (
                  <DataRow key={i.title} cols="minmax(0,1fr) auto" sx={{ alignItems: 'start' }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Box sx={{ fontWeight: 800 }}>{i.title}</Box>
                      {i.note && <Box sx={{ fontSize: 12, color: color.muted, lineHeight: 1.5 }}>{i.note}</Box>}
                    </Box>
                    <Tag tone={STATUS[i.status].tone}>{STATUS[i.status].label}</Tag>
                  </DataRow>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </Card>
    </>
  );
}
