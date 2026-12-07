import { useState } from 'react';
import Box from '@mui/material/Box';
import { LATEST_SEASON, SEASONS } from '../data/leagues';
import SeasonTabs from '../features/SeasonTabs';
import { useSeasonRecap, type Luck, type Moment } from '../features/recap/useSeasonRecap';
import { record, type Team } from '../lib/league';
import { color, font, outline } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, Label, Loading, SectionTitle, TeamAvatar, TeamName } from '../ui';

const f1 = (n: number) => n.toFixed(1);

function Podium({ place, team, tone }: { place: string; team?: Team; tone: string }) {
  return (
    <Box sx={{ flex: 1, minWidth: 0, background: color.card2, borderRadius: '20px', p: 1.5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75, textAlign: 'center', borderTop: `4px solid ${tone}` }}>
      <Label>{place}</Label>
      {team ? <TeamAvatar team={team} size={52} radius={14} /> : <Box sx={{ width: 52, height: 52 }} />}
      <Box sx={{ fontFamily: font.display, fontSize: 14, lineHeight: 1.15, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>{team?.short ?? '—'}</Box>
      {team && <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted }}>{record(team)}</Box>}
    </Box>
  );
}

function Award({ label, team, value, sub, tone = color.gold }: { label: string; team?: Team; value: string; sub?: string; tone?: string }) {
  if (!team) return null;
  return (
    <Box sx={{ background: color.card2, borderRadius: '20px', p: 1.75, display: 'flex', flexDirection: 'column', gap: 0.75, borderTop: `3px solid ${tone}`, minWidth: 0 }}>
      <Label>{label}</Label>
      <Box sx={{ fontFamily: font.display, fontSize: 26, color: tone, lineHeight: 1 }}>{value}</Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
        <TeamAvatar team={team} size={26} radius={8} />
        <Box sx={{ fontFamily: font.display, fontSize: 13, lineHeight: 1.1, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>{team.short}</Box>
      </Box>
      {sub && <Box sx={{ fontSize: 11.5, fontWeight: 600, color: color.muted, lineHeight: 1.35 }}>{sub}</Box>}
    </Box>
  );
}

const game = (m?: Moment) => (m ? `Week ${m.week} vs ${m.opp.short}, ${m.pts.toFixed(1)}–${m.oppPts.toFixed(1)}` : undefined);
const luckSub = (l?: Luck) => (l ? `${l.wins} wins, ${l.expected.toFixed(1)} expected from scoring` : undefined);

export default function Recap() {
  const [season, setSeason] = useState(LATEST_SEASON);
  const { data, isLoading } = useSeasonRecap(season);
  const inProgress = !!data && !data.champion;

  return (
    <>
      <DisplayTitle accent="red">SEASON RECAP</DisplayTitle>
      <Box sx={{ mt: 1.5, mb: 1 }}><SeasonTabs value={season} onChange={setSeason} seasons={SEASONS} /></Box>

      {isLoading ? <Loading label="Building the recap" /> : !data ? <Card><EmptyState>No data for {season} yet.</EmptyState></Card> : (
        <>
          <Card sx={{ mt: 2, textAlign: 'center' }}>
            <Label>{season} season</Label>
            {data.champion ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, mt: 1 }}>
                <img src="/trophy.png" alt="CCFL championship trophy" style={{ height: 150, width: 'auto' }} />
                <TeamAvatar team={data.champion} size={84} radius={22} />
                <Box sx={{ fontFamily: font.display, fontSize: { xs: 28, md: 38 }, textTransform: 'uppercase', lineHeight: 1.05 }}>{data.champion.name}</Box>
                <Box sx={{ fontSize: 13, fontWeight: 700, color: color.muted }}>
                  {season} champions · {record(data.champion)}{data.final ? ` · won the final ${data.final}` : ''}
                </Box>
              </Box>
            ) : (
              <Box sx={{ mt: 1.5, fontSize: 14, color: color.muted, lineHeight: 1.5 }}>
                {season} is still being played. This page fills in as games finish, and the champion shows up here once the final is decided.
              </Box>
            )}
          </Card>

          {!inProgress && (
            <>
              <SectionTitle>The podium</SectionTitle>
              <Box sx={{ display: 'flex', gap: 1.25 }}>
                <Podium place="2nd" team={data.second} tone="#B9C0CC" />
                <Podium place="1st" team={data.champion} tone={color.gold} />
                <Podium place="3rd" team={data.third} tone="#C8804A" />
              </Box>
            </>
          )}

          <SectionTitle>The awards</SectionTitle>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)' }, gap: 1.25 }}>
            <Award label="Points leader" team={data.pointsLeader} value={data.pointsLeader ? f1(data.pointsLeader.pointsFor) : ''} sub="Most points scored all season" tone={color.green} />
            {data.allPlayLeader && <Award label="All-play king" team={data.allPlayLeader.team} value={`${data.allPlayLeader.w}–${data.allPlayLeader.l}`} sub="Best record against everyone, every week" tone={color.blue} />}
            <Award label="Top score" team={data.topScore?.team} value={data.topScore ? f1(data.topScore.pts) : ''} sub={game(data.topScore)} />
            <Award label="Biggest blowout" team={data.blowout?.team} value={data.blowout ? `+${f1(data.blowout.margin)}` : ''} sub={game(data.blowout)} tone={color.red} />
            <Award label="Closest game" team={data.closest?.team} value={data.closest ? `+${f1(data.closest.margin)}` : ''} sub={game(data.closest)} tone={color.blue} />
            {data.luckiest && data.luckiest.diff > 0.25 && <Award label="Luckiest" team={data.luckiest.team} value={`+${data.luckiest.diff.toFixed(1)}`} sub={luckSub(data.luckiest)} tone={color.green} />}
            {data.unluckiest && data.unluckiest.diff < -0.25 && <Award label="Unluckiest" team={data.unluckiest.team} value={data.unluckiest.diff.toFixed(1)} sub={luckSub(data.unluckiest)} tone={color.red} />}
          </Box>

          {data.playoffs.length > 0 && (
            <>
              <SectionTitle>The playoffs</SectionTitle>
              <Card sx={{ p: { xs: 1.5, md: 2.25 } }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                  {data.playoffs.map(p => (
                    <Box key={`${p.week}${p.winner.id}`} sx={{ display: 'grid', gridTemplateColumns: '52px minmax(0,1fr) auto', alignItems: 'center', gap: 1, background: p.final ? 'rgba(255,200,40,0.12)' : color.card2, borderRadius: '14px', px: 1.25, py: 1, border: p.final ? `2px solid ${color.gold}` : 'none' }}>
                      <Box sx={{ fontFamily: font.display, fontSize: 12, color: p.final ? color.gold : color.muted }}>{p.final ? 'FINAL' : p.thirdPlace ? '3RD' : `WK ${p.week}`}</Box>
                      <Box sx={{ fontSize: 13, fontWeight: 700, minWidth: 0, overflowWrap: 'anywhere' }}>
                        <Box component="span" sx={{ color: color.cream }}>{p.winner.short}</Box>
                        <Box component="span" sx={{ color: color.muted }}> def. {p.loser.short}</Box>
                      </Box>
                      <Box sx={{ fontSize: 12, fontWeight: 800, color: color.muted, whiteSpace: 'nowrap' }}>{f1(p.pts)}–{f1(p.oppPts)}</Box>
                    </Box>
                  ))}
                </Box>
              </Card>
            </>
          )}

          <SectionTitle>{inProgress ? 'Standings so far' : 'Final standings'}</SectionTitle>
          <Card sx={{ p: { xs: 1.5, md: 2.25 } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {data.standings.map((t, i) => (
                <Box key={t.id} sx={{ display: 'grid', gridTemplateColumns: '28px minmax(0,1fr) auto auto', alignItems: 'center', gap: 1, background: color.card2, borderRadius: '14px', px: 1.25, py: 0.75, outline: t.id === data.champion?.id ? `2px solid ${color.gold}` : 'none' }}>
                  <Box sx={{ fontFamily: font.display, fontSize: 15, color: color.muted }}>{i + 1}</Box>
                  <Box sx={{ minWidth: 0 }}><TeamName team={t} size={26} short link /></Box>
                  <Box sx={{ fontSize: 13, fontWeight: 800 }}>{record(t)}</Box>
                  <Box sx={{ fontSize: 12, fontWeight: 700, color: color.muted, width: 56, textAlign: 'right' }}>{f1(t.pointsFor)}</Box>
                </Box>
              ))}
            </Box>
            <Box sx={{ mt: 1, fontSize: 11, fontWeight: 700, color: color.muted, textAlign: 'right', border: outline, borderColor: 'transparent' }}>Record · points for</Box>
          </Card>
        </>
      )}
    </>
  );
}
