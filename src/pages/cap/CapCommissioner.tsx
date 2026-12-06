import Box from '@mui/material/Box';
import { CapHeader, CapNote, CapStat } from '../../features/cap/CapUI';
import { capGrid } from '../../features/cap/layout';
import { color, font } from '../../theme/tokens';
import { Card, DataRow, Pill, SectionTitle } from '../../ui';

const FEED = [
  'Suspension · Devon Pike (Atlanta Colts) is out for the season. His cap hit now counts at 50%.',
  'IR slot · Owen Pratt (Atlanta Colts) moved into an IR slot. He now counts at 75%.',
  'Short ban · Marcus Hale (SulsDaddy) is out 4 games. The full cap hit stays.',
];

export default function CapCommissioner() {
  return (
    <>
      <CapHeader title="Offseason dashboard" back={{ to: '/admin', label: 'Commissioner' }} />
      <Box sx={capGrid()}>
        <CapStat label="Expiring deals" value={6} />
        <CapStat label="Overdue to negotiate" value={2} />
        <CapStat label="Talks open" value={3} />
        <CapStat label="Signed" value={1} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, mt: 3, alignItems: 'start' }}>
        <Card>
          <Box sx={{ fontFamily: font.display, fontSize: 24, mb: 1.5 }}>TRADE REVIEW</Box>
          <Box sx={{ color: color.muted, lineHeight: 1.5, mb: 1.5 }}>Atlanta Colts and cjsnavy13 · 31 hours left in the 48-hour window.</Box>
          <Pill size="sm" to="/cap/trades">Open full trade review</Pill>
        </Card>
        <Card>
          <Box sx={{ fontFamily: font.display, fontSize: 24, mb: 1.5 }}>NEXT SEASON'S CAP</Box>
          <Box sx={{ color: color.muted, lineHeight: 1.5 }}>The cap follows the average growth of top contracts by position, never below 0% and never above 10%.</Box>
          <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <DataRow cols="1fr auto"><span>Growth this year</span><b>5.2%</b></DataRow>
            <DataRow cols="1fr auto"><span>New league cap</span><b>$210.4M</b></DataRow>
          </Box>
        </Card>
      </Box>
      <SectionTitle variant="plain">Player status feed</SectionTitle>
      <Card><Box sx={{ color: color.muted, mb: 1.5 }}>Relief and voids apply automatically from official NFL news. You are not asked to approve them.</Box>{FEED.map(f => <Box key={f} sx={{ py: 0.75, borderTop: `2px dashed ${color.line}` }}>{f}</Box>)}</Card>
      <SectionTitle variant="plain">Tools</SectionTitle>
      <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
        <Pill to="/cap/trades">Trade review</Pill><Pill to="/cap/opening-contracts">Opening contracts</Pill><Pill to="/cap/negotiation">Negotiation</Pill><Pill to="/cap/rookies">Rookie view</Pill>
      </Box>
      <CapNote />
    </>
  );
}
