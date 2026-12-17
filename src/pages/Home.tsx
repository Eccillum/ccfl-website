import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import { Link } from 'react-router-dom';
import { useChampions } from '../features/champions/useChampions';
import { formatDate, type NewsItem } from '../features/content';
import { pct } from '../features/format';
import { SeedTag } from '../features/TeamRows';
import PlayoffBracket from '../features/bracket/PlayoffBracket';
import ChampionPodium from '../features/home/ChampionPodium';
import MatchupGrid from '../features/home/MatchupGrid';
import PowerLinesChart from '../features/home/PowerLinesChart';
import { useContent } from '../hooks/useContent';
import { useCurrentLeague, useLeagueTeams, useMatchups } from '../hooks/useSleeper';
import { record, sortedStandings, type Team } from '../lib/league';
import { playoffPicture } from '../lib/playoffs';
import { color, font, hardShadow, outline } from '../theme/tokens';
import { Card, DataRow, DisplayTitle, EmptyState, Icon, PillBar, Pill, QueryBoundary, Tag, TeamAvatar, TeamName, Tile, type IconName } from '../ui';

const MENU: Array<{ label: string; icon: IconName; to: string }> = [
  // Row 1: the season. Row 2: history and the league's business.
  { label: 'Standings', icon: 'list', to: '/standings' },
  { label: 'Headlines', icon: 'chat', to: '/headlines' },
  { label: 'Managers', icon: 'face', to: '/managers' },
  { label: 'Draft', icon: 'cal', to: '/draft' },
  { label: 'Records', icon: 'bars', to: '/records' },
  { label: 'Champions', icon: 'flag', to: '/champions' },
  { label: 'Trophy Room', icon: 'cup', to: '/trophy-room' },
  { label: 'Rivalries', icon: 'swords', to: '/rivalries' },
  { label: 'Medals', icon: 'star', to: '/medals' },
  { label: 'Polls', icon: 'chat', to: '/polls' },
  { label: 'Questionnaires', icon: 'doc', to: '/questionnaires' },
  { label: 'Constitution', icon: 'doc', to: '/constitution' },
];

function WeekPicker({ week, max, onChange }: { week: number; max: number; onChange: (w: number) => void }) {
  const btn = { width: 34, height: 34, borderRadius: '50%', border: outline, display: 'grid', placeItems: 'center', fontSize: 20, background: 'transparent', color: color.cream, cursor: 'pointer', '&:disabled': { opacity: 0.35 }, '&:hover:not(:disabled)': { background: color.cream, color: color.ground } };
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, my: 2 }}>
      <Box component="button" type="button" aria-label="Previous week" disabled={week <= 1} onClick={() => onChange(week - 1)} sx={btn}>&#8249;</Box>
      <Box sx={{ fontFamily: font.display, fontSize: 28, minWidth: 140, textAlign: 'center' }} aria-live="polite">{week >= max ? 'PLAYOFFS' : `WEEK ${week}`}</Box>
      <Box component="button" type="button" aria-label="Next week" disabled={week >= max} onClick={() => onChange(week + 1)} sx={btn}>&#8250;</Box>
    </Box>
  );
}

function ChampionCard() {
  const { latest, isLoading } = useChampions();
  const team = latest?.championTeam;
  return (
    <Card accent="gold" sx={{ background: `radial-gradient(120% 90% at 50% 0%, rgba(255,201,60,.22), transparent 62%), ${color.card}` }}>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', textAlign: { xs: 'center', sm: 'left' }, gap: { xs: 1.75, sm: 2.75 } }}>
        {/* The champion's logo in a gold ring, with the cup pinned to it. */}
        <Box sx={{ position: 'relative', flex: 'none' }}>
          <Box sx={{ display: 'grid', placeItems: 'center', width: 128, height: 128, borderRadius: '50%', border: `5px solid ${color.gold}`, boxShadow: `0 0 0 3px ${color.black}, 0 0 34px rgba(255,201,60,.35)`, background: color.card2 }}>
            {team ? <TeamAvatar team={team} size={106} /> : <Icon name="cup" size={72} stroke={color.gold} />}
          </Box>
          {team && (
            <Box sx={{ position: 'absolute', right: -6, bottom: -4, display: 'grid', placeItems: 'center', width: 46, height: 46, borderRadius: '50%', background: color.gold, border: `3px solid ${color.black}` }}>
              <Icon name="cup" size={28} stroke={color.ground} />
            </Box>
          )}
        </Box>
        <Box sx={{ flex: { sm: 1 }, minWidth: 0 }}>
          <Box sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: color.gold }}>{latest ? `${latest.year} champion` : 'Reigning champion'}</Box>
          <Box sx={{ mt: 0.75, fontFamily: font.display, fontSize: { xs: 34, md: 40 }, lineHeight: 1.05, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>{latest ? latest.champion : isLoading ? 'Loading…' : 'No champion yet'}</Box>
          {latest?.final && <Box sx={{ mt: 0.75, color: color.muted, fontSize: 14, fontWeight: 700 }}>Won the title game {latest.final}</Box>}
        </Box>
        <Pill to="/champions" sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}>See champions</Pill>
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
          <DataRow key={t.id} cols="22px minmax(0,1fr) 40px" sx={{ gridTemplateColumns: { sm: '30px minmax(0,1fr) 56px auto' } }}>
            <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.gold }}>{i + 1}</Box>
            <TeamName team={t} size={28} short link />
            <Box sx={{ fontWeight: 800 }} title={`Win ${pct(t)}`}>{record(t)}</Box>
            {/* Phones put the seed on its own line so the team name has room. */}
            <Box sx={{ gridColumn: { xs: '2 / -1', sm: 'auto' } }}><SeedTag info={pic.info.get(t.id)} /></Box>
          </DataRow>
        ))}
      </Box>
    </Card>
  );
}

