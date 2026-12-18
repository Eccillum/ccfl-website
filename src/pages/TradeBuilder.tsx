import CapNav from '../features/cap/CapNav';
import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useAuth } from '../auth/AuthContext';
import { useCapLeague, type CapTeam, type RosterPlayer } from '../features/cap/useCapLeague';
import { useLeaguePicks, pickLabel, type Pick } from '../features/cap/useTeamPicks';
import { annualSalary, canRestructure, formatMoney, maxRestructureBonus, unamortizedBonus, yearsLeft } from '../lib/cap/engine';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, ErrorState, Loading, Pill, Tag, TeamAvatar } from '../ui';

/** What the receiving team pays: the salary, without the bonus share that stays behind as the sender's dead money. */
const incomingHit = (p: RosterPlayer, season: number) =>
  p.contract ? annualSalary(p.contract) - (p.contract.restructures ?? []).filter(r => r.season === season).reduce((a, r) => a + r.bonus, 0) : 0;

function PlayerPick({ p, on, toggle, season }: { p: RosterPlayer; on: boolean; toggle: () => void; season: number }) {
  return (
    <Box component="button" type="button" onClick={toggle} aria-pressed={on} sx={{ all: 'unset', cursor: 'pointer', boxSizing: 'border-box', display: 'grid', gridTemplateColumns: '22px minmax(0,1fr) auto', gap: 1, alignItems: 'center', px: 1.25, py: 0.9, borderRadius: '12px', background: on ? color.card : color.row, border: `2px solid ${on ? color.green : 'transparent'}`, '&:hover': { background: color.card } }}>
      <Box sx={{ width: 18, height: 18, borderRadius: '4px', border: `2px solid ${on ? color.green : color.muted}`, background: on ? color.green : 'transparent', color: color.ground, fontSize: 12, lineHeight: '14px', textAlign: 'center', fontWeight: 900 }}>{on ? '✓' : ''}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</Box>
        <Box sx={{ color: color.muted, fontSize: 11, fontWeight: 700 }}>{p.position} · {p.contract ? `${yearsLeft(p.contract, season)} yr left` : ''}</Box>
      </Box>
      <Box sx={{ fontWeight: 800 }}>{formatMoney(p.hit)}</Box>
    </Box>
  );
}

function Side({ title, team, players, picked, setPicked, season, picks, pickedPicks, setPickedPicks, nameOf }: { title: string; team: CapTeam; players: RosterPlayer[]; picked: Set<string>; setPicked: (s: Set<string>) => void; season: number; picks: Pick[]; pickedPicks: Set<string>; setPickedPicks: (s: Set<string>) => void; nameOf: (id: number) => string }) {
  return (
    <Card tone="card2" flat>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <TeamAvatar team={team.team} size={28} />
        <Box sx={{ fontFamily: font.display, fontSize: 18, textTransform: 'uppercase' }}>{title}</Box>
      </Box>
      <Box sx={{ display: 'grid', gap: '5px', maxHeight: 420, overflowY: 'auto', pr: 0.5 }}>
        {players.map(p => (
          <PlayerPick key={p.id} season={season} p={p} on={picked.has(p.id)} toggle={() => { const n = new Set(picked); if (n.has(p.id)) n.delete(p.id); else n.add(p.id); setPicked(n); }} />
        ))}
        {players.length === 0 && <Box sx={{ color: color.muted }}>No contracts on this roster yet.</Box>}
      </Box>
      <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: color.muted, mt: 1.5, mb: 0.75 }}>DRAFT PICKS</Box>
      <Box sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {picks.map(k => {
          const on = pickedPicks.has(k.id);
          return (
            <Box key={k.id} component="button" type="button" aria-pressed={on} onClick={() => { const n = new Set(pickedPicks); if (n.has(k.id)) n.delete(k.id); else n.add(k.id); setPickedPicks(n); }} sx={{ all: 'unset', cursor: 'pointer', boxSizing: 'border-box', px: 1.1, py: 0.5, borderRadius: '12px', fontSize: 13, fontWeight: 800, background: on ? color.card : color.row, border: `2px solid ${on ? color.green : 'transparent'}`, '&:hover': { background: color.card } }}>
              {pickLabel(k, k.from === team.team.rosterId ? undefined : nameOf(k.from))}
            </Box>
          );
        })}
        {picks.length === 0 && <Box sx={{ color: color.muted }}>No picks owned.</Box>}
      </Box>
    </Card>
  );
}

