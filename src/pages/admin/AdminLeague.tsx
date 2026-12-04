import Box from '@mui/material/Box';
import { useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import { LEAGUE_IDS } from '../../data/leagues';
import { payoutsFor } from '../../data/payouts';
import { useCurrentLeague, useLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { record, sortedStandings } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, DataHead, DataRow, Label, Mono, Pill, QueryBoundary, TeamName } from '../../ui';

const COLS = 'minmax(150px,1fr) 150px 70px 60px 60px';
const H2 = { m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 } as const;
const usd = (n: number) => `$${n.toLocaleString()}`;

export default function AdminLeague() {
  const { leagueId, season } = useCurrentLeague();
  const league = useLeague(leagueId);
  const teams = useLeagueTeams(leagueId);
  const qc = useQueryClient();
  const pay = payoutsFor(season);
  return (
    <>
      <AdminPageHeader
        title="LEAGUE"
        sub="The Sleeper league the site reads, the teams in it, and this season's money. Season ids live in src/data/leagues.ts and payouts in src/data/payouts.ts."
        actions={<Pill onClick={() => void qc.invalidateQueries({ queryKey: ['sleeper'] })}>Re-sync from Sleeper</Pill>}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5, alignItems: 'start' }}>
        <Card>
          <Box component="h2" sx={H2}>CONNECTED</Box>
          <QueryBoundary query={league}>
            {l => (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <DataRow cols="90px 1fr"><Label>League</Label><b>{l.name}</b></DataRow>
                <DataRow cols="90px 1fr"><Label>Sleeper id</Label><Mono>{leagueId}</Mono></DataRow>
                <DataRow cols="90px 1fr"><Label>Season</Label><b>{season}</b></DataRow>
                <DataRow cols="90px 1fr"><Label>Status</Label><b>{l.status.replace('_', ' ')}</b></DataRow>
                <DataRow cols="90px 1fr"><Label>Playoffs</Label><b>Week {String(l.settings.playoff_week_start ?? '?')}, {String(l.settings.playoff_teams ?? '?')} teams</b></DataRow>
              </Box>
            )}
          </QueryBoundary>
        </Card>
        <Card>
          <Box component="h2" sx={H2}>{season} MONEY</Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {([['Champion', pay.first], ['2nd place', pay.second], ['3rd place', pay.third], ['Weekly high', pay.weeklyHigh], ['Dues', pay.dues]] as const).map(([k, v]) => (
              <DataRow key={k} cols="1fr auto"><span>{k}</span><b style={{ color: color.gold }}>{usd(v)}</b></DataRow>
            ))}
          </Box>
        </Card>
        <Card>
          <Box component="h2" sx={H2}>SEASONS</Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {Object.entries(LEAGUE_IDS).reverse().map(([s, id]) => (
              <DataRow key={s} cols="50px 1fr"><Box sx={{ fontFamily: font.display, color: color.gold }}>{s}</Box><Mono>{id}</Mono></DataRow>
            ))}
          </Box>
        </Card>
      </Box>

      <Card sx={{ mt: 2.5 }}>
        <Box component="h2" sx={H2}>TEAMS</Box>
        <QueryBoundary query={teams}>
          {({ teams: list }) => (
            <Box sx={{ overflowX: 'auto' }}>
              <Box sx={{ minWidth: 560 }}>
                <DataHead cols={COLS} labels={['Team', 'Owner', 'Rec', 'Conf', 'Page']} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {sortedStandings(list).map(t => (
                    <DataRow key={t.id} cols={COLS}>
                      <TeamName team={t} size={28} />
                      <Box sx={{ color: t.user ? color.cream : color.muted }}>{t.user?.display_name ?? 'Unassigned'}</Box>
                      <b>{record(t)}</b>
                      <span>{t.conference === 'Other' ? '—' : t.conference}</span>
                      <Box component={RouterLink} to={`/profiles/${t.id}`} sx={{ color: color.gold, fontWeight: 800, fontSize: 12 }}>Open</Box>
                    </DataRow>
                  ))}
                </Box>
              </Box>
            </Box>
          )}
        </QueryBoundary>
      </Card>
    </>
  );
}
