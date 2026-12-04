import { useState } from 'react';
import Box from '@mui/material/Box';
import { useChampions } from '../features/champions/useChampions';
import { formatDate, NEWS_SEED, type NewsItem } from '../features/content';
import { pct } from '../features/format';
import { SeedTag } from '../features/TeamRows';
import MatchupGrid from '../features/home/MatchupGrid';
import PowerLinesChart from '../features/home/PowerLinesChart';
import { useContent } from '../hooks/useContent';
import { useCurrentLeague, useLeagueTeams, useMatchups } from '../hooks/useSleeper';
import { record, sortedStandings, type Team } from '../lib/league';
import { playoffPicture } from '../lib/playoffs';
import { color, font, hardShadow, outline } from '../theme/tokens';
import { Card, DataRow, DisplayTitle, EmptyState, Icon, PillBar, Pill, QueryBoundary, SampleNote, Tag, TeamName, Tile, type IconName } from '../ui';

const MENU: Array<{ label: string; icon: IconName; to: string }> = [
  { label: 'Profiles', icon: 'face', to: '/profiles' },
  { label: 'Standings', icon: 'list', to: '/standings' },
  { label: 'Champions', icon: 'flag', to: '/champions' },
  { label: 'Updates', icon: 'chat', to: '/updates' },
  { label: 'Draft', icon: 'cal', to: '/draft' },
  { label: 'Records', icon: 'bars', to: '/records' },
  { label: 'Rivalry Week', icon: 'bolt', to: '/rivalry' },
  { label: 'Medals', icon: 'star', to: '/medals' },
  { label: 'Constitution', icon: 'doc', to: '/constitution' },
  { label: 'Trophy Room', icon: 'cup', to: '/trophy-room' },
];

function WeekPicker({ week, onChange }: { week: number; onChange: (w: number) => void }) {
  const btn = { width: 34, height: 34, borderRadius: '50%', border: outline, display: 'grid', placeItems: 'center', fontSize: 20, background: 'transparent', color: color.cream, cursor: 'pointer', '&:disabled': { opacity: 0.35 }, '&:hover:not(:disabled)': { background: color.cream, color: color.ground } };
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, my: 2 }}>
      <Box component="button" type="button" aria-label="Previous week" disabled={week <= 1} onClick={() => onChange(week - 1)} sx={btn}>&#8249;</Box>
      <Box sx={{ fontFamily: font.display, fontSize: 28, minWidth: 110, textAlign: 'center' }} aria-live="polite">WEEK {week}</Box>
      <Box component="button" type="button" aria-label="Next week" disabled={week >= 18} onClick={() => onChange(week + 1)} sx={btn}>&#8250;</Box>
    </Box>
  );
}

function ChampionCard() {
  const { latest, isLoading } = useChampions();
  return (
    <Card>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, md: 2.75 }, flexWrap: 'wrap' }}>
        <Icon name="cup" size={84} stroke={color.gold} />
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Box sx={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.14em', color: color.muted, textTransform: 'uppercase' }}>{latest ? `${latest.year} season` : 'Reigning champion'}</Box>
          <Box sx={{ fontFamily: font.display, fontSize: { xs: 26, md: 34 }, textTransform: 'uppercase' }}>{latest ? `${latest.champion} · champion` : isLoading ? 'Loading…' : 'No champion yet'}</Box>
          {latest?.final && <Box sx={{ color: color.muted }}>Title game: {latest.final}</Box>}
        </Box>
        <Pill to="/champions">See champions</Pill>
      </Box>
    </Card>
  );
}

function StandingsPreview({ teams }: { teams: Team[] }) {
  const { season } = useCurrentLeague();
  const pic = playoffPicture(teams);
  return (
    <Card>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 30 }}><Box component="span" sx={{ color: color.gold }}>{season}</Box> STANDINGS</Box>
        <Pill size="sm" to="/standings">Full table</Pill>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {sortedStandings(teams).slice(0, 8).map((t, i) => (
          <DataRow key={t.id} cols="30px minmax(0,1fr) 56px auto">
            <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.gold }}>{i + 1}</Box>
            <TeamName team={t} size={28} short link />
            <Box sx={{ fontWeight: 800 }} title={`Win ${pct(t)}`}>{record(t)}</Box>
            <SeedTag info={pic.info.get(t.id)} />
          </DataRow>
        ))}
      </Box>
    </Card>
  );
}

function LatestNews() {
  const { items, isSample } = useContent<NewsItem>('news', NEWS_SEED);
  const latest = [...items].filter(n => !n.featured || !isSample).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <Card>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 30 }}>LATEST NEWS</Box>
        <Pill size="sm" to="/updates">All news</Pill>
      </Box>
      {isSample && <Box sx={{ mb: 1.5 }}><SampleNote /></Box>}
      {latest.length === 0 ? (
        <EmptyState>No news yet. The commissioners' desk is quiet.</EmptyState>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {latest.map(n => (
            <Box key={n.id} sx={{ background: color.row, borderRadius: '14px', p: 1.5 }}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 0.5 }}>
                <Tag tone="blue">{n.category}</Tag>
                <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{formatDate(n.date)}</Box>
              </Box>
              <Box sx={{ fontFamily: font.display, fontSize: 20 }}>{n.title}</Box>
            </Box>
          ))}
        </Box>
      )}
    </Card>
  );
}

export default function Home() {
  const { leagueId, season, week: nflWeek } = useCurrentLeague();
  const [picked, setPicked] = useState<number>();
  const week = picked ?? Math.min(Math.max(nflWeek, 1), 18);
  const teamsQuery = useLeagueTeams(leagueId);
  const matchups = useMatchups(leagueId, week);

  return (
    <>
      <DisplayTitle>{season} FANTASY SEASON</DisplayTitle>
      <WeekPicker week={week} onChange={setPicked} />

      <PillBar title="MATCH-UPS" left={<Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, background: color.ground, borderRadius: 999, px: 1.75, py: 0.75 }}><Box sx={{ width: 8, height: 8, borderRadius: '50%', background: color.green }} />SLEEPER</Box>} right={`WEEK ${week}`} />
      <QueryBoundary query={teamsQuery}>
        {({ teams }) => (
          <>
            <MatchupGrid teams={teams} matchups={matchups.data} loading={matchups.isLoading} error={matchups.error} />
            <Box sx={{ mt: 2.5 }}><ChampionCard /></Box>

            <Box sx={{ mt: 2.75 }}><PillBar title="MENU" /></Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' }, gap: '14px' }}>
              {MENU.map(m => <Tile key={m.to} {...m} />)}
            </Box>

            <Box sx={{ mt: 2.75 }}><PillBar title="POWER LINES" /></Box>
            <PowerLinesChart teams={teams} leagueId={leagueId} throughWeek={nflWeek} />

            <Box sx={{ mt: 2.75, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, alignItems: 'start' }}>
              <StandingsPreview teams={teams} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <LatestNews />
                <Box sx={{ background: color.red, border: outline, borderRadius: '24px', p: 2.75, color: color.ground, boxShadow: hardShadow, display: 'flex', flexDirection: 'column', gap: 1.25, alignItems: 'flex-start' }}>
                  <Box sx={{ fontFamily: font.display, fontSize: 26 }}>THE CONSTITUTION</Box>
                  <Box sx={{ fontWeight: 600 }}>Dynasty rules, playoffs, trades and the cap, in one place.</Box>
                  <Pill to="/constitution" variant="primary">Read it</Pill>
                </Box>
              </Box>
            </Box>
          </>
        )}
      </QueryBoundary>
    </>
  );
}
