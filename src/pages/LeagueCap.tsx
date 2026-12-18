import CapNav from '../features/cap/CapNav';
import { useState } from 'react';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { SortBar } from '../features/cap/ContractSort';
import { useContractSort } from '../features/cap/useContractSort';
import { useCapLeague, type CapTeam, type RosterPlayer } from '../features/cap/useCapLeague';
import { annualSalary, formatMoney, unamortizedBonus, yearsToGo } from '../lib/cap/engine';
import { color, font } from '../theme/tokens';
import { Card, DataHead, DataRow, DisplayTitle, EmptyState, ErrorState, Loading, Tag, TeamAvatar } from '../ui';

const COLS = '28px minmax(0,1.6fr) 1fr 1fr 70px';
// Phones drop the contracts count and the Over tag (room already turns red) so team names have room.
const COLS_NARROW = '22px minmax(0,1fr) 70px 70px';

function TeamRoster({ t, season, cfg }: { t: CapTeam; season: number; cfg: ReturnType<typeof useCapLeague>['config'] }) {
  const sorter = useContractSort<RosterPlayer>(season, p => p, { key: 'hit', dir: 'desc' });
  const rows = sorter.apply(t.players.filter(p => p.contract));
  const dead = t.players.reduce((a, p) => a + (p.contract ? unamortizedBonus(p.contract, season) : 0), 0);
  return (
    <Box sx={{ background: color.card2, borderRadius: '12px', p: 1.5, mt: 0.75 }}>
      {rows.length === 0 ? <Box sx={{ color: color.muted }}>No contracts entered for this team yet.</Box> : (
        <Box sx={{ display: 'grid', gap: '4px' }}>
          <SortBar sort={sorter.sort} toggle={sorter.toggle} keys={['perYear', 'yearsLeft', 'hit']} />
          {rows.map(p => (
            <Box key={p.id} sx={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) 44px 80px 56px 80px', gap: 1, alignItems: 'center', fontSize: 13, py: '3px' }}>
              <Box sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</Box>
              <Box sx={{ color: color.muted, fontWeight: 700 }}>{p.position}</Box>
              <Box>{formatMoney(annualSalary(p.contract!))}/yr</Box>
              <Box sx={{ color: color.muted }}>{yearsToGo(p.contract!, season)} yr</Box>
              <Box sx={{ fontWeight: 800, textAlign: 'right' }}>{formatMoney(p.hit)}</Box>
            </Box>
          ))}
        </Box>
      )}
      <Box sx={{ mt: 1, pt: 1, borderTop: `1px solid ${color.line}`, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, fontSize: 12, color: color.muted, fontWeight: 700 }}>
        <span>Cap {formatMoney(cfg.cap)}</span>
        {dead > 0 && <span>Restructure bonus still owed {formatMoney(dead)}</span>}
        <span>{t.irCount} IR · {t.taxiCount} taxi</span>
      </Box>
    </Box>
  );
}

/** Every team's cap at a glance, like Over The Cap: used, room and a click-through to each roster's contracts. */
export default function LeagueCap() {
  const { teams, config, season, isLoading, error } = useCapLeague();
  const [open, setOpen] = useState<string | null>(null);
  const narrow = useMediaQuery('(max-width:599.95px)');
  if (isLoading) return <Loading label="Adding up every team's cap" />;
  if (error) return <ErrorState error={error} />;
  const sorted = [...teams].sort((a, b) => b.room - a.room);
  return (
    <>
      <DisplayTitle accent="green" size={52}>League cap</DisplayTitle>
      <CapNav />
      {sorted.length === 0 ? <EmptyState>No teams loaded yet.</EmptyState> : (
        <Card>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5, color: color.muted, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            <span>{season} cap · {formatMoney(config.cap)} per team</span>
          </Box>
          <DataHead cols={narrow ? COLS_NARROW : COLS} labels={narrow ? ['#', 'Team', 'Used', 'Room'] : ['#', 'Team', 'Cap used', 'Cap room', 'Contracts']} />
          <Box sx={{ display: 'grid', gap: '6px', mt: 0.5 }}>
            {sorted.map((t, i) => (
              <Box key={t.team.id}>
                <Box component="button" type="button" aria-expanded={open === t.team.id} onClick={() => setOpen(open === t.team.id ? null : t.team.id)} sx={{ all: 'unset', display: 'block', width: '100%', cursor: 'pointer', boxSizing: 'border-box' }}>
                  <DataRow cols={narrow ? COLS_NARROW : COLS}>
                    <Box sx={{ fontFamily: font.display, color: color.gold }}>{i + 1}</Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                      <TeamAvatar team={t.team} size={30} />
                      <Box sx={{ fontFamily: font.display, fontSize: 16, textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.team.short}</Box>
                      {t.over && !narrow && <Tag tone="red">Over</Tag>}
                    </Box>
                    <Box sx={{ fontWeight: 700 }}>{formatMoney(t.used)}</Box>
                    <Box sx={{ fontWeight: 800, color: t.room < 0 ? color.redText : color.green }}>{formatMoney(t.room)}</Box>
                    {!narrow && <Box sx={{ color: color.muted }}>{t.withContract}/{t.players.length}</Box>}
                  </DataRow>
                </Box>
                {open === t.team.id && <TeamRoster t={t} season={season} cfg={config} />}
              </Box>
            ))}
          </Box>
        </Card>
      )}
    </>
  );
}
