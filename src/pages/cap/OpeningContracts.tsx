import Box from '@mui/material/Box';
import { CapHeader, CapNote } from '../../features/cap/CapUI';
import { money, SAMPLE_ROSTER } from '../../features/cap/sample';
import { color, font } from '../../theme/tokens';
import { Card, DataHead, DataRow, Pill, SectionTitle } from '../../ui';

const COLS = 'minmax(0,1.4fr) 50px repeat(3, 56px) 100px';

export default function OpeningContracts() {
  return (
    <>
      <CapHeader title="Opening contracts" back={{ to: '/cap', label: 'Back' }} />
      <Card>
        <Box sx={{ fontFamily: font.display, fontSize: 24, mb: 1 }}>HOW YOUR PLAYERS WERE PRICED</Box>
        <Box sx={{ color: color.muted, lineHeight: 1.55 }}>Each player is priced from his last three seasons: 2026 counts 50%, 2025 30% and 2024 20%. Players are ranked within their position, and the rank maps onto that position's salary scale.</Box>
      </Card>
      <SectionTitle>Your opening salaries</SectionTitle>
      <Box sx={{ overflowX: 'auto' }}>
        <Box sx={{ minWidth: 520 }}>
          <DataHead cols={COLS} labels={['Player', 'Age', '2026', '2025', '2024', 'Opening salary']} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {SAMPLE_ROSTER.map((p, i) => (
              <DataRow key={p.id} cols={COLS}>
                <Box sx={{ fontFamily: font.display }}>{p.name} <Box component="span" sx={{ color: color.muted, fontSize: 11 }}>{p.pos}</Box></Box>
                <span>{p.age}</span><span>{i + 2}</span><span>{i + 4}</span><span>{i + 6}</span><b>{money(p.hit26)}</b>
              </DataRow>
            ))}
          </Box>
        </Box>
      </Box>
      <Box sx={{ mt: 2 }}><Pill size="sm" to="/cap/negotiation">Open negotiation</Pill></Box>
      <CapNote>Finishes are position ranks, so 4 means the fourth best at his position.</CapNote>
    </>
  );
}