function LatestNews() {
  const { items } = useContent<NewsItem>('news');
  const latest = items.filter(n => !n.draft).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <Card>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 30 }}>LATEST NEWS</Box>
        <Pill size="sm" to="/headlines">All news</Pill>
      </Box>
      {latest.length === 0 ? (
        <EmptyState>No news yet. The commissioners' desk is quiet.</EmptyState>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {latest.map(n => (
            <Box key={n.id} sx={{ background: color.row, borderRadius: '12px', p: 1.5 }}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 0.5 }}>
                <Tag tone="blue">{n.category}</Tag>
                <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{formatDate(n.date)}</Box>
              </Box>
              <Box component={Link} to={`/headlines/${n.id}`} sx={{ display: 'block', fontFamily: font.display, fontSize: 20, color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>{n.title}</Box>
            </Box>
          ))}
        </Box>
      )}
    </Card>
  );
}

/** "just now", "3 min ago": re-renders every 30 seconds so the label stays honest. */
function useMinutesAgo(at: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(t); }, []);
  const m = Math.max(0, Math.floor((now - at) / 60_000));
  return m < 1 ? 'JUST NOW' : `${m} MIN AGO`;
}

export default function Home() {
  const { leagueId, season, week: nflWeek, doneThrough } = useCurrentLeague();
  const [picked, setPicked] = useState<number>();
  const teamsQuery = useLeagueTeams(leagueId);
  // The playoffs are one stop on the week picker: weeks 14-17 live inside the bracket.
  const start = Number(teamsQuery.data?.league.settings.playoff_week_start) || 14;
  const week = Math.min(picked ?? Math.max(nflWeek, 1), start);
  const isCurrent = week === Math.max(nflWeek, 1) && nflWeek <= start;
  const matchups = useMatchups(leagueId, week, isCurrent);
  // Once the title is decided the weekly view gives way to the champion podium, until the next season's matchups are set.
  const champs = useChampions();
  const final = teamsQuery.data?.league.status === 'complete' && champs.latest?.year === season && champs.latest.championTeam ? champs.latest : undefined;
  const ago = useMinutesAgo(matchups.dataUpdatedAt);

  return (
    <>
      {!final && <Box sx={{ mb: 2.5 }}><ChampionCard /></Box>}
      {!final && <DisplayTitle>{season} FANTASY SEASON</DisplayTitle>}
      {!final && <WeekPicker week={week} max={start} onChange={setPicked} />}

      <QueryBoundary query={teamsQuery}>
        {({ teams }) => {
          // Conference brackets come from divisions + standings (Sleeper's own bracket is not conference-based).
          const pic = playoffPicture(teams);
          const playoffGroups = pic.conferences.map(c => ({ conference: c.conference, seeds: c.ordered.slice(0, c.playoffCount) }));
          const toiletGroups = pic.conferences.map(c => ({ conference: c.conference, seeds: c.toilet.slice(0, 3) }));
          const showBracket = week >= start && pic.conferences.length === 2 && playoffGroups.every(g => g.seeds.length === 3);
          return (
          <>
            {final ? (
              <ChampionPodium entry={final} />
            ) : showBracket ? (
              <>
                <Box sx={{ textAlign: 'center', mb: 3, mt: -1 }}>
                  <Box component="span" sx={{ display: 'inline-block', background: color.green, color: color.ground, borderRadius: 999, px: 1.25, py: '3px', fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Playoffs begin</Box>
                </Box>
                <PillBar title="PLAYOFF BRACKET" variant="stamp" accent="gold" left={<Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, background: color.ground, borderRadius: 999, px: 1.75, py: 0.75 }}><Box sx={{ width: 8, height: 8, borderRadius: '50%', background: color.green }} />SLEEPER</Box>} right={`WEEKS ${start} – ${start + 3}`} />
                <PlayoffBracket groups={playoffGroups} leagueId={leagueId} playoffStart={start} nflWeek={doneThrough} kind="playoff" />
                <PillBar title="TOILET BOWL" variant="sticker" accent="gold" right="LOWEST SIX TEAMS" />
                <PlayoffBracket groups={toiletGroups} leagueId={leagueId} playoffStart={start} nflWeek={doneThrough} kind="toilet" />
              </>
            ) : (
              <>
                <PillBar title="MATCH-UPS" variant="ticket" accent="red" left={<Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, background: color.ground, borderRadius: 999, px: 1.75, py: 0.75 }}><Box sx={{ width: 8, height: 8, borderRadius: '50%', background: isCurrent ? color.green : color.muted }} />{isCurrent ? 'LIVE' : week < nflWeek ? 'FINAL' : 'UPCOMING'}</Box>} right={isCurrent && matchups.dataUpdatedAt ? `UPD ${ago}` : `WEEK ${week}`} />
                <MatchupGrid teams={teams} matchups={matchups.data} loading={matchups.isLoading} error={matchups.error} />
              </>
            )}
            <Box sx={{ mt: 2.75 }}><PillBar title="MENU" variant="marquee" /></Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(6, 1fr)' }, gridAutoRows: '1fr', gap: '14px', '& > a': { minWidth: 0, minHeight: 124 } }}>
              {/* Keep the tile count a multiple of 6 so every row is full at 2 or 6 across. */}
              {MENU.map(m => <Tile key={m.to} {...m} />)}
            </Box>

            <Box sx={{ mt: 2.75 }}><PillBar title="POWER RANKINGS" variant="script" accent="blue" /></Box>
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
          );
        }}
      </QueryBoundary>
    </>
  );
}
