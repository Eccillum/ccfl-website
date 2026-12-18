import { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useParams } from 'react-router-dom';
import { CapStat, Metric, PlayerChips, PlayerRowCard } from '../../features/cap/CapUI';
import { capGrid } from '../../features/cap/layout';
import { useContractMutations } from '../../features/cap/store';
import { useCapLeague, type RosterPlayer } from '../../features/cap/useCapLeague';
import { SortBar } from '../../features/cap/ContractSort';
import { useContractSort } from '../../features/cap/useContractSort';
import { usePlayerHistory } from '../../features/cap/usePlayerHistory';
import { annualSalary, formatMoney, M, usageLabel, usageRate, yearsToGo, type CapConfig, type Contract, type Usage } from '../../lib/cap/engine';
import { record } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, ErrorState, Loading, Pill, Tag, TeamAvatar, useConfirm } from '../../ui';

const SLOT_LABEL = { starter: 'Starter', bench: 'Bench', ir: 'IR', taxi: 'Taxi' } as const;
const SLOT_TONE = { starter: 'green', bench: 'cream', ir: 'gold', taxi: 'blue' } as const;
const input = { '& input': { py: '6px', px: '8px', fontSize: 13 } };

function ContractEditor({ p, rosterId, season }: { p: RosterPlayer; rosterId: number; season: number }) {
  const confirm = useConfirm();
  const { save, remove } = useContractMutations();
  const c = p.contract;
  const [total, setTotal] = useState(c ? String(c.total / M) : '');
  const [years, setYears] = useState(c ? String(c.years) : '');
  const [guar, setGuar] = useState(c ? String(c.guaranteed / M) : '');
  const t = Number(total), y = Number(years), g = Number(guar || 0);
  const invalid = !(t > 0) || !Number.isInteger(y) || y < 1 || y > 5 || g < 0 || g > t;
  const dirty = !c || t * M !== c.total || y !== c.years || g * M !== c.guaranteed;
  const busy = save.isPending || remove.isPending;
  const next: Contract = { playerId: p.id, rosterId, startSeason: c?.startSeason ?? season, years: y, total: Math.round(t * M), guaranteed: Math.round(g * M), source: 'manual' };

  return (
    <>
      <Metric label="Total $M" width={84}>
        <TextField size="small" placeholder="$M" value={total} onChange={e => setTotal(e.target.value)} sx={{ ...input, width: 84 }} slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': `${p.name} total salary in millions` } }} />
      </Metric>
      <Metric label="Years" width={56}>
        <TextField size="small" placeholder="yrs" value={years} onChange={e => setYears(e.target.value)} sx={{ ...input, width: 56 }} slotProps={{ htmlInput: { inputMode: 'numeric', 'aria-label': `${p.name} contract years` } }} />
      </Metric>
      <Metric label="Guar. $M" width={84}>
        <TextField size="small" placeholder="$M" value={guar} onChange={e => setGuar(e.target.value)} sx={{ ...input, width: 84 }} slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': `${p.name} guaranteed in millions` } }} />
      </Metric>
      <Metric label="Cap hit" width={70}>
        <Box>{c ? formatMoney(p.hit) : '—'}{c && p.status !== 'active' && <Box component="span" sx={{ display: 'block', fontSize: 11, color: color.muted, lineHeight: 1 }}>{p.slot === 'ir' ? '75% IR' : 'taxi flat'}</Box>}</Box>
      </Metric>
      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', minHeight: 28, alignSelf: 'flex-end' }}>
        <Pill size="sm" variant="primary" disabled={busy || invalid || !dirty} onClick={() => save.mutate(next)}>Save</Pill>
        {c && <Pill size="sm" variant="danger" disabled={busy} onClick={() => { void confirm({ message: `Remove ${p.name}'s contract?`, confirmLabel: 'Remove', danger: true }).then(ok => { if (ok) remove.mutate(p.id); }); }}>×</Pill>}
      </Box>
    </>
  );
}

