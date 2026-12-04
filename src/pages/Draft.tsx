import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import { LATEST_SEASON, leagueIdForSeason } from '../data/leagues';
import DraftList from '../features/draft/DraftList';
import { POSITIONS, POS_COLOR, type PositionFilter } from '../features/draft/positions';
import SeasonTabs from '../features/SeasonTabs';
import { useDrafts, useLeagueTeams } from '../hooks/useSleeper';
import { color, font } from '../theme/tokens';
import { Card, DataRow, DisplayTitle, EmptyState, Label, Pill, QueryBoundary, SampleNote } from '../ui';

// Rookie slot scale is a commissioner-managed rule that is still under review.
const SLOT_SCALE = [
  ['Round 1', 'about $9M'],
  ['Round 2', 'about $6.5M'],
  ['Round 3', 'about $4M'],
  ['Round 4', 'about $2.5M'],
] as const;

export default function Draft() {
  const [season, setSeason] = useState(LATEST_SEASON);
  const [position, setPosition] = useState<PositionFilter>('All');
  const leagueId = leagueIdForSeason(season);
  const teamsQuery = useLeagueTeams(leagueId);
  const draftsQuery = useDrafts(leagueId);
  const data = useMemo(() => (teamsQuery.data && draftsQuery.data ? { teams: teamsQuery.data.teams, drafts: draftsQuery.data } : undefined), [teamsQuery.data, draftsQuery.data]);
  const query = { data, isLoading: teamsQuery.isLoading || draftsQuery.isLoading, error: teamsQuery.error ?? draftsQuery.error };

  return (
    <>
      <DisplayTitle>THE DRAFT</DisplayTitle>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'center', my: 3 }}>
        <SeasonTabs value={season} onChange={setSeason} />
        <Box role="group" aria-label="Position" sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
          {(['All', ...POSITIONS] as const).map(p => (
            <Pill key={p} size="sm" active={position === p} aria-pressed={position === p} onClick={() => setPosition(p)}>
              {p !== 'All' && <Box component="span" sx={{ width: 9, height: 9, borderRadius: '50%', background: POS_COLOR[p], mr: 0.75 }} />}{p}
            </Pill>
          ))}
        </Box>
      </Box>

      <QueryBoundary query={query}>
        {({ teams, drafts }) =>
          drafts.length === 0 ? <EmptyState>No draft has been created for {season} yet.</EmptyState> : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {drafts.map(({ draft, picks }) => {
                const total = (Number(draft.settings.rounds) || 0) * (Number(draft.settings.teams ?? teams.length) || 0);
                return (
                  <Card key={draft.draft_id}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap', pb: 1.5, mb: 2, borderBottom: `2px dashed ${color.line}` }}>
                      <Box>
                        <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 28 }}>ROOKIE DRAFT</Box>
                        <Label>{draft.season} · {draft.type} draft · {draft.status.replace('_', ' ')} · {picks.length}{total ? ` of ${total}` : ''} picks made</Label>
                      </Box>
                    </Box>
                    <DraftList picks={picks} teams={teams} position={position} />
                  </Card>
                );
              })}
            </Box>
          )
        }
      </QueryBoundary>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, mt: 4 }}>
        <Card>
          <Box component="h2" sx={{ m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 26 }}>ROOKIE SLOT SCALE</Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {SLOT_SCALE.map(([round, value]) => (
              <DataRow key={round} cols="1fr auto"><span>{round}</span><Box sx={{ fontWeight: 800, color: color.gold }}>{value}</Box></DataRow>
            ))}
          </Box>
          <Label sx={{ mt: 1.75 }}>Draft rule, under review. A pick only counts against the cap once it is signed.</Label>
          <Box sx={{ mt: 1 }}><SampleNote /></Box>
        </Card>
        <Card>
          <Box component="h2" sx={{ m: '0 0 8px', fontFamily: font.display, fontWeight: 400, fontSize: 26 }}>HOW IT WORKS</Box>
          <Box sx={{ color: color.muted, lineHeight: 1.55 }}>
            Draft order sets after the playoffs. Picks come straight from Sleeper, so they update as the draft runs. Each position has its own color.
          </Box>
        </Card>
      </Box>
    </>
  );
}
