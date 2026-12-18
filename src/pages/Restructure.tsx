import CapNav from '../features/cap/CapNav';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { restructurePlayer } from '../features/cap/restructureApi';
import { useCapLeague, type RosterPlayer } from '../features/cap/useCapLeague';
import { canRestructure, formatMoney, maxRestructureBonus, restructured, salaryInSeason, yearsLeft } from '../lib/cap/engine';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, ErrorState, Loading, Pill, Tag, useConfirm } from '../ui';

const STEP = 100_000;

function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <Box sx={{ textAlign: 'center' }}>
      <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase' }}>{label}</Box>
      <Box sx={{ fontFamily: font.display, fontSize: 24, color: tone }}>{value}</Box>
    </Box>
  );
}

function Tile({ label, value, note, tone }: { label: string; value: string; note: string; tone?: string }) {
  return (
    <Box sx={{ background: color.card2, border: `2px solid ${color.line}`, borderRadius: '12px', px: 1.5, py: 1.5, textAlign: 'center' }}>
      <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', color: color.muted, textTransform: 'uppercase' }}>{label}</Box>
      <Box sx={{ fontFamily: font.display, fontSize: { xs: 30, sm: 40 }, lineHeight: 1.1, color: tone }}>{value}</Box>
      <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 700, mt: 0.25 }}>{note}</Box>
    </Box>
  );
}

function Editor({ p, season, room, onDone }: { p: RosterPlayer; season: number; room: number; onDone: () => void }) {
  const c = p.contract!;
  const max = maxRestructureBonus(c, season);
  const n = yearsLeft(c, season);
  const [bonus, setBonus] = useState(Math.max(STEP, Math.floor(max / 2 / STEP) * STEP));
  const confirm = useConfirm();
  const run = useMutation({ mutationFn: () => restructurePlayer(p.id, bonus), onSuccess: onDone });
  const after = restructured(c, season, bonus);
  const freed = salaryInSeason(c, season) - salaryInSeason(after, season);
  const perLater = Math.round(bonus / n);
  const go = () => void confirm({ message: `Restructure ${p.name}? This season's cap hit drops by ${formatMoney(freed)} and each later season rises by ${formatMoney(perLater)}. You can only do this once this season.`, confirmLabel: 'Restructure' }).then(ok => { if (ok) run.mutate(); });
  const seasons = Array.from({ length: n }, (_, i) => season + i);
  const peak = Math.max(...seasons.map(y => Math.max(salaryInSeason(c, y), salaryInSeason(after, y))));

  return (
    <Card>
      <Box sx={{ fontFamily: font.display, fontSize: 28, lineHeight: 1.1 }}>{p.name}</Box>
      <Box sx={{ color: color.muted, fontSize: 13, fontWeight: 700, mb: 2 }}>{p.position} · {n} seasons left · cap hit {formatMoney(p.hit)}</Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 13, color: color.muted }}>
        <span>CONVERT TO BONUS</span><span>MAX {formatMoney(max)}</span>
      </Box>
      <Box sx={{ fontFamily: font.display, fontSize: 40, lineHeight: 1.1 }}>{formatMoney(bonus)}</Box>
      <Slider value={bonus} min={STEP} max={Math.max(max, STEP * 2)} step={STEP} onChange={(_, v) => setBonus(v as number)} aria-label="Bonus to convert" sx={{ color: color.green, mb: 1 }} />

      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1, py: 1.5, borderTop: `1px solid ${color.line}`, borderBottom: `1px solid ${color.line}`, mb: 2 }}>
        <Stat label="Frees this year" value={formatMoney(freed)} tone={color.green} />
        <Stat label="Added later / yr" value={formatMoney(perLater)} tone={color.redText} />
        <Stat label="Your room" value={formatMoney(room + freed)} />
      </Box>

      <Box sx={{ display: 'grid', gap: 1.1 }}>
        {seasons.map(y => {
          const b = salaryInSeason(c, y);
          const a = salaryInSeason(after, y);
          return (
            <Box key={y} sx={{ display: 'grid', gridTemplateColumns: '46px 1fr 74px', gap: 1.25, alignItems: 'center', fontSize: 13 }}>
              <Box sx={{ fontFamily: font.display, color: color.gold }}>{y}</Box>
              <Box sx={{ position: 'relative', height: 16, borderRadius: '12px', background: color.row, overflow: 'hidden' }}>
                <Box sx={{ position: 'absolute', inset: 0, width: `${(b / peak) * 100}%`, background: color.muted, opacity: 0.4 }} />
                <Box sx={{ position: 'absolute', inset: 0, width: `${(a / peak) * 100}%`, background: a <= b ? color.green : color.red, opacity: 0.85, borderRadius: '12px' }} />
              </Box>
              <Box sx={{ fontWeight: 800, textAlign: 'right' }}>{formatMoney(a)}</Box>
            </Box>
          );
        })}
        <Box sx={{ fontSize: 11, color: color.muted }}>Grey is the current hit, colour is after the restructure.</Box>
      </Box>

      <Box sx={{ mt: 2, fontSize: 13, color: color.muted, lineHeight: 1.5 }}>
        The bonus counts as guaranteed: if he is cut or traded, what has not been charged yet stays on your cap as dead money.
      </Box>
      <Box sx={{ mt: 2 }}>
        <Pill variant="primary" onClick={go} disabled={run.isPending}>{run.isPending ? 'Restructuring…' : `Restructure ${formatMoney(bonus)}`}</Pill>
      </Box>
      {run.error && <Box sx={{ mt: 1.5 }}><ErrorState error={run.error} title="Couldn't restructure" /></Box>}
    </Card>
  );
}

