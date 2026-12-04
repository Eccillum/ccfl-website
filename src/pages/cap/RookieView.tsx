import { useState } from 'react';
import Box from '@mui/material/Box';
import { CapHeader, CapNote, CapStat } from '../../features/cap/CapUI';
import { capGrid } from '../../features/cap/layout';
import { CAP_USED, LEAGUE_CAP, money } from '../../features/cap/sample';
import { color, font } from '../../theme/tokens';
import { Card, Pill } from '../../ui';

const SLOT = 9.0;
const TAXI = 0.25;

export default function RookieView() {
  const [choice, setChoice] = useState<'taxi' | 'active'>('taxi');
  const used = CAP_USED + (choice === 'taxi' ? TAXI : SLOT);
  const option = (key: 'taxi' | 'active', title: string, price: number, text: string) => (
    <Box component="button" type="button" aria-pressed={choice === key} onClick={() => setChoice(key)} sx={{ textAlign: 'left', cursor: 'pointer', color: color.cream, font: 'inherit', background: choice === key ? color.row : color.card2, border: `2.5px solid ${choice === key ? color.green : color.line}`, borderRadius: '18px', p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontFamily: font.display, fontSize: 20 }}><span>{title}</span><span>{money(price)}</span></Box>
      <Box sx={{ color: color.muted, mt: 0.5, fontSize: 13, lineHeight: 1.45 }}>{text}</Box>
    </Box>
  );
  return (
    <>
      <CapHeader title="Rookie contract and taxi squad" back={{ to: '/cap', label: 'Back' }} />
      <Box sx={{ fontFamily: font.display, fontSize: 34 }}>Kai Brennan</Box>
      <Box sx={{ color: color.muted, fontWeight: 700, mb: 2 }}>WR · Age 21 · Round 1 pick</Box>
      <Box sx={capGrid()}>
        <CapStat label="Slot salary" value={money(SLOT)} />
        <CapStat label="Cap hit now" value={money(choice === 'taxi' ? TAXI : SLOT)} />
        <CapStat label="Cap used" value={money(used)} sub={`of $${LEAGUE_CAP}M`} />
        <CapStat label="Cap room" value={money(LEAGUE_CAP - used)} />
      </Box>
      <Card sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ fontFamily: font.display, fontSize: 24 }}>WHERE DOES HE PLAY THIS SEASON?</Box>
        {option('taxi', 'Keep on taxi squad', TAXI, 'A flat $250K no matter where he was drafted. He cannot start, and he can be promoted at any time.')}
        {option('active', 'Promote to active roster', SLOT, 'He counts at the full slot salary he was drafted at, and he can never go back to taxi.')}
        <Box><Pill variant="primary" disabled>Confirm (not wired up yet)</Pill></Box>
      </Card>
      <CapNote>A taxi rookie must be promoted or released before his second season starts.</CapNote>
    </>
  );
}