export default function AdminCapTeam() {
  const { rosterId } = useParams();
  const { teams, config, season, isLoading, error } = useCapLeague();
  const history = usePlayerHistory(config.opening.weights.length);
  const sorter = useContractSort<RosterPlayer>(season, p => p, { key: 'hit', dir: 'desc' });
  if (isLoading) return <Loading label="Loading roster from Sleeper" />;
  if (error) return <ErrorState error={error} />;
  const t = teams.find(x => String(x.team.rosterId) === rosterId);
  if (!t) return <EmptyState>That team doesn&apos;t exist. <Pill size="sm" to="/admin/cap">Back to cap</Pill></EmptyState>;

  return (
    <>
      <AdminPageHeader
        title={t.team.name}
        sub={`${t.team.division} · ${record(t.team)}${t.team.user ? ` · @${t.team.user.username ?? t.team.user.display_name}` : ''}`}
        actions={<Pill size="sm" to="/admin/cap">All teams</Pill>}
      />
      <Box sx={capGrid()}>
        <CapStat label="Cap used" value={formatMoney(t.used)} sub={`of ${formatMoney(config.cap)}`} />
        <CapStat label="Cap room" value={<span style={{ color: t.room < 0 ? color.redText : undefined }}>{formatMoney(t.room)}</span>} />
        <CapStat label="Contracts" value={`${t.withContract} / ${t.players.length}`} />
        <CapStat label="IR · Taxi" value={`${t.irCount} · ${t.taxiCount}`} sub="IR slots: 3" />
      </Box>
      <Card sx={{ mt: 3 }}>
        <Box sx={{ color: color.muted, fontSize: 13, mb: 1.5 }}>
          Roster, ages and injury designations are live from Sleeper. Enter total salary, years and guaranteed money; the cap hit follows the Sleeper slot (IR 75%, taxi flat).
        </Box>
        <SortBar sort={sorter.sort} toggle={sorter.toggle} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {sorter.apply(t.players).map(p => (
            <PlayerRow key={`${p.id}-${p.contract?.total ?? 0}-${p.contract?.years ?? 0}-${p.contract?.guaranteed ?? 0}`} p={p} rosterId={t.team.rosterId} season={season} config={config} usage={history.usage.get(p.id)} />
          ))}
        </Box>
      </Card>
    </>
  );
}

function PlayerRow({ p, rosterId, season, config, usage }: { p: RosterPlayer; rosterId: number; season: number; config: CapConfig; usage?: Array<Usage | null> }) {
  const rate = usage ? usageRate(usage, config) : null;
  const label = usageLabel(rate);
  return (
    <PlayerRowCard
      identity={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <TeamAvatar team={{ name: p.name, avatarUrl: p.avatarUrl }} size={42} radius="50%" />
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ fontFamily: font.display, fontSize: 17, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</Box>
            <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{p.position} · {p.nflTeam ?? 'FA'}{p.age != null && ` · Age ${p.age}`}</Box>
            <PlayerChips injury={p.injury} rookie={p.rookie} usage={label && rate !== null ? { label, pct: Math.round(rate * 100) } : null} />
          </Box>
        </Box>
      }
    >
      <Metric label="Roster" width={58} center><Tag tone={SLOT_TONE[p.slot]}>{SLOT_LABEL[p.slot]}</Tag></Metric>
      <Metric label="Per year" width={76}>
        <Box>
          {p.contract ? formatMoney(annualSalary(p.contract)) : '—'}
          {p.contract && <Box component="span" sx={{ display: 'block', fontSize: 11, color: color.muted, lineHeight: 1 }}>{yearsToGo(p.contract, season)} yr left</Box>}
        </Box>
      </Metric>
      <ContractEditor p={p} rosterId={rosterId} season={season} />
    </PlayerRowCard>
  );
}
