import Box from '@mui/material/Box';
import { useParams } from 'react-router-dom';
import { CapHeader, CapNote, CapStat } from '../../features/cap/CapUI';
import { capGrid } from '../../features/cap/layout';
import { CAP_USED, LEAGUE_CAP, money, SAMPLE_ROSTER } from '../../features/cap/sample';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { record } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { Card, DataHead, DataRow, Pill, SectionTitle, Tag } from '../../ui';

const COLS = 'minmax(0,1.4fr) 80px 80px 60px 80px 90px';

export default function TeamOverview() {
  const { teamId } = useParams();
  const { leagueId } = useCurrentLeague();
  const team = useLeagueTeams(leagueId).data?.teams.find(t => t.id === teamId);
  return (
    <>
      <CapHeader title={team?.name ?? 'Team overview'} back={{ to: '/cap/rookies', label: 'Rookie view' }} />
      {team && <Box sx={{ color: color.muted, fontWeight: 700, mb: 2 }}>{team.division} · {record(team)}{team.user ? ` · Owner @${team.user.username ?? team.user.display_name}` : ''}</Box>}
      <Box sx={capGrid()}>
        <CapStat label="League cap" value={money(LEAGUE_CAP)} />
        <CapStat label="Cap used" value={money(CAP_USED)} />
        <CapStat label="Cap room" value={money(LEAGUE_CAP - CAP_USED)} />
        <CapStat label="Dead money" value={money(0)} />
      </Box>
      <SectionTitle>Roster and contracts</SectionTitle>
      <Card>
        <Box sx={{ overflowX: 'auto' }}>
          <Box sx={{ minWidth: 560 }}>
            <DataHead cols={COLS} labels={['Player', '2026 hit', '2027 hit', 'Years', 'Guaranteed', '']} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {SAMPLE_ROSTER.map(p => (
                <DataRow key={p.id} cols={COLS}>
                  <Box><Box sx={{ fontFamily: font.display }}>{p.name}</Box><Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{p.pos} · {p.age}{p.status && <> · <Tag tone="gold">{p.status}</Tag></>}</Box></Box>
                  <b>{money(p.hit26)}</b><span>{p.hit27 ? money(p.hit27) : '—'}</span><span>{p.years}</span><span>{money(p.guaranteed)}</span>
                  <Pill size="sm" to={`/cap/contract/${p.id}`}>View</Pill>
                </DataRow>
              ))}
            </Box>
          </Box>
        </Box>
      </Card>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2, mt: 3 }}>
        <Card><Box sx={{ fontFamily: font.display, fontSize: 22, mb: 1 }}>NEEDS YOUR ATTENTION</Box><Box sx={{ color: color.muted, lineHeight: 1.5, mb: 1.5 }}>Terrell Voss's contract is expiring. Talks are open.</Box><Pill size="sm" to="/cap/negotiation">Continue negotiation</Pill></Card>
        <Card><Box sx={{ fontFamily: font.display, fontSize: 22, mb: 1 }}>OPENING CONTRACTS</Box><Box sx={{ color: color.muted, lineHeight: 1.5, mb: 1.5 }}>Priced from three seasons of results. You have one renegotiation window.</Box><Pill size="sm" to="/cap/opening-contracts">Review opening contracts</Pill></Card>
      </Box>
      <CapNote>Each owner sees only their own team's private negotiations.</CapNote>
    </>
  );
}