function Outcome({ name, before, after, cap }: { name: string; before: number; after: number; cap: number }) {
  const over = after > cap;
  return (
    <Card tone="card2" flat sx={{ borderColor: over ? color.red : undefined }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Box sx={{ fontFamily: font.display, fontSize: 18, textTransform: 'uppercase' }}>{name}</Box>
        <Tag tone={over ? 'red' : 'green'}>{over ? `Over by ${formatMoney(after - cap)}` : 'Fits under the cap'}</Tag>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mt: 1.25 }}>
        <Box><Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted }}>CAP USED</Box><Box sx={{ fontSize: 15 }}><span style={{ color: color.muted }}>{formatMoney(before)} → </span><b>{formatMoney(after)}</b></Box></Box>
        <Box><Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted }}>CAP ROOM</Box><Box sx={{ fontSize: 15 }}><span style={{ color: color.muted }}>{formatMoney(cap - before)} → </span><b style={{ color: over ? color.redText : color.green }}>{formatMoney(cap - after)}</b></Box></Box>
      </Box>
    </Card>
  );
}

/** Build a trade, see both teams' cap afterwards, and what you could move around if you can't afford it. */
export default function TradeBuilder() {
  const { team } = useAuth();
  const { teams, config, season, isLoading, error } = useCapLeague();
  const [partnerId, setPartnerId] = useState('');
  const [send, setSend] = useState(new Set<string>());
  const [get, setGet] = useState(new Set<string>());
  const [sendPicks, setSendPicks] = useState(new Set<string>());
  const [getPicks, setGetPicks] = useState(new Set<string>());
  const { picks } = useLeaguePicks(teams.map(t => t.team.rosterId));
  const nameOf = (id: number) => teams.find(t => t.team.rosterId === id)?.team.short ?? `Team ${id}`;

  const mine = teams.find(t => t.team.rosterId === team?.rosterId);
  const others = teams.filter(t => t.team.rosterId !== team?.rosterId);
  const partner = others.find(t => t.team.id === partnerId);

  const calc = useMemo(() => {
    if (!mine || !partner) return null;
    const out = mine.players.filter(p => send.has(p.id) && p.contract);
    const inn = partner.players.filter(p => get.has(p.id) && p.contract);
    const mineAfter = mine.used - out.reduce((a, p) => a + p.hit, 0) + out.reduce((a, p) => a + unamortizedBonus(p.contract!, season), 0) + inn.reduce((a, p) => a + incomingHit(p, season), 0);
    const partnerAfter = partner.used - inn.reduce((a, p) => a + p.hit, 0) + inn.reduce((a, p) => a + unamortizedBonus(p.contract!, season), 0) + out.reduce((a, p) => a + incomingHit(p, season), 0);
    const short = mineAfter - config.cap;
    // Ways to find room on your side: restructures (frees this season's cap) and the biggest hits you aren't already sending.
    const restructures = mine.players
      .filter(p => p.contract && !send.has(p.id) && canRestructure(p.contract, season))
      .map(p => ({ p, save: maxRestructureBonus(p.contract!, season) - Math.round(maxRestructureBonus(p.contract!, season) / yearsLeft(p.contract!, season)) }))
      .filter(x => x.save > 0)
      .sort((a, b) => b.save - a.save);
    const movable = mine.players.filter(p => p.contract && !send.has(p.id)).sort((a, b) => b.hit - a.hit).slice(0, 4);
    return { out, inn, mineAfter, partnerAfter, short, restructures, movable };
  }, [mine, partner, send, get, season, config.cap]);

  if (!team) return <EmptyState>Your account isn&apos;t linked to a team yet.</EmptyState>;
  if (isLoading) return <Loading label="Loading every roster" />;
  if (error) return <ErrorState error={error} />;
  if (!mine) return <EmptyState>Your team wasn&apos;t found in this season&apos;s league.</EmptyState>;

  const reset = (id: string) => { setPartnerId(id); setSend(new Set()); setGet(new Set()); setSendPicks(new Set()); setGetPicks(new Set()); };
  const withC = (t: CapTeam) => t.players.filter(p => p.contract).sort((a, b) => b.hit - a.hit);

  return (
    <>
      <DisplayTitle accent="green" size={52}>Trade builder</DisplayTitle>
      <CapNav />
      <Card sx={{ mb: 2.5, lineHeight: 1.55 }}>
        Pick a team, tick who goes each way. Planner only: make the trade in Sleeper.
      </Card>
      <TextField select fullWidth label="Trade with" value={partnerId} onChange={e => reset(e.target.value)} sx={{ mb: 2.5 }}>
        {others.map(t => <MenuItem key={t.team.id} value={t.team.id}>{t.team.name} · room {formatMoney(t.room)}</MenuItem>)}
      </TextField>

      {!partner || !calc ? <EmptyState>Choose a team to start building.</EmptyState> : (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5 }}>
            <Side title="You send" team={mine} players={withC(mine)} picked={send} setPicked={setSend} season={season} picks={picks.filter(k => k.owner === mine.team.rosterId)} pickedPicks={sendPicks} setPickedPicks={setSendPicks} nameOf={nameOf} />
            <Side title={`${partner.team.short} sends`} team={partner} players={withC(partner)} picked={get} setPicked={setGet} season={season} picks={picks.filter(k => k.owner === partner.team.rosterId)} pickedPicks={getPicks} setPickedPicks={setGetPicks} nameOf={nameOf} />
          </Box>

          {(calc.out.length > 0 || calc.inn.length > 0 || sendPicks.size > 0 || getPicks.size > 0) && (
            <Card tone="card2" flat sx={{ mt: 2 }}>
              <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: color.muted, mb: 1 }}>THE TRADE</Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                {[
                  { title: 'You send', players: calc.out, picked: picks.filter(k => sendPicks.has(k.id)) },
                  { title: `${partner.team.short} sends`, players: calc.inn, picked: picks.filter(k => getPicks.has(k.id)) },
                ].map(side => (
                  <Box key={side.title}>
                    <Box sx={{ fontFamily: font.display, fontSize: 16, textTransform: 'uppercase', mb: 0.5 }}>{side.title}</Box>
                    {side.players.map(p => <Box key={p.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, py: '2px' }}><span>{p.name}</span><b>{formatMoney(p.hit)}</b></Box>)}
                    {side.picked.map(k => <Box key={k.id} sx={{ py: '2px', fontWeight: 700 }}>{pickLabel(k)}</Box>)}
                    {side.players.length === 0 && side.picked.length === 0 && <Box sx={{ color: color.muted }}>Nothing yet</Box>}
                  </Box>
                ))}
              </Box>
            </Card>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5, mt: 2 }}>
            <Outcome name="You after the trade" before={mine.used} after={calc.mineAfter} cap={config.cap} />
            <Outcome name={`${partner.team.short} after the trade`} before={partner.used} after={calc.partnerAfter} cap={config.cap} />
          </Box>

          {calc.short > 0 && (
            <Card sx={{ mt: 2 }}>
              <Box sx={{ fontFamily: font.display, fontSize: 22, mb: 0.5 }}>YOU NEED {formatMoney(calc.short)} MORE ROOM</Box>
              <Box sx={{ color: color.muted, lineHeight: 1.5, mb: 1.25 }}>Ways to find it before this works:</Box>
              {calc.restructures.length > 0 && (
                <Box sx={{ mb: 1.25 }}>
                  <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: color.muted, mb: 0.5 }}>RESTRUCTURE (FREES ROOM NOW, COSTS LATER)</Box>
                  {calc.restructures.slice(0, 4).map(x => <Box key={x.p.id} sx={{ display: 'flex', justifyContent: 'space-between', py: '2px' }}><span>{x.p.name}</span><b style={{ color: color.green }}>up to {formatMoney(x.save)}</b></Box>)}
                  <Box sx={{ mt: 0.75 }}><Pill size="sm" to="/my-team/restructure">Open restructure</Pill></Box>
                </Box>
              )}
              <Box>
                <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: color.muted, mb: 0.5 }}>OR ADD A BIG CONTRACT TO WHAT YOU SEND</Box>
                {calc.movable.map(p => <Box key={p.id} sx={{ display: 'flex', justifyContent: 'space-between', py: '2px' }}><span>{p.name}</span><b>{formatMoney(p.hit)}</b></Box>)}
              </Box>
            </Card>
          )}
          {calc.partnerAfter > config.cap && <Box sx={{ mt: 2 }}><EmptyState>{partner.team.short} would be over the cap by {formatMoney(calc.partnerAfter - config.cap)}. Take back more salary or send less.</EmptyState></Box>}
        </>
      )}
    </>
  );
}
