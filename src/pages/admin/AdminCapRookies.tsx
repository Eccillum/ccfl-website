import Box from '@mui/material/Box';
import { CapStat, Metric, PlayerChips, PlayerRowCard } from '../../features/cap/CapUI';
import { capGrid } from '../../features/cap/layout';
import { useContractMutations } from '../../features/cap/store';
import { SortBar } from '../../features/cap/ContractSort';
import { useContractSort } from '../../features/cap/useContractSort';
import { useCapLeague, type CapTeam, type RosterPlayer } from '../../features/cap/useCapLeague';
import { annualSalary, declineOption, exerciseOption, fifthYearPrice, formatMoney, optionDue, rookieSlotSalary, yearsLeft } from '../../lib/cap/engine';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, EmptyState, ErrorState, Loading, Tag, TeamAvatar, Pill } from '../../ui';
import { CapTabs } from './AdminCap';

export default function AdminCapRookies() {
  const { teams, config, season, isLoading, error } = useCapLeague();
  const { save } = useContractMutations();
  const sorter = useContractSort<{ t: CapTeam; p: RosterPlayer }>(season, x => x.p);
  if (isLoading) return <Loading label="Loading rosters and draft history from Sleeper" />;
  if (error) return <ErrorState error={error} />;

  const all = teams.flatMap(t => t.players.map(p => ({ t, p })));
  const rookies = all.filter(({ p }) => p.rookie).sort((a, b) => b.p.rookie!.draftSeason - a.p.rookie!.draftSeason || a.p.rookie!.overall - b.p.rookie!.overall);
  // Option price = average of the top N yearly salaries at his position, across every contract in the league.
  const priceFor = (position: string) =>
    fifthYearPrice(all.filter(({ p }) => p.position === position && p.contract).map(({ p }) => annualSalary(p.contract!)), config);
  const due = rookies.filter(({ p }) => p.contract && optionDue(p.contract, season));

  return (
    <>
      <AdminPageHeader title="ROOKIES" sub="Rookie contracts follow the slot scale for each draft round and pick. First-round picks get a fifth-year option, decided in the final year of the deal." />
      <CapTabs />
      <Box sx={capGrid()}>
        <CapStat label="Rookie contracts" value={rookies.length} sub="From the league draft" />
        <CapStat label="Fifth-year options due" value={due.length} sub="First-rounders, final year" />
        <CapStat label="Rookie deal length" value={`${config.rookie.years} yrs`} />
        <CapStat label="Option price basis" value={`${config.rookie.optionFromRank} to ${config.rookie.optionToRank}`} sub="Avg of those salaries at position" />
      </Box>
      <Card sx={{ mt: 3 }}>
        <SortBar sort={sorter.sort} toggle={sorter.toggle} keys={['perYear', 'yearsLeft']} />
        {rookies.length === 0 ? <EmptyState>No rookies found on rosters.</EmptyState> : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {sorter.apply(rookies).map(({ t, p }) => {
              const r = p.rookie!;
              const c = p.contract;
              const isDue = c ? optionDue(c, season) : false;
              const price = priceFor(String(p.position));
              return (
                <PlayerRowCard
                  key={p.id}
                  identity={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                      <TeamAvatar team={{ name: p.name, avatarUrl: p.avatarUrl }} size={38} radius="50%" />
                      <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ fontFamily: font.display, fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</Box>
                        <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{p.position} · {t.team.short}</Box>
                        <PlayerChips injury={p.injury} rookie={r} />
                      </Box>
                    </Box>
                  }
                >
                  <Metric label="Slot / yr" width={70}>{formatMoney(c ? annualSalary(c) : rookieSlotSalary(r.round, r.pick, config))}</Metric>
                  <Metric label="Left" width={44}>{c ? yearsLeft(c, season) : '—'}</Metric>
                  <Metric label="Roster" width={58}>{p.slot === 'taxi' ? <Tag tone="blue">Taxi</Tag> : <Tag tone="cream">Active</Tag>}</Metric>
                  <Metric label="Fifth-year option" width={170}>
                    {r.round !== 1 ? <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 600 }}>Not eligible</Box>
                      : !c ? <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 600 }}>Apply contract first</Box>
                      : c.rookie?.option === 'exercised' ? <Tag tone="green">Exercised</Tag>
                      : c.rookie?.option === 'declined' ? <Tag tone="red">Declined</Tag>
                      : isDue ? (
                        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', flexWrap: 'wrap' }}>
                          <b>{formatMoney(price)}</b>
                          <Pill size="sm" variant="primary" disabled={save.isPending} onClick={() => save.mutate(exerciseOption(c, price))}>Exercise</Pill>
                          <Pill size="sm" disabled={save.isPending} onClick={() => save.mutate(declineOption(c))}>Decline</Pill>
                        </Box>
                      ) : <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 600 }}>Decided in final year</Box>}
                  </Metric>
                </PlayerRowCard>
              );
            })}
          </Box>
        )}
      </Card>
    </>
  );
}
