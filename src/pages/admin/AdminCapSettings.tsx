import { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useCapLeague } from '../../features/cap/useCapLeague';
import { useSaveCapConfig } from '../../features/cap/store';
import { M, type CapConfig, type Position } from '../../lib/cap/engine';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, ErrorState, Loading, Pill } from '../../ui';
import { CapTabs } from './AdminCap';

const POSITIONS: Position[] = ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'];
const num = (v: string) => (v.trim() === '' ? NaN : Number(v));

function Field({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return <TextField label={label} size="small" value={value} onChange={e => onChange(e.target.value)} helperText={hint} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />;
}

function SettingsForm({ initial }: { initial: CapConfig }) {
  const save = useSaveCapConfig();
  const [saved, setSaved] = useState(false);
  const [f, setF] = useState({
    cap: String(initial.cap / M),
    minSalary: String(initial.minSalary / M),
    taxi: String(initial.taxiCapHit / M),
    step: String(initial.salaryStep / M),
    ir: String(initial.irShare * 100),
    susSeason: String(initial.suspensionSeasonEndingShare * 100),
    susFull: String(initial.suspensionFullSeasonShare * 100),
    slots: initial.slotSalaries.map(s => String(s / M)),
    maxYears: String(initial.maxYears),
    counters: String(initial.maxCounters),
    insult: String(initial.insultRatio * 100),
    weights: initial.opening.weights.map(w => String(w * 100)),
    depth: Object.fromEntries(POSITIONS.map(p => [p, String(initial.opening.depth[p])])) as Record<Position, string>,
    curve: String(initial.opening.curve),
    spikeRatio: String(initial.opening.spikeRatio),
    spikeDiscount: String(initial.opening.spikeDiscount * 100),
    fullGames: String(initial.opening.fullWeightGames),
    openYears: String(initial.opening.years),
    openStart: String(initial.opening.startSeason),
    openGuar: String(initial.opening.guaranteedShare * 100),
    nWeights: [initial.negotiation.weights.production, initial.negotiation.weights.situation, initial.negotiation.weights.role, initial.negotiation.weights.ageInjury, initial.negotiation.weights.capLoyalty].map(w => String(Math.round(w * 100))),
    guaranteeBonus: String(initial.negotiation.guaranteeBonus * 100),
    gMin: String(initial.negotiation.guaranteeBonusRange.min * 100),
    gMax: String(initial.negotiation.guaranteeBonusRange.max * 100),
    lengthPenalty: String(initial.negotiation.lengthPenalty * 100),
    maxDiscount: String(initial.negotiation.maxDiscount * 100),
    closeRatio: String(initial.negotiation.closeRatio * 100),
    closeBump: String(initial.negotiation.closeBump),
    patMin: String(initial.negotiation.patience.min),
    patMax: String(initial.negotiation.patience.max),
    patInsult: String(initial.negotiation.patience.insult),
    patCounter: String(initial.negotiation.patience.counter),
    counterBase: String(initial.negotiation.counterBase * 100),
    counterPerW: String(initial.negotiation.counterPerWillingness * 100),
    aiModel: initial.ai.model,
    aiEnabled: initial.ai.enabled,
    aiMax: String(initial.ai.maxCallsPerDay),
    rookieYears: String(initial.rookie.years),
    optionFrom: String(initial.rookie.optionFromRank),
    optionTo: String(initial.rookie.optionToRank),
    rookieScale: initial.rookie.slotScale.map(s => ({ first: String(s.first / M), last: String(s.last / M) })),
    rookieGuar: initial.rookie.guaranteedShare.map(g => String(g * 100)),
    scale: Object.fromEntries(POSITIONS.map(p => [p, { top: String(initial.salaryScale[p].top / M), floor: String(initial.salaryScale[p].floor / M) }])),
  });
  const set = (patch: Partial<typeof f>) => { setSaved(false); setF(prev => ({ ...prev, ...patch })); };

  const next: CapConfig = {
    ...initial,
    cap: Math.round(num(f.cap) * M),
    minSalary: Math.round(num(f.minSalary) * M),
    taxiCapHit: Math.round(num(f.taxi) * M),
    salaryStep: Math.round(num(f.step) * M),
    irShare: num(f.ir) / 100,
    suspensionSeasonEndingShare: num(f.susSeason) / 100,
    suspensionFullSeasonShare: num(f.susFull) / 100,
    slotSalaries: f.slots.map(s => Math.round(num(s) * M)),
    maxYears: num(f.maxYears),
    maxCounters: num(f.counters),
    insultRatio: num(f.insult) / 100,
    opening: {
      weights: f.weights.map(w => num(w) / 100),
      depth: Object.fromEntries(POSITIONS.map(p => [p, num(f.depth[p])])) as Record<Position, number>,
      curve: num(f.curve),
      spikeRatio: num(f.spikeRatio),
      spikeDiscount: num(f.spikeDiscount) / 100,
      fullWeightGames: num(f.fullGames),
      years: num(f.openYears),
      startSeason: num(f.openStart),
      guaranteedShare: num(f.openGuar) / 100,
    },
    ai: { model: f.aiModel.trim(), enabled: f.aiEnabled, maxCallsPerDay: num(f.aiMax) },
    negotiation: {
      ...initial.negotiation,
      weights: { production: num(f.nWeights[0]) / 100, situation: num(f.nWeights[1]) / 100, role: num(f.nWeights[2]) / 100, ageInjury: num(f.nWeights[3]) / 100, capLoyalty: num(f.nWeights[4]) / 100 },
      guaranteeBonus: num(f.guaranteeBonus) / 100,
      guaranteeBonusRange: { min: num(f.gMin) / 100, max: num(f.gMax) / 100 },
      lengthPenalty: num(f.lengthPenalty) / 100,
      maxDiscount: num(f.maxDiscount) / 100,
      closeRatio: num(f.closeRatio) / 100,
      closeBump: num(f.closeBump),
      patience: { min: num(f.patMin), max: num(f.patMax), insult: num(f.patInsult), counter: num(f.patCounter) },
      counterBase: num(f.counterBase) / 100,
      counterPerWillingness: num(f.counterPerW) / 100,
    },
    rookie: {
      ...initial.rookie,
      years: num(f.rookieYears),
      optionFromRank: num(f.optionFrom),
      optionToRank: num(f.optionTo),
      slotScale: f.rookieScale.map(s => ({ first: Math.round(num(s.first) * M), last: Math.round(num(s.last) * M) })),
      guaranteedShare: f.rookieGuar.map(g => num(g) / 100),
    },
    salaryScale: Object.fromEntries(POSITIONS.map(p => [p, { top: Math.round(num(f.scale[p].top) * M), floor: Math.round(num(f.scale[p].floor) * M) }])) as CapConfig['salaryScale'],
  };
  const values = [next.cap, next.minSalary, next.taxiCapHit, Math.max(next.salaryStep, 0) || NaN, next.irShare, next.suspensionSeasonEndingShare, next.suspensionFullSeasonShare, next.maxYears, next.maxCounters, next.insultRatio, ...next.slotSalaries, ...next.opening.weights, ...Object.values(next.opening.depth), next.opening.curve, next.opening.spikeRatio, next.opening.spikeDiscount, next.opening.fullWeightGames, next.opening.years, next.opening.startSeason, next.opening.guaranteedShare, next.rookie.years, next.rookie.optionFromRank, next.rookie.optionToRank, ...next.rookie.slotScale.flatMap(s => [s.first, s.last]), ...next.rookie.guaranteedShare, ...POSITIONS.flatMap(p => [next.salaryScale[p].top, next.salaryScale[p].floor])];
  const nv = next.negotiation;
  const weightSum = f.nWeights.reduce((a, w) => a + num(w), 0);
  const negNums = [...Object.values(nv.weights), nv.guaranteeBonus, nv.guaranteeBonusRange.min, nv.guaranteeBonusRange.max, nv.lengthPenalty, nv.maxDiscount, nv.closeRatio, nv.closeBump, nv.patience.min, nv.patience.max, nv.patience.insult, nv.patience.counter, nv.counterBase, nv.counterPerWillingness, next.ai.maxCallsPerDay];
  const negProblem = negNums.some(v => !Number.isFinite(v) || v < 0) ? 'Every box needs a number.'
    : Math.round(weightSum) !== 100 ? `The five willingness weights add to ${Math.round(weightSum)}%, not 100%.`
    : nv.patience.min > nv.patience.max ? 'Minimum patience is above the maximum.'
    : nv.guaranteeBonusRange.min > nv.guaranteeBonusRange.max ? 'Guarantee value minimum is above the maximum.'
    : !next.ai.model ? 'The model name can\'t be empty.' : '';
  const invalid = values.some(v => !Number.isFinite(v) || v < 0) || !!negProblem;

  return (
    <>
      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.75, mb: 2.5 }}>
        <Field label="Salary cap ($M)" value={f.cap} onChange={cap => set({ cap })} />
        <Field label="Minimum salary ($M)" value={f.minSalary} onChange={minSalary => set({ minSalary })} />
        <Field label="Taxi cap hit ($M)" value={f.taxi} onChange={taxi => set({ taxi })} />
        <Field label="Round salaries to ($M)" value={f.step} onChange={step => set({ step })} hint="0.1 = nearest $100K" />
        <Field label="Max contract years" value={f.maxYears} onChange={maxYears => set({ maxYears })} />
        <Field label="IR cap hit (%)" value={f.ir} onChange={ir => set({ ir })} hint="Share that still counts" />
        <Field label="Suspension: season-ending (%)" value={f.susSeason} onChange={susSeason => set({ susSeason })} />
        <Field label="Suspension: full season+ (%)" value={f.susFull} onChange={susFull => set({ susFull })} />
        <Field label="Insulting offer under (%)" value={f.insult} onChange={insult => set({ insult })} hint="Of the player's ask" />
        <Field label="Max counteroffers" value={f.counters} onChange={counters => set({ counters })} />
      </Card>

      <Box sx={{ fontFamily: font.display, fontSize: 22, mb: 1 }}>DRAFT SLOT SALARIES ($M)</Box>
      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.75, mb: 2.5 }}>
        {f.slots.map((s, i) => <Field key={i} label={`Round ${i + 1}`} value={s} onChange={v => set({ slots: f.slots.map((x, j) => (j === i ? v : x)) })} />)}
      </Card>

      <Box sx={{ fontFamily: font.display, fontSize: 22, mb: 0.5 }}>SALARY SCALE BY POSITION ($M)</Box>
      <Box sx={{ color: color.muted, fontSize: 13, mb: 1 }}>Opening salaries rank players within a position and map the rank onto this range. These are placeholders until you set them.</Box>
      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 1.75 }}>
        {POSITIONS.map(p => (
          <Box key={p} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ fontFamily: font.display, fontSize: 20, width: 40 }}>{p}</Box>
            <Field label="Top" value={f.scale[p].top} onChange={v => set({ scale: { ...f.scale, [p]: { ...f.scale[p], top: v } } })} />
            <Field label="Floor" value={f.scale[p].floor} onChange={v => set({ scale: { ...f.scale, [p]: { ...f.scale[p], floor: v } } })} />
          </Box>
        ))}
      </Card>

      <Box sx={{ fontFamily: font.display, fontSize: 22, mt: 2.5, mb: 0.5 }}>OPENING SALARY PRICING</Box>
      <Box sx={{ color: color.muted, fontSize: 13, mb: 1 }}>Weights run from the most recent season back. Depth is how many players at a position are paid above the floor. A higher curve pays the top few much more than the rest.</Box>
      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.75 }}>
        {f.weights.map((w, i) => <Field key={i} label={`Weight ${i === 0 ? 'last season' : `${i + 1} seasons ago`} (%)`} value={w} onChange={v => set({ weights: f.weights.map((x, j) => (j === i ? v : x)) })} />)}
        <Field label="Curve" value={f.curve} onChange={curve => set({ curve })} hint="1 = straight line" />
        <Field label="Spike ratio" value={f.spikeRatio} onChange={spikeRatio => set({ spikeRatio })} hint="x his other seasons" />
        <Field label="Spike discount (%)" value={f.spikeDiscount} onChange={spikeDiscount => set({ spikeDiscount })} />
        <Field label="Games for a full-weight season" value={f.fullGames} onChange={fullGames => set({ fullGames })} hint="Fewer games count in proportion" />
        <Field label="Opening contract years" value={f.openYears} onChange={openYears => set({ openYears })} />
        <Field label="Opening deals start in" value={f.openStart} onChange={openStart => set({ openStart })} hint="Season, e.g. 2027" />
        <Field label="Guaranteed (%)" value={f.openGuar} onChange={openGuar => set({ openGuar })} hint="Of opening total" />
        {POSITIONS.map(p => <Field key={p} label={`${p} depth`} value={f.depth[p]} onChange={v => set({ depth: { ...f.depth, [p]: v } })} />)}
      </Card>

      <Box sx={{ fontFamily: font.display, fontSize: 22, mt: 2.5, mb: 0.5 }}>NEGOTIATION</Box>
      <Box sx={{ color: color.muted, fontSize: 13, mb: 1 }}>How willing a player is, how much he gives back, and what he values in a deal. Percentages unless noted.</Box>
      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.75 }}>
        {['Production & market', 'Team situation', 'Role & usage', 'Age & injury', 'Cap room & loyalty'].map((name, i) => (
          <Field key={name} label={`Weight: ${name} (%)`} value={f.nWeights[i]} onChange={v => set({ nWeights: f.nWeights.map((x, j) => (j === i ? v : x)) })} hint={i === 4 ? `Total ${Math.round(weightSum)}% (needs 100)` : undefined} />
        ))}
        <Field label="Max discount at full willingness (%)" value={f.maxDiscount} onChange={maxDiscount => set({ maxDiscount })} hint="Willing 100 = accepts this far under his ask" />
        <Field label="Close offer line (% of ask)" value={f.closeRatio} onChange={closeRatio => set({ closeRatio })} />
        <Field label="Willingness bump on a close offer" value={f.closeBump} onChange={closeBump => set({ closeBump })} />
        <Field label="Patience at 0 willingness (0-100)" value={f.patMin} onChange={patMin => set({ patMin })} hint="Where he starts if he doesn't want to stay" />
        <Field label="Patience at 100 willingness (0-100)" value={f.patMax} onChange={patMax => set({ patMax })} hint="Where he starts if he is eager" />
        <Field label="Patience lost to an insulting offer" value={f.patInsult} onChange={patInsult => set({ patInsult })} hint="Bigger loss for less willing players" />
        <Field label="Patience lost per counter round" value={f.patCounter} onChange={patCounter => set({ patCounter })} hint="Half this for a close offer" />
        <Field label="Counter: base give-back (%)" value={f.counterBase} onChange={counterBase => set({ counterBase })} hint="Share of the gap he closes" />
        <Field label="Counter: extra per willingness (%)" value={f.counterPerW} onChange={counterPerW => set({ counterPerW })} />
        <Field label="Guarantee value: default (%)" value={f.guaranteeBonus} onChange={guaranteeBonus => set({ guaranteeBonus })} hint="Bonus on salary for fully guaranteed" />
        <Field label="Guarantee value: lowest (%)" value={f.gMin} onChange={gMin => set({ gMin })} hint="Young players" />
        <Field label="Guarantee value: highest (%)" value={f.gMax} onChange={gMax => set({ gMax })} hint="Older or injured players" />
        <Field label="Cost per year off his length (%)" value={f.lengthPenalty} onChange={lengthPenalty => set({ lengthPenalty })} />
      </Card>
      <Box sx={{ fontFamily: font.display, fontSize: 22, mt: 2.5, mb: 0.5 }}>PLAYER VOICE (CLAUDE)</Box>
      <Box sx={{ color: color.muted, fontSize: 13, mb: 1 }}>The engine always decides. Claude only words the reply in the player's voice. When it is off, over the daily limit, or fails, the built-in wording is used.</Box>
      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr auto' }, gap: 1.75, alignItems: 'start' }}>
        <TextField size="small" label="Model" value={f.aiModel} onChange={e => set({ aiModel: e.target.value })} helperText="claude-haiku-5-5 is the cheapest" />
        <Field label="Max replies per day" value={f.aiMax} onChange={aiMax => set({ aiMax })} />
        <Box component="label" sx={{ display: 'flex', gap: 1, alignItems: 'center', fontWeight: 700, pt: 0.75 }}>
          <input type="checkbox" checked={f.aiEnabled} onChange={e => set({ aiEnabled: e.target.checked })} />
          Use Claude
        </Box>
      </Card>

      <Box sx={{ fontFamily: font.display, fontSize: 22, mt: 2.5, mb: 0.5 }}>ROOKIE SCALE ($M)</Box>
      <Box sx={{ color: color.muted, fontSize: 13, mb: 1 }}>Salary for the first and last pick of each round; picks in between step down evenly. First-round picks get a fifth-year option priced at the average of the 3rd to 12th highest salaries at their position.</Box>
      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.75 }}>
        {f.rookieScale.map((s, i) => (
          <Box key={i} sx={{ display: 'grid', gap: 1 }}>
            <Field label={`Round ${i + 1} first pick`} value={s.first} onChange={v => set({ rookieScale: f.rookieScale.map((x, j) => (j === i ? { ...x, first: v } : x)) })} />
            <Field label={`Round ${i + 1} last pick`} value={s.last} onChange={v => set({ rookieScale: f.rookieScale.map((x, j) => (j === i ? { ...x, last: v } : x)) })} />
            <Field label={`Round ${i + 1} guaranteed (%)`} value={f.rookieGuar[i]} onChange={v => set({ rookieGuar: f.rookieGuar.map((x, j) => (j === i ? v : x)) })} />
          </Box>
        ))}
        <Field label="Rookie deal years" value={f.rookieYears} onChange={rookieYears => set({ rookieYears })} />
        <Field label="Option: first salary rank averaged" value={f.optionFrom} onChange={optionFrom => set({ optionFrom })} />
        <Field label="Option: last salary rank averaged" value={f.optionTo} onChange={optionTo => set({ optionTo })} />
      </Card>

      <Box sx={{ mt: 2.5, display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
        <Pill variant="primary" disabled={invalid || save.isPending} onClick={() => save.mutate(next, { onSuccess: () => setSaved(true) })}>{save.isPending ? 'Saving…' : 'Save settings'}</Pill>
        {saved && <Box sx={{ fontWeight: 800 }}>Saved.</Box>}
        {invalid && <Box sx={{ color: color.red, fontWeight: 700 }}>{negProblem || 'Every box needs a number.'}</Box>}
      </Box>
      {save.error && <ErrorState error={save.error} title="Could not save" />}
    </>
  );
}

export default function AdminCapSettings() {
  const { config, isLoading, error } = useCapLeague();
  if (isLoading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  return (
    <>
      <AdminPageHeader title="CAP SETTINGS" sub="Every number the rules engine uses lives here, so the league can tune them without code changes." />
      <CapTabs />
      <SettingsForm initial={config} />
    </>
  );
}
