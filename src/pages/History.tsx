import Box from '@mui/material/Box';
import { LATEST_SEASON, SEASONS } from '../data/leagues';
import { useChampions } from '../features/champions/useChampions';
import { useCurrentLeague, useLeagueTeams } from '../hooks/useSleeper';
import { record, sortedStandings } from '../lib/league';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle } from '../ui';

const LABELS = ['FOUNDED', 'SEASON TWO', 'SEASON THREE', 'SEASON FOUR', 'SEASON FIVE', 'SEASON SIX'];

export default function History() {
  const { leagueId, week } = useCurrentLeague();
  const { data } = useLeagueTeams(leagueId);
  const { items: champs } = useChampions();
  const leader = data ? sortedStandings(data.teams)[0] : undefined;

  return (
    <>
      <DisplayTitle>LEAGUE HISTORY</DisplayTitle>
      <Box component="ol" sx={{ listStyle: 'none', m: '36px 0 0', p: 0, position: 'relative', display: 'flex', flexDirection: 'column', gap: 2.5, '&::before': { content: '""', position: 'absolute', left: 31, top: 0, bottom: 0, borderLeft: `3px dashed ${color.line}` } }}>
        {SEASONS.map((year, i) => {
          const champ = champs.find(c => c.year === year);
          const current = year === LATEST_SEASON;
          return (
            <Box component="li" key={year} sx={{ display: 'flex', gap: 2.5, alignItems: 'flex-start', position: 'relative' }}>
              <Box sx={{ flex: 'none', width: 64, height: 64, borderRadius: '50%', background: current ? color.gold : color.card, color: current ? color.ground : color.cream, border: `2.5px solid ${color.cream}`, display: 'grid', placeItems: 'center', fontFamily: font.display, fontSize: 18 }}>{year}</Box>
              <Card sx={{ flex: 1 }}>
                <Box sx={{ fontFamily: font.display, fontSize: 26 }}>{LABELS[i] ?? `SEASON ${i + 1}`}</Box>
                <Box sx={{ color: color.muted, mt: 0.5, lineHeight: 1.5 }}>
                  {i === 0 && 'Twelve friends, one Sleeper league, and the first draft.'}
                  {i > 0 && !current && (champ ? `Champion: ${champ.champion}.` : 'Season complete. The champion shows up once the title game is played.')}
                  {current && (leader ? `Week ${week} now. ${leader.short} leads at ${record(leader)}.` : 'Season in progress.')}
                </Box>
              </Card>
            </Box>
          );
        })}
      </Box>
    </>
  );
}
