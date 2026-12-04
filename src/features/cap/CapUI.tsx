import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { color, font } from '../../theme/tokens';
import { Card, Label, Pill, SampleNote } from '../../ui';

export function CapNote({ children }: { children?: ReactNode }) {
  return <Box sx={{ mt: 3, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}><SampleNote />{children && <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 600 }}>{children}</Box>}</Box>;
}

export function CapStat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <Card tone="card2" flat sx={{ textAlign: 'center' }}>
      <Label>{label}</Label>
      <Box sx={{ fontFamily: font.display, fontSize: 30, lineHeight: 1.1, my: 0.5 }}>{value}</Box>
      {sub && <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted }}>{sub}</Box>}
    </Card>
  );
}

export function CapHeader({ title, back }: { title: string; back?: { to: string; label: string } }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 3 }}>
      <Box component="h1" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: { xs: 30, md: 44 } }}>{title.toUpperCase()}</Box>
      {back && <Pill size="sm" to={back.to}>{back.label}</Pill>}
    </Box>
  );
}
