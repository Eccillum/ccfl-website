import Box from '@mui/material/Box';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { Card, EmptyState } from '../../ui';
import DraftList from './DraftList';
import type { SeasonDraft } from './useAllDrafts';

/** One season's draft results, in the same pick-by-pick list used for each team's "every pick" page. */
export default function DraftYear({ season, drafts, teams }: { season: string; drafts: SeasonDraft[]; teams: Team[] }) {
  const real = drafts.filter(d => d.picks.length > 0);
  if (real.length === 0) return <EmptyState>No draft has been created for {season} yet.</EmptyState>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {real.map(({ draft, picks }) => (
        <Box key={draft.draft_id}>
          <Box component="h2" sx={{ m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: { xs: 30, md: 40 }, textAlign: 'center' }}>
            {season} DRAFT RESULTS
            {real.length > 1 && <Box component="span" sx={{ display: 'block', fontSize: 12, color: color.muted, fontFamily: font.body, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{draft.type} draft</Box>}
          </Box>
          <Card>
            <DraftList picks={picks} teams={teams} position="All" />
          </Card>
        </Box>
      ))}
    </Box>
  );
}
