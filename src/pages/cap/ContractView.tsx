import Box from '@mui/material/Box';
import { useParams } from 'react-router-dom';
import { CapHeader, CapNote, CapStat } from '../../features/cap/CapUI';
import { capGrid } from '../../features/cap/layout';
import { money, SAMPLE_ROSTER } from '../../features/cap/sample';
import { color, font } from '../../theme/tokens';
import { Card, DataRow, EmptyState, Label, Pill, SectionTitle } from '../../ui';

export default function ContractView() {
  const { playerId } = useParams();
  const p = SAMPLE_ROSTER.find(x => x.id === playerId);
  if (!p) return <><CapHeader title="Contract" back={{ to: '/cap', label: 'Back' }} /><EmptyState>No contract found for that player.</EmptyState></>;
  const seasons = Array.from({ length: Math.max(p.years, 1) }, (_, i) => ({ season: 2026 + i, hit: i === 0 ? p.hit26 : p.hit27 }));
  return (
    <>
      <CapHeader title="Contract and cap view" back={{ to: '/cap', label: 'Back' }} />
      <Box sx={{ fontFamily: font.display, fontSize: 34 }}>{p.name}</Box>
      <Box sx={{ color: color.muted, fontWeight: 700, mb: 2 }}>{p.pos} · Age {p.age}{p.status ? ` · ${p.status}` : ''}</Box>
      <Box sx={capGrid()}>
        <CapStat label="Years left" value={p.years} />
        <CapStat label="Guaranteed left" value={money(p.guaranteed)} />
        <CapStat label="2026 cap hit" value={money(p.hit26)} />
        <CapStat label="Restructures used" value="0 of 1" />
      </Box>
      <SectionTitle>Cap hit by season</SectionTitle>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>{seasons.map(s => <DataRow key={s.season} cols="70px 1fr"><Box sx={{ fontFamily: font.display, color: color.gold }}>{s.season}</Box><b>{money(s.hit)}</b></DataRow>)}</Box>
      <SectionTitle>Actions</SectionTitle>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
        <Card><Label>Restructure</Label><Box sx={{ my: 1, lineHeight: 1.5 }}>One restructure per player per year, and only with 2 or more years left.</Box><Pill size="sm" disabled>{p.years >= 2 ? 'Eligible' : 'Not eligible'}</Pill></Card>
        <Card><Label>Renegotiate or extend</Label><Box sx={{ my: 1, lineHeight: 1.5 }}>You send years, total salary and guaranteed money only.</Box><Pill size="sm" to="/cap/negotiation">Start negotiation</Pill></Card>
        <Card><Label>Trade or cut</Label><Box sx={{ my: 1, lineHeight: 1.5 }}>Trades are made in Sleeper, then reviewed for 48 hours by the commissioner.</Box></Card>
      </Box>
      <CapNote>Every cap number will come from the rules engine.</CapNote>
    </>
  );
}
