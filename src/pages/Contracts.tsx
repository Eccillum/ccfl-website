import CapNav from '../features/cap/CapNav';
import { useState } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { CapStat, InjuryChip, Metric, PlayerRowCard } from '../features/cap/CapUI';
import { capGrid } from '../features/cap/layout';
import RefreshMarket from '../features/cap/RefreshMarket';
import CapFaq from '../features/cap/CapFaq';
import { SortBar } from '../features/cap/ContractSort';
import { useContractSort } from '../features/cap/useContractSort';
import TeamCapRundown, { DraftPicksCard } from '../features/cap/TeamCapRundown';
import PlayerOverview from '../features/cap/PlayerOverview';
import { useCapLeague, type RosterPlayer } from '../features/cap/useCapLeague';
import { useMarket } from '../features/cap/useMarket';
import { useLeaguePicks } from '../features/cap/useTeamPicks';
import { useCurrentLeague, useLeagueTeams } from '../hooks/useSleeper';
import { setUserTeam } from '../lib/store/collections';
import { annualSalary, formatMoney, notStarted, optionDue, yearsLeft, yearsToGo } from '../lib/cap/engine';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, ErrorState, Loading, Pill, SectionTitle, Tag, TeamAvatar } from '../ui';

const SLOT_LABEL = { starter: 'Starter', bench: 'Bench', ir: 'IR', taxi: 'Taxi' } as const;
const SLOT_TONE = { starter: 'green', bench: 'cream', ir: 'gold', taxi: 'blue' } as const;

/** A manager's own roster and contracts. Read-only for now; the commissioner enters and edits contracts. */
export default function Contracts() {
  const { team: link, isCommissioner } = useAuth();
  if (!link) {
    return (
      <>
        <DisplayTitle accent="green" size={56}>Contracts</DisplayTitle>
        <EmptyState>Your account isn&apos;t linked to a Sleeper team yet. Ask the commissioner to link it.</EmptyState>
        {isCommissioner && <SelfLink />}
      </>
    );
  }
  return <MyContracts rosterId={link.rosterId} sleeperUserId={link.sleeperUserId} />;
}

/** Commissioners can link their own account to a team to preview what managers see. */
function SelfLink() {
  const { user } = useAuth();
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId).data?.teams ?? [];
  const link = useMutation({
    mutationFn: async (rosterId: number) => {
      const t = teams.find(x => x.rosterId === rosterId);
      if (!user?.email || !t?.ownerId) throw new Error('That team has no Sleeper owner to link.');
      await setUserTeam(user.email, { sleeperUserId: t.ownerId, sleeperUsername: t.user?.username ?? t.user?.display_name, rosterId: t.rosterId }, { role: 'commissioner', displayName: user.displayName ?? undefined });
    },
    onSuccess: () => window.location.reload(), // the link is read at sign-in
  });
  return (
    <Card sx={{ mt: 3, display: 'grid', gap: 1.5, maxWidth: 420, mx: 'auto' }}>
      <Box sx={{ color: color.muted, fontSize: 13 }}>You&apos;re a commissioner, so you can link your own account to a team and see exactly what that manager sees.</Box>
      <TextField select size="small" label="Preview as team" value="" onChange={e => link.mutate(Number(e.target.value))} disabled={link.isPending || teams.length === 0}>
        {teams.map(t => <MenuItem key={t.rosterId} value={t.rosterId}>{t.name}{t.user?.username ? ` (@${t.user.username})` : ''}</MenuItem>)}
      </TextField>
      {link.error && <ErrorState error={link.error} title="Could not link" />}
    </Card>
  );
}

