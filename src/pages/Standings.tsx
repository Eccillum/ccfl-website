import { useState } from 'react';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { LATEST_SEASON, leagueIdForSeason } from '../data/leagues';
import ConferenceTableCard from '../features/standings/ConferenceTableCard';
import SeasonTabs from '../features/SeasonTabs';
import { pct } from '../features/format';
import { useLeagueGames } from '../features/profile/useLeagueGames';
import { useCurrentLeague, useLeagueTeams } from '../hooks/useSleeper';
import { record, sortedStandings } from '../lib/league';
import { CLINCH_GLOSSARY, clinchMarkers } from '../lib/clinch';
import { playoffPicture } from '../lib/playoffs';
import ClinchMark from '../features/standings/ClinchMark';
import { color, font } from '../theme/tokens';
import { Card, DataHead, DataRow, DisplayTitle, Label, QueryBoundary, SectionTitle, TeamName } from '../ui';

const LEAGUE_COLS = '34px minmax(150px,1fr) 48px 64px 56px 84px 56px';
// On a phone the table drops Conf and the two percentage columns so everything fits without sideways scrolling.
const LEAGUE_COLS_NARROW = '18px minmax(0,1fr) 38px 46px';

export default function Standings() {
  const [season, setSeason] = useState(LATEST_SEASON);
  const { week, season: current } = useCurrentLeague();
  const query = useLeagueTeams(leagueIdForSeason(season));
  const isCurrent = season === current;
  const games = useLeagueGames();
  const allPlay = games.data?.allPlay.get(season);
  const narrow = useMediaQuery('(max-width:599.95px)');

  return (
    <>
      <DisplayTitle>THE PECKING ORDER {season}</DisplayTitle>
      <Box sx={{ textAlign: 'center', fontFamily: font.display, fontSize: 24, my: 1.5 }}>{isCurrent ? `Week ${week}` : 'Final'}</Box>
      <SeasonTabs value={season} onChange={setSeason} />

      <QueryBoundary query={query}>
        {({ teams, league }) => {
          const pic = playoffPicture(teams);
          const marks = clinchMarkers(teams, Math.max(0, (Number(league.settings.playoff_week_start) || 0) - 1));
          const table = sortedStandings(teams);
          return (
            <>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, mt: 3.5 }}>
                {pic.conferences.map(c => (
                  <ConferenceTableCard key={c.conference} name={c.conference} teams={c.ordered} playoffCount={c.playoffCount} marks={marks} />
                ))}
              </Box>

              <SectionTitle>League table</SectionTitle>
              <Card>
                <Box sx={{ overflowX: 'auto' }}>
                  <Box sx={{ minWidth: narrow ? 0 : 620 }}>
                    <DataHead cols={narrow ? LEAGUE_COLS_NARROW : LEAGUE_COLS} labels={narrow ? ['#', 'Team', 'Rec', 'All-play'] : ['#', 'Team', 'Conf', 'Rec', 'Pct', 'All-play', 'AP Pct']} />
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {table.map((t, i) => (
                        <DataRow key={t.id} cols={narrow ? LEAGUE_COLS_NARROW : LEAGUE_COLS}>
                          <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.gold }}>{i + 1}</Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}><ClinchMark mark={marks.get(t.id)} /><TeamName team={t} size={28} short={narrow} link /></Box>
                          {!narrow && <Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted }}>{t.conference === 'Other' ? '' : t.conference}</Box>}
                          <Box sx={{ fontWeight: 800 }}>{record(t)}</Box>
                          {!narrow && <Box sx={{ color: color.muted, fontSize: 12 }}>{pct(t)}</Box>}
                          <Box sx={{ fontWeight: 800, fontSize: 13 }}>{allPlay?.get(t.id) ? `${allPlay.get(t.id)!.w}-${allPlay.get(t.id)!.l}` : <Box component="span" sx={{ color: color.muted }}>…</Box>}</Box>
                          {!narrow && <Box sx={{ color: color.muted, fontSize: 12 }}>{allPlay?.get(t.id) ? pct({ wins: allPlay.get(t.id)!.w, losses: allPlay.get(t.id)!.l, ties: 0 }) : '…'}</Box>}
                        </DataRow>
                      ))}
                    </Box>
                  </Box>
                </Box>
                <Label sx={{ mt: 2 }}>
                  {isCurrent ? `Week ${week} standings` : `${season} final standings`} · all-play is each week's record against every other team · division winners plus a wild card per conference make the playoffs
                </Label>
              </Card>

              <Card tone="card2" flat sx={{ mt: 2.5 }}>
                <Label sx={{ mb: 1 }}>Standings glossary</Label>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: '6px 24px' }}>
                  {CLINCH_GLOSSARY.map(g => (
                    <Box key={g.mark} sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 14 }}>
                      <ClinchMark mark={g.mark} />
                      <Box component="span">{g.text}</Box>
                    </Box>
                  ))}
                </Box>
              </Card>

              <SectionTitle>Toilet Bowl seeds</SectionTitle>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
                {pic.conferences.map(c => (
                  <Card key={c.conference} tone="card2" flat>
                    <Label sx={{ mb: 1.25 }}>{c.conference}</Label>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {c.toilet.map((t, i) => (
                        <DataRow key={t.id} cols="24px minmax(0,1fr) 50px" tone="row">
                          <Box sx={{ fontFamily: font.display, color: color.gold }}>{i + 1}</Box>
                          <TeamName team={t} size={26} short link />
                          <Box sx={{ fontWeight: 800, fontSize: 12, color: color.muted }}>{record(t)}</Box>
                        </DataRow>
                      ))}
                    </Box>
                  </Card>
                ))}
              </Box>
            </>
          );
        }}
      </QueryBoundary>
    </>
  );
}
