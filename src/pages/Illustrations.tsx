import Box from '@mui/material/Box';
import { useCurrentLeague, useLeagueTeams } from '../hooks/useSleeper';
import { record, sortedStandings } from '../lib/league';
import { color, font, outline } from '../theme/tokens';
import { AutoGrid, DisplayTitle, QueryBoundary, TeamAvatar } from '../ui';

export default function Illustrations() {
  const { leagueId } = useCurrentLeague();
  const query = useLeagueTeams(leagueId);
  return (
    <>
      <DisplayTitle>ILLUSTRATIONS</DisplayTitle>
      <Box sx={{ textAlign: 'center', color: color.muted, fontWeight: 600, my: 2.5 }}>One original mark per franchise, built from the team name.</Box>
      <QueryBoundary query={query}>
        {({ teams }) => (
          <AutoGrid min={200}>
            {sortedStandings(teams).map(t => (
              <Box key={t.id} sx={{ background: color.card, border: outline, borderRadius: '22px', p: 2, textAlign: 'center' }}>
                <TeamAvatar team={t} size={128} radius={24} />
                <Box sx={{ fontFamily: font.display, fontSize: 17, mt: 1.25, textTransform: 'uppercase' }}>{t.name}</Box>
                <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 700 }}>{record(t)}{t.conference !== 'Other' ? ` · ${t.conference}` : ''}</Box>
              </Box>
            ))}
          </AutoGrid>
        )}
      </QueryBoundary>
    </>
  );
}
