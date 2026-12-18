import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { color, font, textColor } from '../../theme/tokens';
import { Card, Label, Pill, SampleNote, Tag } from '../../ui';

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

/** A 0 to 100 gauge: the number and bar take the tone's color, and the tile gets a tinted edge. */
export function MeterStat({ label, value, tone, sub }: { label: string; value: number; tone: 'green' | 'gold' | 'red'; sub?: ReactNode }) {
  const c = color[tone];
  const pct = Math.max(0, Math.min(100, value));
  return (
    <Card tone="card2" flat sx={{ textAlign: 'center', border: `2px solid ${c}55`, background: `linear-gradient(180deg, ${c}22, transparent 70%), ${color.card2}` }}>
      <Label>{label}</Label>
      <Box sx={{ fontFamily: font.display, fontSize: 44, lineHeight: 1.05, my: 0.5, color: textColor(tone) }}>{value}</Box>
      <Box sx={{ height: 8, borderRadius: 4, background: `${c}33`, mx: 'auto', maxWidth: 220, overflow: 'hidden', mb: 0.75 }}>
        <Box sx={{ width: `${pct}%`, height: '100%', borderRadius: 4, background: c, transition: 'width .4s' }} />
      </Box>
      {sub && <Box sx={{ display: 'inline-block', fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: tone === 'red' ? color.cream : color.ground, background: c, borderRadius: 999, px: '10px', py: '3px' }}>{sub}</Box>}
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

// ---- player rows ----

const INJURY: Record<string, { short: string; tone: 'gold' | 'red' }> = {
  Questionable: { short: 'Q', tone: 'gold' },
  Doubtful: { short: 'D', tone: 'red' },
  Out: { short: 'OUT', tone: 'red' },
  IR: { short: 'IR', tone: 'red' },
  PUP: { short: 'PUP', tone: 'red' },
  Sus: { short: 'SUS', tone: 'red' },
  NA: { short: 'NA', tone: 'gold' },
};

const USAGE_TONE = { Starter: 'green', Rotation: 'gold', Stashed: 'red' } as const;

/** The injury or IR designation as one small chip, for sitting beside a player's name. */
export function InjuryChip({ injury }: { injury?: string | null }) {
  if (!injury) return null;
  const inj = INJURY[injury] ?? { short: injury.slice(0, 4).toUpperCase(), tone: 'gold' as const };
  return <span title={injury} style={{ flex: 'none' }}><Tag tone={inj.tone}>{inj.short}</Tag></span>;
}

/** One consistent row of small chips under a player's name: injury, rookie slot, usage. */
export function PlayerChips({ injury, rookie, usage, note }: {
  /** An extra gold chip, e.g. "5th-yr option due". */
  note?: string;
  injury?: string | null;
  rookie?: { round: number; pick: number; draftSeason: number };
  usage?: { label: 'Starter' | 'Rotation' | 'Stashed'; pct: number } | null;
}) {
  const inj = injury ? (INJURY[injury] ?? { short: injury.slice(0, 4).toUpperCase(), tone: 'gold' as const }) : null;
  if (!inj && !rookie && !usage && !note) return null;
  return (
    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
      {inj && <span title={injury ?? undefined}><Tag tone={inj.tone}>{inj.short}</Tag></span>}
      {rookie && <span title={`${rookie.draftSeason} rookie draft, round ${rookie.round}, pick ${rookie.pick}`}><Tag tone="blue">{`'${String(rookie.draftSeason).slice(2)} R${rookie.round}.${String(rookie.pick).padStart(2, '0')}`}</Tag></span>}
      {note && <span title="First-round pick: his fifth-year option is due this season"><Tag tone="gold">{note}</Tag></span>}
      {usage && <span title="Share of the weeks he played that his managers started him"><Tag tone={USAGE_TONE[usage.label]}>{usage.label} {usage.pct}%</Tag></span>}
    </Box>
  );
}

/** A small labelled value, for rows that wrap instead of scrolling sideways. */
export function Metric({ label, children, width = 76, center }: { label: string; children: ReactNode; width?: number; center?: boolean }) {
  return (
    <Box sx={{ minWidth: width, ...(center ? { textAlign: 'center' } : {}) }}>
      <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase', mb: '2px' }}>{label}</Box>
      <Box sx={{ fontWeight: 800, minHeight: 28, display: 'flex', alignItems: 'center', ...(center ? { justifyContent: 'center' } : {}) }}>{children}</Box>
    </Box>
  );
}

/** A wrapping row card: identity on the left, metrics on the right. Never needs a horizontal scrollbar. */
export function PlayerRowCard({ identity, children }: { identity: ReactNode; children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 18px', background: color.row, borderRadius: '12px', px: 1.5, py: 1.25 }}>
      <Box sx={{ flex: '1 1 230px', minWidth: 0 }}>{identity}</Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '8px 16px' }}>{children}</Box>
    </Box>
  );
}
