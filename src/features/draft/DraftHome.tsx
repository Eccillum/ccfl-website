import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { Card, EmptyState, Label, Loading, Pill, TeamAvatar, TeamName } from '../../ui';
import { Headshot, PosTag } from './parts';
import { pickLabel } from './pickLabel';
import { POSITIONS, playerName, type PositionFilter } from './positions';
import { ratePicks, type RatedPick } from './rating';
import type { SeasonDraft } from './useAllDrafts';
import { usePlayerPoints } from './usePlayerPoints';

type SeasonData = { season: string; drafts: SeasonDraft[]; teams: Team[] };

const H2 = { m: '0 0 12px', pb: 1, fontFamily: font.display, fontWeight: 400, fontSize: 26, borderBottom: `3px solid ${color.line}` } as const;

const CAP = { color: color.muted, fontSize: 12, fontWeight: 600, mt: -0.5, mb: 1.5 } as const;

function PickList({ rows, tone, byKey }: { rows: RatedPick[]; tone: string; byKey: (r: RatedPick) => { team?: Team; label: string } }) {
  if (rows.length === 0) return <Box sx={{ color: color.muted, fontSize: 13 }}>Not enough games played to grade picks yet.</Box>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {rows.map((r, i) => {
        const { first, last } = playerName(r.pick.metadata);
        const { team, label } = byKey(r);
        return (
          <Box key={`${r.season}${r.pick.pick_no}`} sx={{ display: 'grid', gridTemplateColumns: '18px 42px minmax(0,1fr) auto', alignItems: 'center', gap: 1, py: 1, borderBottom: `1px solid ${color.line}` }}>
            <Box sx={{ color: color.muted, fontSize: 11, fontWeight: 800 }}>{i + 1}</Box>
            <PosTag pos={r.pick.metadata.position} />
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {`${first} ${last}`.trim() || 'Unknown'} <Box component="span" sx={{ color: color.muted, fontWeight: 600 }}>({r.pick.metadata.team ?? 'FA'})</Box>
              </Box>
              <Box sx={{ fontSize: 10, color: color.muted, fontWeight: 700, textTransform: 'uppercase' }}>{team?.short ?? '—'} · {r.season} · Pick {label}</Box>
            </Box>
            <Box sx={{ fontFamily: font.display, fontSize: 20, color: tone }}>{r.rating.toFixed(1)}<Box component="span" sx={{ fontSize: 10, color: color.muted }}>/10</Box></Box>
          </Box>
        );
      })}
    </Box>
  );
}

function DraftGradeList({ rows, tone }: { rows: Array<{ team: Team; season: string; grade: number }>; tone: string }) {
  if (rows.length === 0) return <Box sx={{ color: color.muted, fontSize: 13 }}>Not enough games played yet.</Box>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {rows.map((r, i) => (
        <Box key={`${r.team.id}${r.season}`} sx={{ display: 'grid', gridTemplateColumns: '18px minmax(0,1fr) auto auto', alignItems: 'center', gap: 1.5, py: 1, borderBottom: `1px solid ${color.line}` }}>
          <Box sx={{ color: color.muted, fontSize: 11, fontWeight: 800 }}>{i + 1}</Box>
          <Box sx={{ minWidth: 0 }}><TeamName team={r.team} size={26} short /></Box>
          <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 700 }}>{r.season}</Box>
          <Box sx={{ fontFamily: font.display, fontSize: 20, color: tone }}>{r.grade.toFixed(1)}<Box component="span" sx={{ fontSize: 10, color: color.muted }}>/10</Box></Box>
        </Box>
      ))}
    </Box>
  );
}

function CountList({ rows, tone }: { rows: Array<{ team: Team; count: number }>; tone: string }) {
  if (rows.length === 0) return <Box sx={{ color: color.muted, fontSize: 13 }}>Not enough games played yet.</Box>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {rows.map((r, i) => (
        <Box key={r.team.id} sx={{ display: 'grid', gridTemplateColumns: '18px minmax(0,1fr) auto', alignItems: 'center', gap: 1, py: 1, borderBottom: `1px solid ${color.line}` }}>
          <Box sx={{ color: color.muted, fontSize: 11, fontWeight: 800 }}>{i + 1}</Box>
          <Box sx={{ minWidth: 0 }}><TeamName team={r.team} size={26} short /></Box>
          <Box sx={{ fontFamily: font.display, fontSize: 20, color: tone }}>{r.count}</Box>
        </Box>
      ))}
    </Box>
  );
}

