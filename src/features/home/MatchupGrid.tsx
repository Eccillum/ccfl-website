import Box from '@mui/material/Box';
import { record, type Team } from '../../lib/league';
import type { SleeperMatchup } from '../../lib/sleeper/types';
import { color, font, outline } from '../../theme/tokens';
import { EmptyState, ErrorState, Loading, TeamAvatar } from '../../ui';

function Side({ team, points, leading }: { team?: Team; points: number; leading: boolean }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      {team ? <TeamAvatar team={team} size={34} /> : <TeamAvatar team={{ name: '?' }} size={34} />}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ fontFamily: font.display, fontSize: 15, textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{team?.short ?? 'TBD'}</Box>
        {team && <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>({record(team)})</Box>}
      </Box>
      <Box sx={{ fontFamily: font.display, fontSize: 18, color: leading ? color.green : color.cream }}>{points.toFixed(2)}</Box>
    </Box>
  );
}

/** Week's head-to-head cards, built from Sleeper matchup ids. */
export default function MatchupGrid({ teams, matchups, loading, error }: { teams: Team[]; matchups?: SleeperMatchup[]; loading: boolean; error: unknown }) {
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} title="Could not load match-ups" />;
  const byRoster = new Map(teams.map(t => [t.rosterId, t]));
  const groups = new Map<number, SleeperMatchup[]>();
  for (const m of matchups ?? []) {
    if (m.matchup_id == null) continue;
    groups.set(m.matchup_id, [...(groups.get(m.matchup_id) ?? []), m]);
  }
  if (groups.size === 0) return <EmptyState>No match-ups scheduled for this week.</EmptyState>;
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, gap: '14px' }}>
      {[...groups.entries()].map(([id, pair]) => {
        const [a, b] = pair;
        const lead = b ? Math.max(a.points, b.points) : -1;
        return (
          <Box key={id} sx={{ background: color.card, border: outline, borderRadius: '18px', p: 1.5 }}>
            <Side team={byRoster.get(a.roster_id)} points={a.points} leading={a.points > 0 && a.points === lead} />
            <Box sx={{ borderTop: `2px dashed ${color.line}`, my: 1 }} />
            {b ? <Side team={byRoster.get(b.roster_id)} points={b.points} leading={b.points > 0 && b.points === lead} /> : <Box sx={{ color: color.muted, fontSize: 12 }}>Bye</Box>}
          </Box>
        );
      })}
    </Box>
  );
}
