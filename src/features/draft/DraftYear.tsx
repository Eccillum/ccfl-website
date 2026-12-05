import Box from '@mui/material/Box';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { Card, EmptyState, Label, TeamName } from '../../ui';
import type { SeasonDraft } from './useAllDrafts';
import { Headshot, PosTag } from './parts';
import { pickLabel } from './pickLabel';
import { playerName } from './positions';

/** One season's draft: the first round as player cards, then each later round as a compact list. */
export default function DraftYear({ season, drafts, teams }: { season: string; drafts: SeasonDraft[]; teams: Team[] }) {
  const byRoster = new Map(teams.map(t => [t.rosterId, t]));
  const real = drafts.filter(d => d.picks.length > 0);
  if (real.length === 0) return <EmptyState>No draft has been created for {season} yet.</EmptyState>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {real.map(({ draft, picks }) => {
        const sorted = [...picks].sort((a, b) => a.pick_no - b.pick_no);
        const perRound = Number(draft.settings.teams) || teams.length || 12;
        const rounds = [...new Set(sorted.map(p => p.round))];
        const first = sorted.filter(p => p.round === 1);
        return (
          <Box key={draft.draft_id}>
            <Box component="h2" sx={{ m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: { xs: 30, md: 40 }, textAlign: 'center' }}>
              {season} DRAFT RESULTS
              {real.length > 1 && <Box component="span" sx={{ display: 'block', fontSize: 12, color: color.muted, fontFamily: font.body, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{draft.type} draft</Box>}
            </Box>
            <Card sx={{ mb: 2.5 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' }, gap: 1.5 }}>
                {first.map(p => {
                  const { first: f, last } = playerName(p.metadata);
                  const t = byRoster.get(p.roster_id);
                  return (
                    <Box key={p.pick_no} sx={{ background: color.card2, borderRadius: '16px', p: 1.25, textAlign: 'center', minWidth: 0 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                        <Box sx={{ fontFamily: font.display, fontSize: 15 }}>{pickLabel(p, perRound)}</Box>
                        <PosTag pos={p.metadata.position} />
                      </Box>
                      <Headshot id={p.player_id} size={86} />
                      <Box sx={{ mt: 0.75, fontSize: 10, color: color.muted, fontWeight: 700, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f}</Box>
                      <Box sx={{ fontFamily: font.display, fontSize: 15, textTransform: 'uppercase', lineHeight: 1.1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{last || f || 'Unknown'}</Box>
                      <Box sx={{ mt: 0.75, pt: 0.75, borderTop: `2px solid ${color.line}` }}>
                        <Label>Manager</Label>
                        <Box sx={{ fontFamily: font.display, fontSize: 14, textTransform: 'uppercase' }}>{t?.short ?? '—'}</Box>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Card>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
              {rounds.filter(r => r > 1).map(r => (
                <Card key={r}>
                  <Box sx={{ fontFamily: font.display, fontSize: 20, mb: 1 }}>ROUND {r}</Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {sorted.filter(p => p.round === r).map(p => {
                      const { first: f, last } = playerName(p.metadata);
                      const t = byRoster.get(p.roster_id);
                      return (
                        <Box key={p.pick_no} sx={{ display: 'grid', gridTemplateColumns: '24px 132px minmax(0,1fr) 38px 34px', alignItems: 'center', gap: 1, py: '5px', borderBottom: `1px solid ${color.line}`, fontSize: 13 }}>
                          <Box sx={{ color: color.muted, fontWeight: 800, fontSize: 11 }}>{p.pick_no - (r - 1) * perRound}</Box>
                          <Box sx={{ minWidth: 0 }}>{t ? <TeamName team={t} size={20} short /> : '—'}</Box>
                          <Box sx={{ fontWeight: 700, textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{`${f} ${last}`.trim() || 'Unknown'}</Box>
                          <PosTag pos={p.metadata.position} />
                          <Box sx={{ color: color.muted, fontWeight: 800, fontSize: 11 }}>{p.metadata.team ?? '—'}</Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Card>
              ))}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