function MyContracts({ rosterId, sleeperUserId }: { rosterId: number; sleeperUserId: string }) {
  const { isCommissioner } = useAuth();
  const { teams, config, season, isLoading, error } = useCapLeague(rosterId);
  const market = useMarket();
  const { leagueId } = useCurrentLeague();
  const leagueTeams = useLeagueTeams(leagueId).data?.teams ?? [];
  const { picks } = useLeaguePicks(leagueTeams.map(x => x.rosterId));
  const [openId, setOpenId] = useState<string | null>(null);
  const sorter = useContractSort<RosterPlayer>(season, p => p, { key: 'hit', dir: 'desc' });
  if (isLoading || market.isLoading) return <Loading label="Loading your roster" />;
  if (error) return <ErrorState error={error} />;
  const t = teams[0];
  if (!t) return <EmptyState>Your linked team wasn&apos;t found in this season&apos;s league. Ask the commissioner to relink it.</EmptyState>;
  const moved = t.team.ownerId !== sleeperUserId;
  const canNegotiate = config.negotiation.window === 'all' || (config.negotiation.window === 'commissioner' && isCommissioner);
  const expiring = t.players.filter(p => p.contract && yearsLeft(p.contract, season) === 1);

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'center', mb: 3, flexWrap: 'wrap' }}>
        <TeamAvatar team={t.team} size={64} />
        <DisplayTitle accent="green" size={52} sx={{ m: 0 }}>{t.team.name}</DisplayTitle>
      </Box>
      <CapNav />
      {moved && <Box sx={{ mb: 2 }}><ErrorState title="Check your team link" error="The Sleeper owner of this team doesn't match your linked account. Ask the commissioner to relink it." /></Box>}
      <Box sx={capGrid()}>
        <CapStat label="Salary cap" value={formatMoney(config.cap)} />
        <CapStat label="Cap used" value={formatMoney(t.used)} />
        <CapStat label="Cap room" value={<span style={{ color: t.room < 0 ? color.red : undefined }}>{formatMoney(t.room)}</span>} sub={t.over ? 'Over the cap' : undefined} />
        <CapStat label="Contracts" value={`${t.withContract} / ${t.players.length}`} sub={`${expiring.length} expiring`} />
      </Box>
      {market.missing && <Box sx={{ mt: 2 }}><EmptyState>Player pricing hasn&apos;t been generated yet, so negotiation isn&apos;t ready.{isCommissioner ? <Box sx={{ mt: 1.5 }}><RefreshMarket /></Box> : null}</EmptyState></Box>}
      <TeamCapRundown team={t} config={config} season={season} picks={picks} />
      {t.withContract === 0 && <Box sx={{ mt: 2 }}><EmptyState>The commissioner hasn&apos;t entered contracts for your roster yet.</EmptyState></Box>}

      <SectionTitle>Expiring contracts</SectionTitle>
      <Card>
        {expiring.length === 0 ? <Box sx={{ color: color.muted }}>No contracts are expiring.</Box> : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {expiring.map(p => (
              <PlayerRowCard key={p.id} identity={<Identity p={p} onOpen={() => setOpenId(p.id)} />}>
                <Metric label="Per year" width={80}>{formatMoney(annualSalary(p.contract!))}</Metric>
                {optionDue(p.contract!, season) && <Metric label="5th-year option" width={120}>{canNegotiate ? <Pill size="sm" variant="primary" to={`/contracts/${p.id}`}>Decide option</Pill> : <Tag tone="gold">Option due</Tag>}</Metric>}
                <Metric label="Negotiation" width={170}>{canNegotiate ? <Pill size="sm" variant="primary" to={`/contracts/${p.id}`}>Negotiate</Pill> : <Pill size="sm" disabled>Window closed</Pill>}</Metric>
              </PlayerRowCard>
            ))}
          </Box>
        )}
      </Card>

      <SectionTitle>Roster and contracts</SectionTitle>
      <Card>
        <SortBar sort={sorter.sort} toggle={sorter.toggle} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {sorter.apply(t.players).map(p => (
            <PlayerRowCard key={p.id} identity={<Identity p={p} onOpen={() => setOpenId(p.id)} />}>
              <Metric label="Roster" width={58} center><Tag tone={SLOT_TONE[p.slot]}>{SLOT_LABEL[p.slot]}</Tag></Metric>
              <Metric label="Per year" width={76}>{p.contract ? formatMoney(annualSalary(p.contract)) : '—'}</Metric>
              <Metric label="Years left" width={60}>{p.contract ? yearsToGo(p.contract, season) : '—'}</Metric>
              <Metric label="Total" width={70}>{p.contract ? formatMoney(p.contract.total) : '—'}</Metric>
              <Metric label="Guaranteed" width={80}>{p.contract ? formatMoney(p.contract.guaranteed) : '—'}</Metric>
              <Metric label="Cap hit" width={76}>
                <Box>{p.contract ? formatMoney(p.hit) : '—'}{p.contract && notStarted(p.contract, season) && <Box component="span" sx={{ display: 'block', fontSize: 10, color: color.gold, lineHeight: 1 }}>starts {p.contract.startSeason}</Box>}{p.contract && !notStarted(p.contract, season) && p.status !== 'active' && <Box component="span" sx={{ display: 'block', fontSize: 10, color: color.muted, lineHeight: 1 }}>{p.slot === 'ir' ? '75% IR' : 'taxi flat'}</Box>}</Box>
              </Metric>
            </PlayerRowCard>
          ))}
        </Box>
      </Card>
      <Box sx={{ mt: 2 }}><DraftPicksCard team={t} config={config} season={season} picks={picks} names={new Map(leagueTeams.map(x => [x.rosterId, x.short]))} /></Box>
      <CapFaq />
      <PlayerOverview player={t.players.find(x => x.id === openId) ?? null} team={t} config={config} season={season} market={market} onClose={() => setOpenId(null)} />
    </>
  );
}

function Identity({ p, onOpen }: { p: RosterPlayer; onOpen: () => void }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      <TeamAvatar team={{ name: p.name, avatarUrl: p.avatarUrl }} size={42} radius="50%" />
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
          <Box component="button" type="button" onClick={onOpen} aria-label={`${p.name} overview`} sx={{ all: 'unset', cursor: 'pointer', fontFamily: font.display, fontSize: 17, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', '&:hover': { textDecoration: 'underline' }, '&:focus-visible': { outline: `2px solid ${color.cream}`, outlineOffset: 2 } }}>{p.name}</Box>
          <InjuryChip injury={p.injury} />
        </Box>
        <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{p.position} · {p.nflTeam ?? 'FA'}{p.age != null && ` · Age ${p.age}`}</Box>
      </Box>
    </Box>
  );
}
