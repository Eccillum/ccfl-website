import { useState } from 'react';
import Box from '@mui/material/Box';
import { LATEST_SEASON, leagueIdForSeason } from '../data/leagues';
import ConferenceTableCard from '../features/standings/ConferenceTableCard';
import SeasonTabs from '../features/SeasonTabs';
import { pct } from '../features/format';
import { SeedTag } from '../features/TeamRows';
import { useCurrentLeague, useLeagueTeams } from '../hooks/useSleeper';
import { record, sortedStandings } from '../lib/league';
import { playoffPicture } from '../lib/playoffs';
import { color, font } from '../theme/tokens';
import { Card, DataHead, DataRow, DisplayTitle, Label, QueryBoundary, SectionTitle, TeamName } from '../ui';

const LEAGUE_COLS = '34px minmax(150px,1fr) 64px 56px 48px 150px';

export default function Standings() {
  const [season, setSeason] = useState(LATEST_SEASON);
  const { week, season: current } = useCurrentLeague();
  const query = useLeagueTeams(leagueIdForSeason(season));
  const isCurrent = season === current;

  return (
    <>
      <DisplayTitle>THE PECKING ORDER {season}</DisplayTitle>
      <Box sx={{ textAlign: 'center', fontFamily: font.display, fontSize: 24, my: 1.5 }}>{isCurrent ? `Week ${week}` : 'Final'}</Box>
      <SeasonTabs value={season} onChange={setSeason} />

      <QueryBoundary query={query}>
        {({ teams }) => {
          const pic = playoffPicture(teams);
          const table = sortedStandings(teams);
          return (
            <>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, mt: 3.5 }}>
                {pic.conferences.map(c => (
                  <ConferenceTableCard key={c.conference} name={c.conference} teams={c.ordered} playoffCount={c.playoffCount} />
                ))}
              </Box>

              <SectionTitle>League table</SectionTitle>
              <Card>
                <Box sx={{ overflowX: 'auto' }}>
                  <Box sx={{ minWidth: 560 }}>
                    <DataHead cols={LEAGUE_COLS} labels={['#', 'Team', 'Rec', 'Pct', 'Conf', 'Status']} />
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {table.map((t, i) => (
                        <DataRow key={t.id} cols={LEAGUE_COLS}>
                          <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.gold }}>{i + 1}</Box>
                          <TeamName team={t} size={28} link />
                          <Box sx={{ fontWeight: 800 }}>{record(t)}</Box>
                          <Box sx={{ color: color.muted, fontSize: 12 }}>{pct(t)}</Box>
                          <Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted }}>{t.conference === 'Other' ? '' : t.conference}</Box>
                          <SeedTag info={pic.info.get(t.id)} />
                        </DataRow>
                      ))}
                    </Box>
                  </Box>
                </Box>
                <Label sx={{ mt: 2 }}>
                  {isCurrent ? `Week ${week} standings` : `${season} final standings`} · division winners plus a wild card per conference make the playoffs · the rest play the Toilet Bowl
                </Label>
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
