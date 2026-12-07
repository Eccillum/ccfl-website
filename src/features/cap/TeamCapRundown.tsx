import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { annualSalary, formatMoney, guaranteedRemaining, rookieSlotSalary, salaryInSeason, yearsLeft, type CapConfig } from '../../lib/cap/engine';
import { color, font } from '../../theme/tokens';
import { Card, SectionTitle } from '../../ui';
import { capGrid } from './layout';
import type { CapTeam } from './useCapLeague';
import type { Pick } from './useTeamPicks';

const Label = ({ children }: { children: ReactNode }) => (
  <Box sx={{ fontSize: 10, fontWeight: 800, color: color.muted, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{children}</Box>
);

function Line({ label, value, note, tone, bold }: { label: string; value: ReactNode; note?: string; tone?: 'red' | 'green'; bold?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: '7px', borderBottom: `1px solid ${color.line}22`, fontWeight: bold ? 800 : 600 }}>
      <Box>
        {label}
        {note && <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 600 }}>{note}</Box>}
      </Box>
      <Box sx={{ fontFamily: bold ? font.display : undefined, fontSize: bold ? 18 : undefined, color: tone ? color[tone] : undefined, whiteSpace: 'nowrap' }}>{value}</Box>
    </Box>
  );
}

/**
 * A manager's cap picture: where this season's cap goes, what relief IR and taxi give, what a cut would cost in
 * dead money, and what is already committed next season. It never forecasts the cap itself, because the cap may
 * not rise from year to year.
 */
