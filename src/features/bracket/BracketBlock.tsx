import Box from '@mui/material/Box';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { playoffPicture } from '../../lib/playoffs';
import { color } from '../../theme/tokens';
import PlayoffBracket from './PlayoffBracket';

/** The playoff or Toilet Bowl bracket for use inside an article, frozen as of a given week so it shows that week's results and not later ones. */
export default function BracketBlock({ kind, asOfWeek }: { kind: 'playoff' | 'toilet'; asOfWeek?: number }) {
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId);
  if (!teams.data) return <Box sx={{ color: color.muted, fontWeight: 700, py: 2 }}>Loading the bracket…</Box>;
  const start = Number(teams.data.league.settings.playoff_week_start) || 14;
  const pic = playoffPicture(teams.data.teams);
  const groups = pic.conferences.map(c => ({ conference: c.conference, seeds: kind === 'toilet' ? c.toilet.slice(0, 3) : c.ordered.slice(0, c.playoffCount) }));
  if (pic.conferences.length !== 2 || groups.some(g => g.seeds.length !== 3)) return null;
  return <PlayoffBracket groups={groups} leagueId={leagueId} playoffStart={start} nflWeek={(asOfWeek ?? 99) + 1} asOfWeek={asOfWeek} fit kind={kind} />;
}