/** Lower this season's cap hit by spreading part of a salary over the seasons the player has left. */
export default function Restructure() {
  const { team } = useAuth();
  const qc = useQueryClient();
  const { teams, config, season, isLoading, error } = useCapLeague(team?.rosterId);
  const [sel, setSel] = useState<string | null>(null);
  if (!team) return <EmptyState>Your account isn&apos;t linked to a team yet.</EmptyState>;
  if (isLoading) return <Loading label="Loading your contracts" />;
  if (error) return <ErrorState error={error} />;
  const t = teams[0];
  if (!t) return <EmptyState>Your team wasn&apos;t found.</EmptyState>;
  const withC = t.players.filter(p => p.contract);
  const eligible = withC.filter(p => canRestructure(p.contract!, season)).sort((a, b) => b.hit - a.hit);
  const done = withC.filter(p => (p.contract!.restructures ?? []).some(r => r.season === season));
  const open = config.negotiation.window !== 'closed';
  const chosen = eligible.find(p => p.id === sel) ?? eligible[0];

  return (
    <>
      <DisplayTitle accent="green" size={52}>Restructure</DisplayTitle>
      <CapNav />

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 1.25, mb: 2.5 }}>
        <Tile label="Cap room" value={formatMoney(t.room)} note={t.room < 0 ? 'Over the cap. Restructure to get back under.' : 'Space to work with right now'} tone={t.room < 0 ? color.redText : color.green} />
        <Tile label="Can restructure" value={String(eligible.length)} note={eligible.length === 1 ? 'contract is eligible' : 'contracts are eligible'} tone={color.gold} />
        <Tile label="Already done" value={String(done.length)} note={done.length === 0 ? 'none used this season' : `used this ${season} season`} />
      </Box>

      {!open && <Box sx={{ mb: 2 }}><EmptyState>The contract window is closed right now.</EmptyState></Box>}
      {open && (eligible.length === 0 ? <EmptyState>No contracts on your team are eligible to restructure.</EmptyState> : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '320px minmax(0,1fr)' }, gap: 2, alignItems: 'start' }}>
          <Box sx={{ display: 'grid', gap: '6px', order: { xs: 2, md: 1 } }}>
            {eligible.map(p => {
              const on = chosen?.id === p.id;
              return (
                <Box key={p.id} component="button" type="button" onClick={() => setSel(p.id)} aria-pressed={on} sx={{ all: 'unset', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 1, borderRadius: '12px', background: on ? color.card : color.row, border: `2px solid ${on ? color.green : 'transparent'}`, '&:hover': { background: color.card } }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</Box>
                    <Box sx={{ color: color.muted, fontSize: 11, fontWeight: 700 }}>{p.position} · {yearsLeft(p.contract!, season)} yr left</Box>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Box sx={{ fontWeight: 800 }}>{formatMoney(p.hit)}</Box>
                    <Box sx={{ color: color.green, fontSize: 11, fontWeight: 800 }}>up to {formatMoney(maxRestructureBonus(p.contract!, season))}</Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
          <Box sx={{ order: { xs: 1, md: 2 } }}>
            {chosen && <Editor key={chosen.id} p={chosen} season={season} room={t.room} onDone={() => { setSel(null); void qc.invalidateQueries({ queryKey: ['cap', 'contracts'] }); }} />}
          </Box>
        </Box>
      ))}

      {done.length > 0 && (
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Box sx={{ fontFamily: font.display, fontSize: 20, mb: 1 }}>DONE THIS SEASON</Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>{done.map(p => <Tag key={p.id} tone="green">{p.name}</Tag>)}</Box>
        </Box>
      )}
    </>
  );
}