/** Draft Home: results by team, first-overall history, and the best and worst picks. */
export default function DraftHome({ data, onTeam }: { data: SeasonData[]; onTeam: (teamId: string) => void }) {
  const [position, setPosition] = useState<PositionFilter>('All');
  const { points, isLoading } = usePlayerPoints(true);

  const franchises = useMemo(() => {
    const m = new Map<string, Team>();
    for (const s of data) for (const t of s.teams) if (t.franchise) m.set(t.id, t);
    return [...m.values()].sort((a, b) => a.short.localeCompare(b.short));
  }, [data]);

  const firsts = useMemo(() => data.flatMap(s => {
    const d = s.drafts.find(x => x.picks.length > 0);
    const p = d?.picks.find(x => x.pick_no === 1);
    return p ? [{ season: s.season, pick: p, team: s.teams.find(t => t.rosterId === p.roster_id) }] : [];
  }).reverse(), [data]);

  const groups = useMemo(() => data.flatMap(s => s.drafts.filter(d => d.picks.length > 0).map(d => ratePicks(s.season, d.picks.filter(p => p.metadata.position !== 'DEF' && p.metadata.position !== 'K').sort((a, b) => a.pick_no - b.pick_no), points))).filter(g => g.length > 0), [data, points]);
  const rated = useMemo(() => groups.flat(), [groups]);
  const teamOf = (r: RatedPick) => data.find(s => s.season === r.season)?.teams.find(t => t.rosterId === r.pick.roster_id);
  const perRoundOf = (r: RatedPick) => Number(data.find(s => s.season === r.season)?.drafts.find(d => d.picks.includes(r.pick))?.draft.settings.teams) || 12;
  const byKey = (r: RatedPick) => ({ team: teamOf(r), label: pickLabel(r.pick, perRoundOf(r)) });
  const pool = rated.filter(r => position === 'All' || r.pick.metadata.position === position);
  // A player can be drafted more than once (a dispersal draft, then a later one): list each player once, at his most extreme grade.
  const top = (rows: RatedPick[]) => { const seen = new Set<string>(); return rows.filter(r => !seen.has(r.pick.player_id) && !!seen.add(r.pick.player_id)).slice(0, 5); };
  // Placement, not grade: picks 1-5 of a draft are "top 5", the last five of round 1 are "bottom 5". Credit goes to the franchise that earned the slot, i.e. the original owner of the pick, so trading into or out of a slot doesn't change it.
  const tally = (inSlot: (pickNo: number, perRound: number) => boolean) => {
    const n = new Map<string, { team: Team; count: number }>();
    for (const s of data) for (const d of s.drafts) {
      if (d.draft.type === 'auction') continue; // nomination order is not a placement
      const slotOwner = new Map(Object.entries(d.draft.draft_order ?? {}).map(([userId, slot]) => [slot, userId]));
      const perRound = Number(d.draft.settings.teams) || s.teams.length || 12;
      for (const p of d.picks) {
        if (!inSlot(p.pick_no, perRound) || (position !== 'All' && p.metadata.position !== position)) continue;
        const ownerId = slotOwner.get(p.draft_slot);
        const t = (ownerId ? s.teams.find(x => x.ownerId === ownerId) : undefined) ?? s.teams.find(x => x.rosterId === p.roster_id);
        if (t?.franchise) n.set(t.id, { team: t, count: (n.get(t.id)?.count ?? 0) + 1 });
      }
    }
    return [...n.values()].sort((a, b) => b.count - a.count || a.team.short.localeCompare(b.team.short)).slice(0, 5);
  };
  // Overall draft grade for one team in one season: the average grade of the picks it made.
  const teamDrafts = useMemo(() => {
    const raw: Array<{ team: Team; season: string; avg: number }> = [];
    for (const s of data) for (const d of s.drafts) {
      if (d.draft.type === 'auction' || d.picks.length === 0) continue; // auction pick order is nomination order
      const rows = ratePicks(s.season, d.picks.filter(p => p.metadata.position !== 'DEF' && p.metadata.position !== 'K').sort((a, b) => a.pick_no - b.pick_no), points);
      const by = new Map<number, number[]>();
      for (const r of rows) by.set(r.pick.roster_id, [...(by.get(r.pick.roster_id) ?? []), r.rating]);
      for (const [rosterId, ratings] of by) {
        const team = s.teams.find(t => t.rosterId === rosterId);
        if (team?.franchise && ratings.length >= 3) raw.push({ team, season: s.season, avg: ratings.reduce((a, b) => a + b, 0) / ratings.length });
      }
    }
    return raw.map(r => ({ ...r, grade: Math.round(r.avg * 10) / 10 }));
  }, [data, points]);
  const bestDrafts = [...teamDrafts].sort((a, b) => b.grade - a.grade).slice(0, 5);
  const worstDrafts = [...teamDrafts].sort((a, b) => a.grade - b.grade).slice(0, 5);
  const mostTop = tally(no => no <= 5);
  const mostBottom = tally((no, perRound) => no > perRound - 5 && no <= perRound);
  const best = top([...pool].sort((a, b) => b.rating - a.rating || b.points - a.points));
  const worst = top([...pool].sort((a, b) => a.rating - b.rating || a.points - b.points));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Box>
        <Box component="h2" sx={H2}>RESULTS BY TEAM</Box>
        <Box sx={CAP}>Pick a team to see everything it has drafted.</Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: 'repeat(6, 1fr)' }, gap: 2 }}>
          {franchises.map(t => (
            <Box key={t.id} component="button" type="button" onClick={() => onTeam(t.id)} sx={{ all: 'unset', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', '&:hover .nm': { color: color.gold }, '&:focus-visible': { outline: `2px solid ${color.cream}`, outlineOffset: 4, borderRadius: '12px' } }}>
              <TeamAvatar team={t} size={64} radius="50%" />
              <Box className="nm" sx={{ mt: 0.75, fontFamily: font.display, fontSize: 13, textTransform: 'uppercase' }}>{t.short}</Box>
            </Box>
          ))}
        </Box>
      </Box>

      <Box>
        <Box component="h2" sx={H2}>FIRST OVERALL · DRAFT HISTORY</Box>
        {firsts.length === 0 ? <EmptyState>No drafts yet.</EmptyState> : (
          <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pb: 1 }}>
            {firsts.map(f => {
              const { first, last } = playerName(f.pick.metadata);
              return (
                <Box key={f.season} sx={{ flex: 'none', width: 160, background: color.card, borderRadius: '16px', p: 1.5, textAlign: 'center' }}>
                  <Box sx={{ fontFamily: font.display, fontSize: 16 }}>{f.season}</Box>
                  <Box sx={{ fontSize: 10, color: color.muted, fontWeight: 700, textTransform: 'uppercase', mt: 0.5 }}>{first}</Box>
                  <Box sx={{ fontFamily: font.display, fontSize: 17, textTransform: 'uppercase', lineHeight: 1.1, mb: 1 }}>{last || 'Unknown'}</Box>
                  <Headshot id={f.pick.player_id} size={110} />
                  <Box sx={{ mt: 1, pt: 1, borderTop: `2px solid ${color.line}` }}>
                    <Label>Manager</Label>
                    <Box sx={{ fontFamily: font.display, fontSize: 15, textTransform: 'uppercase' }}>{f.team?.short ?? '—'}</Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      <Box>
        <Box component="h2" sx={H2}>BEST AND WORST DRAFTS</Box>
        <Box sx={CAP}>A team's whole draft in one season, graded by the average of its picks.</Box>
        {isLoading ? <Loading label="Grading every draft" /> : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
            <Card><Box sx={{ color: color.green, fontWeight: 800, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', mb: 0.5 }}>Best overall draft</Box><DraftGradeList rows={bestDrafts} tone={color.green} /></Card>
            <Card><Box sx={{ color: color.red, fontWeight: 800, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', mb: 0.5 }}>Worst overall draft</Box><DraftGradeList rows={worstDrafts} tone={color.red} /></Card>
          </Box>
        )}
      </Box>

      <Box>
        <Box component="h2" sx={H2}>BEST AND WORST PICKS</Box>
        <Box sx={CAP}>Each pick graded on how the player produced against where he was taken. Filter by position below.</Box>
        <Box role="group" aria-label="Position" sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center', mb: 2 }}>
          {(['All', ...POSITIONS] as const).map(p => <Pill key={p} size="sm" active={position === p} aria-pressed={position === p} onClick={() => setPosition(p)}>{p}</Pill>)}
        </Box>
        {isLoading ? <Loading label="Grading every pick" /> : (
          <>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, mb: 2.5 }}>
              <Card><Box sx={{ color: color.green, fontWeight: 800, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', mb: 0.5 }}>Best picks</Box><PickList rows={best} tone={color.green} byKey={byKey} /></Card>
              <Card><Box sx={{ color: color.red, fontWeight: 800, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', mb: 0.5 }}>Worst picks</Box><PickList rows={worst} tone={color.red} byKey={byKey} /></Card>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
              <Card><Box sx={{ color: color.green, fontWeight: 800, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', mb: 0.5 }}>Most top-5 picks</Box><CountList rows={mostTop} tone={color.green} /></Card>
              <Card><Box sx={{ color: color.red, fontWeight: 800, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', mb: 0.5 }}>Most bottom-5 picks</Box><CountList rows={mostBottom} tone={color.red} /></Card>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}
