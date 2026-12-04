import { useState } from 'react';
import Box from '@mui/material/Box';
import { CapHeader, CapNote, CapStat } from '../../features/cap/CapUI';
import { capGrid } from '../../features/cap/layout';
import { color, font } from '../../theme/tokens';
import { Card, Label, Pill } from '../../ui';

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function Stepper({ label, value, step, min, max, fmt, onChange }: { label: string; value: number; step: number; min: number; max: number; fmt: (n: number) => string; onChange: (n: number) => void }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, background: color.row, borderRadius: '14px', p: 1.25 }}>
      <Label>{label}</Label>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Pill size="sm" aria-label={`Decrease ${label}`} onClick={() => onChange(clamp(value - step, min, max))}>−</Pill>
        <Box sx={{ fontFamily: font.display, fontSize: 22, minWidth: 80, textAlign: 'center' }}>{fmt(value)}</Box>
        <Pill size="sm" aria-label={`Increase ${label}`} onClick={() => onChange(clamp(value + step, min, max))}>+</Pill>
      </Box>
    </Box>
  );
}

const ASK = 21; // sample asking price per year, $M

export default function Negotiation() {
  const [years, setYears] = useState(3);
  const [total, setTotal] = useState(60);
  const [guar, setGuar] = useState(30);
  const [sent, setSent] = useState<string>();
  const aav = total / years;
  const hint = aav >= ASK ? 'He likes this. Expect acceptance.' : aav >= ASK * 0.85 ? 'Close. A counter is likely.' : 'Too low. He will push back.';
  return (
    <>
      <CapHeader title="Contract negotiation" back={{ to: '/cap', label: 'Back' }} />
      <Box sx={capGrid(3)}>
        <CapStat label="Player" value="Terrell Voss" sub="WR · Age 27" />
        <CapStat label="Willingness" value="62" sub="Warm" />
        <CapStat label="Counters used" value="1 of 3" />
      </Box>
      <Card sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ fontFamily: font.display, fontSize: 26 }}>YOUR OFFER</Box>
        <Box sx={{ color: color.muted, fontSize: 13 }}>You send numbers only. His replies come from the rules engine.</Box>
        <Stepper label="Years" value={years} step={1} min={1} max={5} fmt={n => String(n)} onChange={setYears} />
        <Stepper label="Total salary" value={total} step={2.5} min={5} max={150} fmt={n => `$${n.toFixed(1)}M`} onChange={setTotal} />
        <Stepper label="Guaranteed" value={guar} step={2.5} min={0} max={total} fmt={n => `$${n.toFixed(1)}M`} onChange={setGuar} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, fontWeight: 800 }}>
          <span>Per year ${aav.toFixed(1)}M</span><Box sx={{ color: aav >= ASK ? color.green : color.gold }}>{hint}</Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.25 }}>
          <Pill variant="primary" onClick={() => setSent(`Offer of ${years} years, $${total.toFixed(1)}M ($${guar.toFixed(1)}M guaranteed) drafted. Sending is not wired up yet.`)}>Send offer</Pill>
        </Box>
        {sent && <Box role="status" sx={{ color: color.gold, fontWeight: 700 }}>{sent}</Box>}
      </Card>
      <CapNote>Offers are numeric only, so there is no free text for an owner to argue with.</CapNote>
    </>
  );
}
