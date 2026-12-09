import Box from '@mui/material/Box';
import { useNavigate } from 'react-router-dom';
import { CapStat } from '../../features/cap/CapUI';
import RefreshMarket from '../../features/cap/RefreshMarket';
import { useSaveCapConfig } from '../../features/cap/store';
import { useMarket } from '../../features/cap/useMarket';
import { capGrid } from '../../features/cap/layout';
import { useCapLeague } from '../../features/cap/useCapLeague';
import { formatMoney, salaryInSeason, yearsLeft } from '../../lib/cap/engine';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, DataHead, DataRow, ErrorState, Loading, Pill, Tag, TeamAvatar } from '../../ui';

export const CAP_COLS = 'minmax(0,1.5fr) 56px 90px 90px 90px 100px minmax(80px,1fr)';

export function CapTabs() {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 2.5, flexWrap: 'wrap' }}>
      <Pill size="sm" to="/admin/cap">Teams</Pill>
      <Pill size="sm" to="/admin/cap/opening">Opening contracts</Pill>
      <Pill size="sm" to="/admin/cap/rookies">Rookies</Pill>
      <Pill size="sm" to="/admin/cap/settings">Cap settings</Pill>
    </Box>
  );
}

export default function AdminCap() {
  const { teams, config, season, isLoading, error } = useCapLeague();
  const navigate = useNavigate();
  const saveConfig = useSaveCapConfig();
  const market = useMarket();
  if (isLoading) return <Loading label="Loading rosters from Sleeper" />;
  if (error) return <ErrorState error={error} />;

  const players = teams.flatMap(t => t.players);
  const withContract = players.filter(p => p.contract).length;
  const over = teams.filter(t => t.over);

  return (
    <>
      <AdminPageHeader title="CAP" sub="Rosters, injury designations and avatars load live from Sleeper. Contracts are the numbers you enter here." />
      <CapTabs />
      <Card sx={{ mb: 2.5, display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ fontFamily: font.display, fontSize: 20 }}>NEGOTIATION WINDOW</Box>
        {(['closed', 'commissioner'] as const).map(w => (
          <Pill key={w} size="sm" active={config.negotiation.window === w} disabled={saveConfig.isPending} onClick={() => saveConfig.mutate({ ...config, negotiation: { ...config.negotiation, window: w } })}>
            {w === 'closed' ? 'Closed' : 'Open for commissioners only'}
          </Pill>
        ))}
        <Pill size="sm" active={config.negotiation.window === 'all'} disabled={saveConfig.isPending} onClick={() => saveConfig.mutate({ ...config, negotiation: { ...config.negotiation, window: 'all' } })}>Open for all managers</Pill>
        <Box sx={{ fontSize: 12, color: color.muted, fontWeight: 600, flex: '1 1 260px' }}>
          Decisions are made on the server, so managers can&apos;t change the result. Managers also need the Contracts flag, which only you have today.
        </Box>
        <Box sx={{ flexBasis: '100%' }}><RefreshMarket updatedAt={market.updatedAt} /></Box>
      </Card>
      <Box sx={capGrid()}>
        <CapStat label="League cap" value={formatMoney(config.cap)} />
        <CapStat label="Teams over the cap" value={over.length} sub={over.length ? over.map(t => t.team.short).join(', ') : 'All compliant'} />
        <CapStat label="Contracts entered" value={`${withContract} / ${players.length}`} sub="Players with a salary" />
        <CapStat label="On IR" value={teams.reduce((a, t) => a + t.irCount, 0)} sub="Count at 75%" />
      </Box>

      <Card sx={{ mt: 3 }}>
        <Box sx={{ overflowX: 'auto' }}>
          <Box sx={{ minWidth: 740 }}>
            <DataHead cols={CAP_COLS} labels={['Team', 'Roster', 'Contracts', 'Cap used', 'Cap room', `${season + 1} space`, 'Status']} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {teams.map(t => {
                // Cap left for next season after contracts that run past this one, before re-signings and draft picks.
                const nextRoom = config.cap - t.players.reduce((a, p) => a + (p.contract && yearsLeft(p.contract, season) >= 2 ? salaryInSeason(p.contract, season + 1) : 0), 0);
                const pctUsed = Math.min(100, Math.round((t.used / config.cap) * 100));
                return (
                  <DataRow
                    key={t.team.rosterId}
                    cols={CAP_COLS}
                    role="link"
                    tabIndex={0}
                    onClick={() => navigate(`/admin/cap/team/${t.team.rosterId}`)}
                    onKeyDown={e => { if (e.key === 'Enter') navigate(`/admin/cap/team/${t.team.rosterId}`); }}
                    sx={{ cursor: 'pointer', '&:hover': { outline: `2px solid ${color.line}` } }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                      <TeamAvatar team={t.team} size={34} />
                      <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ fontFamily: font.display, textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.team.name}</Box>
                        <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{t.team.division}</Box>
                      </Box>
                    </Box>
                    <span>{t.players.length}</span>
                    <span>{t.withContract} / {t.players.length}</span>
                    <Box><b>{formatMoney(t.used)}</b>
                      <Box sx={{ height: 4, borderRadius: 2, background: color.card2, mt: 0.5 }}><Box sx={{ width: `${pctUsed}%`, height: '100%', borderRadius: 2, background: t.over ? color.red : color.green }} /></Box>
                    </Box>
                    <b style={{ color: t.room < 0 ? color.red : undefined }}>{formatMoney(t.room)}</b>
                    <b style={{ color: nextRoom < 0 ? color.red : undefined }}>{formatMoney(nextRoom)}</b>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {t.over && <Tag tone="red">Over cap</Tag>}
                      {t.irCount > 0 && <Tag tone="gold">{t.irCount} IR</Tag>}
                      {t.taxiCount > 0 && <Tag tone="blue">{t.taxiCount} taxi</Tag>}
                      {t.withContract < t.players.length && <Tag tone="cream">Needs contracts</Tag>}
                    </Box>
                  </DataRow>
                );
              })}
            </Box>
          </Box>
        </Box>
      </Card>
    </>
  );
}
