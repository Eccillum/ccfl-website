import Box from '@mui/material/Box';
import { CapHeader, CapNote } from '../../features/cap/CapUI';
import { color, font } from '../../theme/tokens';
import { Card, Label, Pill, Tag } from '../../ui';

const CHECKS = ['Both teams end at or under the $200M cap', 'No cap space is traded', 'Picks are within three years', 'Restructure bonuses stay with the original team as dead money'];

export default function Trades() {
  return (
    <>
      <CapHeader title="Trade review" back={{ to: '/cap', label: 'Back to dashboard' }} />
      <Box sx={{ color: color.muted, lineHeight: 1.55, mb: 2.5, maxWidth: 720 }}>Owners propose and accept trades in Sleeper. Each one sits in a 48-hour review with veto votes turned off. This page checks it against the cap rules; approving or rejecting always happens in Sleeper.</Box>
      <Card sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <Box sx={{ fontFamily: font.display, fontSize: 24 }}>ATLANTA COLTS AND CJSNAVY13</Box>
          <Tag tone="gold">In review · 31h left</Tag>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5 }}>
          <Card tone="card2" flat><Label>Colts send</Label><Box sx={{ mt: 0.5 }}>Jamal Ridley (RB, $17.5M hit) and a 2029 round 2 pick</Box></Card>
          <Card tone="card2" flat><Label>cjsnavy13 sends</Label><Box sx={{ mt: 0.5 }}>Dre Whitlock (RB, $9.5M hit) and a 2028 round 2 pick</Box></Card>
        </Box>
        <Box>
          <Label sx={{ mb: 1 }}>Compliance checks</Label>
          {CHECKS.map(c => <Box key={c} sx={{ display: 'flex', gap: 1, py: '3px' }}><Box sx={{ color: color.green, fontWeight: 800 }} aria-hidden>✓</Box>{c}</Box>)}
        </Box>
        <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}><Pill variant="primary" disabled>Mark compliance cleared</Pill><Pill variant="danger" disabled>Flag a problem</Pill></Box>
      </Card>
      <CapNote>Trades will be read in from Sleeper.</CapNote>
    </>
  );
}
