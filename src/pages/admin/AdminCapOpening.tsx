import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import { CapStat, Metric, PlayerChips, PlayerRowCard } from '../../features/cap/CapUI';
import { capGrid } from '../../features/cap/layout';
import { useContractMutations } from '../../features/cap/store';
import { useCapLeague } from '../../features/cap/useCapLeague';
import { usePlayerHistory } from '../../features/cap/usePlayerHistory';
import { formatMoney, openingSalaries, rookieContract, rookieSlotSalary, usageLabel, usageRate, type Contract, type Position } from '../../lib/cap/engine';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, ErrorState, Loading, Pill, Tag, TeamAvatar, useConfirm } from '../../ui';
import { CapTabs } from './AdminCap';

export default function AdminCapOpening() {
  const confirm = useConfirm();
  const { teams, config, isLoading, error } = useCapLeague();
  const history = usePlayerHistory(config.opening.weights.length);
  const { saveMany } = useContractMutations();
  const [rosterId, setRosterId] = useState<number | 'all'>('all');
  const [done, setDone] = useState<string>();

  const priced = useMemo(() => {
    const inputs = teams.flatMap(t => t.players).filter(p => ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'].includes(String(p.position)))
      .map(p => ({ playerId: p.id, position: p.position as Position, seasonPoints: history.points.get(p.id) ?? history.seasons.map(() => null), seasonGames: history.games.get(p.id) }));
    return new Map(openingSalaries(inputs, config).map(p => [p.playerId, p]));
  }, [teams, history.points, history.games, history.seasons, config]);

  if (isLoading) return <Loading label="Loading rosters from Sleeper" />;
  if (history.isLoading) return <Loading label={`Loading ${history.seasons.length} seasons of results (${history.progress})`} />;
  if (error) return <ErrorState error={error} />;

  // What each team's payroll would be if every opening salary were applied, to help tune the scale.
  // Rookies are paid the slot for their draft pick, everyone else the calculated salary.
  const salaryOf = (p: (typeof teams)[number]['players'][number]) => (p.rookie ? rookieSlotSalary(p.rookie.round, p.rookie.pick, config) : (priced.get(p.id)?.salary ?? 0));
  const payrolls = teams.map(t => t.players.reduce((a, p) => a + salaryOf(p), 0));
  const avg = payrolls.reduce((a, b) => a + b, 0) / Math.max(1, payrolls.length);
  const shown = teams.filter(t => rosterId === 'all' || t.team.rosterId === rosterId);
  // Players with no contract, plus ones the calculator set earlier (so changing the scale can re-price them).
  // Contracts typed in by hand are never touched. Contracts saved before the hand-entry marker existed count as the calculator's.
  const unset = shown.flatMap(t => t.players.filter(p => !p.contract || p.contract.source !== 'manual').map(p => ({ t, p })));
  const fresh = unset.filter(({ p }) => !p.contract).length;

  const apply = () => {
    const contracts: Contract[] = unset.map(({ t, p }) => {
      if (p.rookie) return rookieContract(t.team.rosterId, p.id, p.rookie, config);
      const salary = priced.get(p.id)!.salary;
      const total = salary * config.opening.years;
      return { playerId: p.id, rosterId: t.team.rosterId, startSeason: config.opening.startSeason, years: config.opening.years, total, guaranteed: Math.round(total * config.opening.guaranteedShare), source: 'opening' };
    });
    saveMany.mutate(contracts, { onSuccess: () => setDone(`Applied ${contracts.length} opening contracts.`) });
  };

  return (
    <>
      <AdminPageHeader title="OPENING CONTRACTS" sub={`Rookies are paid the draft slot for their round and pick. Everyone else is priced from ${history.seasons.join(', ')} (weights ${config.opening.weights.map(w => `${Math.round(w * 100)}%`).join(' / ')}), ranked within his position, then mapped onto the salary scale in Cap settings.`} />
      <CapTabs />
      <Box sx={capGrid()}>
        <CapStat label="Average payroll" value={formatMoney(avg)} sub={`cap ${formatMoney(config.cap)}`} />
        <CapStat label="Lowest" value={formatMoney(Math.min(...payrolls))} />
        <CapStat label="Highest" value={formatMoney(Math.max(...payrolls))} />
        <CapStat label="No history" value={[...priced.values()].filter(p => p.score === null).length} sub="Priced at the minimum" />
      </Box>
      <Box sx={{ color: color.muted, fontSize: 13, mt: 1.5 }}>
        Payrolls are totals of every rostered player at his opening salary. If they sit far from the cap, adjust the scale, depth and curve in Cap settings and watch these numbers move before applying.
      </Box>

      <Box role="group" aria-label="Team" sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', my: 2.5 }}>
        <Pill size="sm" active={rosterId === 'all'} onClick={() => setRosterId('all')}>All teams</Pill>
        {teams.map(t => <Pill key={t.team.rosterId} size="sm" active={rosterId === t.team.rosterId} onClick={() => setRosterId(t.team.rosterId)}>{t.team.short}</Pill>)}
      </Box>

      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
        <Pill variant="primary" disabled={!unset.length || saveMany.isPending} onClick={() => { setDone(undefined); if (unset.length === fresh) apply(); else void confirm({ message: `Re-price ${unset.length - fresh} existing contracts with the current settings? Hand-entered contracts are kept.`, confirmLabel: 'Re-price' }).then(ok => { if (ok) apply(); }); }}>
          {saveMany.isPending ? 'Applying…' : fresh === unset.length ? `Apply to ${unset.length} player${unset.length === 1 ? '' : 's'}` : `Apply / re-price ${unset.length} players`}
        </Pill>
        <Box sx={{ fontSize: 13, color: color.muted }}>{config.opening.years}-year deals starting in {config.opening.startSeason}, {Math.round(config.opening.guaranteedShare * 100)}% guaranteed. Re-applying re-prices opening contracts; contracts you entered by hand are never overwritten.</Box>
        {done && <Box sx={{ fontWeight: 800 }}>{done}</Box>}
      </Box>
      {saveMany.error && <ErrorState error={saveMany.error} title="Could not apply" />}

      <Card>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {shown.flatMap(t => t.players.map(p => ({ t, p }))).sort((a, b) => salaryOf(b.p) - salaryOf(a.p)).map(({ t, p }) => {
            const r = priced.get(p.id);
            const pts = history.points.get(p.id) ?? [];
            const u = usageRate(history.usage.get(p.id) ?? [], config);
            const label = usageLabel(u);
            return (
              <PlayerRowCard
                key={p.id}
                identity={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                    <TeamAvatar team={{ name: p.name, avatarUrl: p.avatarUrl }} size={38} radius="50%" />
                    <Box sx={{ minWidth: 0 }}>
                      <Box sx={{ fontFamily: font.display, fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</Box>
                      <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{p.position}{p.age != null && ` · Age ${p.age}`}{rosterId === 'all' && ` · ${t.team.short}`}</Box>
                      <PlayerChips injury={p.injury} rookie={p.rookie} usage={label && u !== null ? { label, pct: Math.round(u * 100) } : null} />
                    </Box>
                  </Box>
                }
              >
                {history.seasons.map((season, i) => <Metric key={season} label={`${season} pts`} width={58}>{pts[i] != null ? Math.round(pts[i]!) : '—'}</Metric>)}
                <Metric label="Pts/game" width={48}>{r?.score != null ? r.score.toFixed(1) : '—'}</Metric>
                <Metric label="Pos rank" width={56}>{r?.rank ?? '—'}</Metric>
                <Metric label="Opening / yr" width={92}>
                  <Box>{formatMoney(salaryOf(p))}{p.rookie ? <Box component="span" sx={{ display: 'block', fontSize: 11, color: color.blueText, lineHeight: 1 }}>rookie slot</Box> : r?.shortHistory && <Box component="span" sx={{ display: 'block', fontSize: 11, color: color.muted, lineHeight: 1 }}>short history</Box>}</Box>
                </Metric>
                <Metric label="Contract" width={92}>
                  {p.contract ? <Tag tone={p.contract.source === 'manual' ? 'green' : 'blue'}>{formatMoney(p.contract.total / p.contract.years)}/yr{p.contract.source === 'manual' ? ' ✎' : ''}</Tag> : <Tag tone="cream">None</Tag>}
                </Metric>
              </PlayerRowCard>
            );
          })}
        </Box>
      </Card>
    </>
  );
}