export default function TeamCapRundown({ team, config, season, picks = [], names = new Map() }: { team: CapTeam; config: CapConfig; season: number; picks?: Pick[]; names?: Map<number, string> }) {
  const withContract = team.players.filter(p => p.contract);
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

  const bySlot = (slot: string) => sum(withContract.filter(p => p.slot === slot).map(p => p.hit));
  const irRelief = sum(withContract.filter(p => p.slot === 'ir').map(p => salaryInSeason(p.contract!, season) - p.hit));
  const taxiRelief = sum(withContract.filter(p => p.slot === 'taxi').map(p => salaryInSeason(p.contract!, season) - p.hit));

  // Dead money is only created when a player is cut, so there is none until cuts are recorded.
  const deadThisSeason = 0;

  // Next season: only deals that run past this one count. Expiring deals come off the books.
  const continuing = withContract.filter(p => yearsLeft(p.contract!, season) >= 2);
  const nextCommitted = sum(continuing.map(p => annualSalary(p.contract!)));
  const expiring = withContract.filter(p => yearsLeft(p.contract!, season) === 1);
  const comingOff = sum(expiring.map(p => p.hit));

  // The next draft: what each pick costs if you keep the player. The slot isn't known until the order is set, so each pick is a range from the first slot of its round to the last.
  const nextYear = season + 1;
  const myPicks = picks.filter(p => p.season === nextYear && p.owner === team.team.rosterId).sort((a, b) => a.round - b.round);
  const pickCost = (round: number) => ({ hi: rookieSlotSalary(round, 1, config), lo: rookieSlotSalary(round, config.rookie.teams, config) });
  const pickShare = (round: number) => config.rookie.guaranteedShare[Math.min(round, config.rookie.guaranteedShare.length) - 1] ?? 0;
  const picksLo = sum(myPicks.map(p => pickCost(p.round).lo));
  const picksHi = sum(myPicks.map(p => pickCost(p.round).hi));
  const range = (lo: number, hi: number) => (lo === hi ? formatMoney(lo) : `${formatMoney(lo)} to ${formatMoney(hi)}`);

  const guaranteedOwed = sum(withContract.map(p => guaranteedRemaining(p.contract!, season)));
  const cutCosts = withContract
    .map(p => ({ p, dead: guaranteedRemaining(p.contract!, season) }))
    .filter(x => x.dead > 0)
    .sort((a, b) => b.dead - a.dead);
  const cutTotal = sum(cutCosts.map(x => x.dead));

  return (
    <>
      <SectionTitle>Your cap</SectionTitle>
      <Box sx={capGrid()}>
        <Card tone="card2" flat sx={{ textAlign: 'center' }}>
          <Label>Dead money</Label>
          <Box sx={{ fontFamily: font.display, fontSize: 30, my: 0.5 }}>{formatMoney(deadThisSeason)}</Box>
          <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted }}>This season</Box>
        </Card>
        <Card tone="card2" flat sx={{ textAlign: 'center' }}>
          <Label>Guaranteed owed</Label>
          <Box sx={{ fontFamily: font.display, fontSize: 30, my: 0.5 }}>{formatMoney(guaranteedOwed)}</Box>
          <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted }}>If you cut everyone</Box>
        </Card>
        <Card tone="card2" flat sx={{ textAlign: 'center' }}>
          <Label>Next season committed</Label>
          <Box sx={{ fontFamily: font.display, fontSize: 30, my: 0.5 }}>{formatMoney(nextCommitted)}</Box>
          <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted }}>{continuing.length} contract{continuing.length === 1 ? '' : 's'}</Box>
        </Card>
        <Card tone="card2" flat sx={{ textAlign: 'center' }}>
          <Label>Coming off</Label>
          <Box sx={{ fontFamily: font.display, fontSize: 30, my: 0.5 }}>{formatMoney(comingOff)}</Box>
          <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted }}>{expiring.length} expiring</Box>
        </Card>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, mt: 2 }}>
        <Card>
          <Box sx={{ fontFamily: font.display, fontSize: 20, mb: 1 }}>THIS SEASON</Box>
          <Line label="Starters" value={formatMoney(bySlot('starter'))} />
          <Line label="Bench" value={formatMoney(bySlot('bench'))} />
          <Line label="Injured reserve" value={formatMoney(bySlot('ir'))} note={irRelief ? `IR counts ${Math.round(config.irShare * 100)}%, which saves you ${formatMoney(irRelief)}` : undefined} />
          <Line label="Taxi squad" value={formatMoney(bySlot('taxi'))} note={taxiRelief ? `Taxi is a flat ${formatMoney(config.taxiCapHit)} each, which saves you ${formatMoney(taxiRelief)}` : undefined} />
          <Line label="Dead money" value={formatMoney(deadThisSeason)} tone={deadThisSeason > 0 ? 'red' : undefined} note="Created when you cut a player with guaranteed money left" />
          <Line label="Cap used" value={formatMoney(team.used)} bold />
          <Line label="Cap room" value={formatMoney(team.room)} tone={team.room < 0 ? 'red' : 'green'} bold note={`League cap ${formatMoney(config.cap)}`} />
        </Card>

        <Card>
          <Box sx={{ fontFamily: font.display, fontSize: 20, mb: 1 }}>NEXT SEASON</Box>
          <Line label="Already committed" value={formatMoney(nextCommitted)} note="Contracts that run past this season" />
          <Line label="Coming off the books" value={formatMoney(comingOff)} note="Expiring contracts. Re-signing a player puts his new deal back on." />
          <Line label={`${nextYear} draft picks`} value={myPicks.length ? range(picksLo, picksHi) : formatMoney(0)} note={myPicks.length ? `${myPicks.length} pick${myPicks.length === 1 ? '' : 's'} if you sign every rookie` : 'You hold no picks in the next draft'} />
          <Line label="Your open space" value={myPicks.length ? range(config.cap - nextCommitted - picksHi, config.cap - nextCommitted - picksLo) : formatMoney(config.cap - nextCommitted)} bold note="Before any re-signings, at this season's cap, after signing every pick. The cap itself may change." />
        </Card>
      </Box>

      <Card sx={{ mt: 2 }}>
        <Box sx={{ fontFamily: font.display, fontSize: 20, mb: 0.5 }}>{nextYear} DRAFT PICKS</Box>
        <Box sx={{ color: color.muted, fontSize: 13, mb: 1 }}>
          What each pick costs on your cap if you sign the rookie. The exact slot is set by the draft order, so each pick is shown as a range, from the first pick of its round to the last. Rookie deals run {config.rookie.years} years.
        </Box>
        {myPicks.length === 0 ? <Box sx={{ color: color.muted }}>You hold no picks in the {nextYear} draft.</Box> : myPicks.map(p => {
          const c = pickCost(p.round);
          const mine = p.from === team.team.rosterId;
          return <Line key={p.id} label={`Round ${p.round}${mine ? '' : ` (from ${names.get(p.from) ?? 'another team'})`}`} value={`${range(c.lo, c.hi)} a year`} note={`${Math.round(pickShare(p.round) * 100)}% guaranteed · up to ${formatMoney(c.hi * config.rookie.years)} over ${config.rookie.years} years`} />;
        })}
        {myPicks.length > 0 && <Line label="All picks" value={`${range(picksLo, picksHi)} a year`} bold />}
        {picks.some(p => p.season === nextYear && p.from === team.team.rosterId && p.owner !== team.team.rosterId) && (
          <Box sx={{ mt: 1, fontSize: 12, fontWeight: 600, color: color.muted }}>
            Traded away: {picks.filter(p => p.season === nextYear && p.from === team.team.rosterId && p.owner !== team.team.rosterId).sort((a, b) => a.round - b.round).map(p => `round ${p.round} to ${names.get(p.owner) ?? 'another team'}`).join(', ')}
          </Box>
        )}
      </Card>

      <Card sx={{ mt: 2 }}>
        <Box sx={{ fontFamily: font.display, fontSize: 20, mb: 0.5 }}>WHAT A CUT WOULD COST</Box>
        <Box sx={{ color: color.muted, fontSize: 13, mb: 1 }}>
          Cutting a player puts all of his remaining guaranteed money on this season&apos;s cap at once as dead money. The rest of his deal disappears.
        </Box>
        {cutCosts.length === 0 ? (
          <Box sx={{ color: color.muted }}>None of your contracts have guaranteed money left, so cutting anyone is free.</Box>
        ) : (
          <>
            {cutCosts.slice(0, 6).map(({ p, dead }) => (
              <Line key={p.id} label={p.name} value={formatMoney(dead)} tone="red" note={`${formatMoney(annualSalary(p.contract!))} a year · ${yearsLeft(p.contract!, season)} year${yearsLeft(p.contract!, season) === 1 ? '' : 's'} left · you would free ${formatMoney(Math.max(0, p.hit - dead))} of cap room`} />
            ))}
            {cutCosts.length > 6 && <Line label={`${cutCosts.length - 6} more players`} value={formatMoney(cutTotal - sum(cutCosts.slice(0, 6).map(x => x.dead)))} />}
          </>
        )}
      </Card>
    </>
  );
}
