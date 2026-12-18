import { useState } from 'react';
import Box from '@mui/material/Box';
import { useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { assessPlayer } from '../features/cap/assessment';
import { MeterStat, PlayerChips } from '../features/cap/CapUI';
import RefreshMarket from '../features/cap/RefreshMarket';
import MoneyField from '../features/cap/MoneyField';
import { capGrid } from '../features/cap/layout';
import { nflNameStyle } from '../features/cap/nflTheme';
import { useTeamContext } from '../features/cap/useTeamContext';
import { useFifthYearOption, useNegotiation, useNegotiationActions, useOffers, type NegotiationDoc, type OfferReply } from '../features/cap/negotiations';
import { useCapLeague } from '../features/cap/useCapLeague';
import { useMarket } from '../features/cap/useMarket';
import {
  annualSalary,
  capHit,
  negotiationPrefs,
  formatMoney,
  M,
  optionDue,
  startingPatience,
  usageLabel,
  usageRate,
  validateOffer,
  yearsLeft,
  type Offer,
} from '../lib/cap/engine';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, ErrorState, Loading, Pill, SectionTitle, Tag, TeamAvatar } from '../ui';

const pct = (n: number) => `${Math.round(n * 100)}%`;
const RESULT_TONE = { accept: 'green', 'accepted-counter': 'green', counter: 'gold', reject: 'red', ended: 'red' } as const;
const RESULT_LABEL = { accept: 'Accepted', 'accepted-counter': 'Counter accepted', counter: 'Counter', reject: 'Rejected', ended: 'Talks ended' } as const;

/** One player's contract negotiation: his profile and usage, his ask, and the numeric offer form. */
export default function ContractNegotiation() {
  const { playerId = '' } = useParams();
  const { team: link } = useAuth();
  if (!link) return <EmptyState>Your account isn&apos;t linked to a Sleeper team yet. <Pill size="sm" to="/my-team">Back to contracts</Pill></EmptyState>;
  return <Room playerId={playerId} rosterId={link.rosterId} />;
}

function Room({ playerId, rosterId }: { playerId: string; rosterId: number }) {
  const { isCommissioner } = useAuth();
  const { teams, config, season, isLoading, error } = useCapLeague(rosterId);
  const market = useMarket();
  const teamCtx = useTeamContext(rosterId);
  const negQ = useNegotiation(playerId);
  const offersQ = useOffers(playerId, rosterId);
  const actions = useNegotiationActions(playerId);

  const t = teams[0];
  const p = t?.players.find(x => x.id === playerId);
  const priced = market.priced.get(playerId);
  const ask = priced?.salary ?? 0;
  const rate = usageRate(market.history.usage.get(playerId) ?? [], config);

  const [years, setYears] = useState('2');
  const [total, setTotal] = useState('');
  const [guar, setGuar] = useState('');
  const [message, setMessage] = useState<{ tone: 'green' | 'gold' | 'red'; text: string }>();

  if (isLoading || market.isLoading || negQ.isLoading || offersQ.isLoading) return <Loading label="Loading the negotiation" />;
  if (market.missing) return <EmptyState>Player pricing hasn&apos;t been generated yet.{isCommissioner ? <Box sx={{ mt: 1.5 }}><RefreshMarket /></Box> : ' Ask the commissioner.'}</EmptyState>;
  if (error) return <ErrorState error={error} />;
  if (!t || !p || !p.contract) return <EmptyState>That player isn&apos;t on your roster with a contract. <Pill size="sm" to="/my-team">Back to contracts</Pill></EmptyState>;

  const c = p.contract;
  const canNegotiate = config.negotiation.window === 'all' || (config.negotiation.window === 'commissioner' && isCommissioner);
  const assessment = assessPlayer({
    position: String(p.position), age: p.age, injury: p.injury,
    positionRank: priced?.rank ?? null, overallRank: market.overall.get(playerId) ?? null,
    ask, usage: rate,
    team: { name: t.team.name, wins: t.team.wins, losses: t.team.losses, ties: t.team.ties },
    capRoom: t.room, history: market.teams?.[String(rosterId)], context: teamCtx,
    positionMates: t.players.filter(x => x.id !== playerId && x.position === p.position && x.slot !== 'ir' && x.slot !== 'taxi').length,
  }, config);
  const prefs = negotiationPrefs(p.age, p.injury, config);
  const willingness = assessment.willingness;
  const fresh: NegotiationDoc = {
    playerId, rosterId, season,
    status: 'open', ask,
    startPatience: startingPatience(willingness, config),
    patienceLeft: startingPatience(willingness, config),
    countersUsed: 0,
    willingness,
  };
  const n = negQ.data ?? fresh;
  const offers = offersQ.data ?? [];
  const finalYear = yearsLeft(c, season) === 1;
  const mood = n.willingness >= 70 ? 'Eager' : n.willingness >= 40 ? 'Warm' : 'Cold';
  const scaleTop = config.salaryScale[p.position as keyof typeof config.salaryScale]?.top ?? ask * 2;

  const offer: Offer = { years: Number(years), total: Math.round(Number(total) * M), guaranteed: Math.round(Number(guar || 0) * M) };
  const check = validateOffer(offer, t.room + capHit(c, p.status, config), config.minSalary, scaleTop, config);
  const formOk = Number(total) > 0 && check.ok;
  const open = n.status === 'open' && canNegotiate;

  const describe = (d: OfferReply, o: Offer): { tone: 'green' | 'gold' | 'red'; text: string } => {
    const yearly = formatMoney(o.total / o.years);
    const head = `"${d.line}"`;
    const left = `Patience is now ${d.state.patienceLeft}.`;
    if (d.result === 'accept') return { tone: 'green', text: head };
    if (d.result === 'counter') return { tone: 'gold', text: `${head} His counter: ${d.counter!.years} yrs, ${formatMoney(d.counter!.total)}, ${formatMoney(d.counter!.guaranteed)} guaranteed (you offered ${yearly} a year). ${left}` };
    if (d.result === 'reject') return { tone: 'red', text: `${head} He loses patience. ${left}` };
    return { tone: 'red', text: `${head} Talks are over. He goes to the draft pool unless the commissioner reopens them.` };
  };

  const submit = () => {
    setMessage(undefined);
    actions.submit.mutate(offer, { onSuccess: reply => setMessage(describe(reply, offer)) });
  };

  const counter = n.lastCounter;
  const rookie = p.rookie;
  const lastSeasons = market.history.points.get(playerId) ?? [];
  const label = usageLabel(rate);

  return (
    <>
      <Box sx={{ mb: 2 }}><Pill size="sm" to="/my-team">&larr; Contracts</Pill></Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3, flexWrap: 'wrap', mb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
          <TeamAvatar team={{ name: p.name, avatarUrl: p.avatarUrl }} size={84} radius="50%" />
          <Box sx={{ minWidth: 0 }}>
            <DisplayTitle accent="green" size={44} align="left" sx={{ m: 0, ...nflNameStyle(p.nflTeam) }}>{p.name}</DisplayTitle>
            <Box sx={{ color: color.muted, fontWeight: 700, mt: 0.5 }}>{p.position} · {p.nflTeam ?? 'FA'}{p.age != null && ` · Age ${p.age}`} · {t.team.name}</Box>
            <PlayerChips injury={p.injury} rookie={rookie} usage={label && rate !== null ? { label, pct: Math.round(rate * 100) } : null} note={optionDue(c, season) ? 'Option due' : undefined} />
          </Box>
        </Box>
        <Card tone="card2" flat sx={{ flex: '0 1 380px', minWidth: 260 }}>
          <Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.12em', mb: 1 }}>CURRENT CONTRACT</Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5 }}>
            {([['Per year', formatMoney(annualSalary(c))], ['Years left', String(yearsLeft(c, season))], ['Guaranteed', formatMoney(c.guaranteed)]] as const).map(([l, v]) => (
              <Box key={l}><Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{l}</Box><Box sx={{ fontFamily: font.display, fontSize: 22 }}>{v}</Box></Box>
            ))}
          </Box>
          {!finalYear && <Box sx={{ color: color.muted, fontSize: 12, mt: 1 }}>Not in its final year, so this is an early extension.</Box>}
        </Card>
      </Box>

      <Box sx={capGrid(2)}>
        <MeterStat label="Willingness" value={n.willingness} tone={n.willingness >= 70 ? 'green' : n.willingness >= 40 ? 'gold' : 'red'} sub={mood} />
        <MeterStat label="Patience" value={n.patienceLeft} tone={n.patienceLeft >= 60 ? 'green' : n.patienceLeft >= 30 ? 'gold' : 'red'} sub={n.patienceLeft >= 60 ? 'Plenty' : n.patienceLeft >= 30 ? 'Wearing thin' : 'Nearly out'} />
      </Box>

      <Card sx={{ display: 'grid', gap: 1.75, mt: 2.5 }}>
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          {market.history.seasons.map((s, i) => <Box key={s}><Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.12em' }}>{s} PTS</Box><Box sx={{ fontFamily: font.display, fontSize: 24 }}>{lastSeasons[i] != null ? Math.round(lastSeasons[i]!) : '—'}</Box></Box>)}
          <Box><Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.12em' }}>POSITION RANK</Box><Box sx={{ fontFamily: font.display, fontSize: 24 }}>{priced?.rank ? `${p.position}${priced.rank}` : '—'}</Box></Box>
          <Box><Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.12em' }}>STARTED</Box><Box sx={{ fontFamily: font.display, fontSize: 24 }}>{rate !== null ? pct(rate) : '—'}</Box></Box>
          {rookie && <Box><Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.12em' }}>DRAFTED</Box><Box sx={{ fontFamily: font.display, fontSize: 24 }}>{rookie.draftSeason} R{rookie.round}.{String(rookie.pick).padStart(2, '0')}</Box></Box>}
        </Box>
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
          <Tag tone="blue">Wants about {prefs.preferredYears} years</Tag>
          <Tag tone={prefs.guaranteeWeight >= 0.15 ? 'gold' : 'cream'}>{prefs.guaranteeWeight >= 0.15 ? 'Values guaranteed money' : 'Cares most about the yearly number'}</Tag>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <Box>
            <Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.12em', mb: 0.5 }}>WHAT HE LIKES</Box>
            {assessment.likes.length ? assessment.likes.map(x => <Box key={x} sx={{ display: 'flex', gap: 0.75, py: '3px', fontSize: 13 }}><span style={{ color: color.green }}>+</span>{x}</Box>) : <Box sx={{ color: color.muted, fontSize: 13 }}>Nothing stands out.</Box>}
          </Box>
          <Box>
            <Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.12em', mb: 0.5 }}>WHAT HE DOESN&apos;T</Box>
            {assessment.dislikes.length ? assessment.dislikes.map(x => <Box key={x} sx={{ display: 'flex', gap: 0.75, py: '3px', fontSize: 13 }}><span style={{ color: color.redText }}>−</span>{x}</Box>) : <Box sx={{ color: color.muted, fontSize: 13 }}>No complaints.</Box>}
          </Box>
        </Box>
      </Card>

      {optionDue(c, season) && canNegotiate && <FifthYearOption playerId={playerId} years={c.years} />}

      <SectionTitle>Your offer</SectionTitle>
      <Card sx={{ display: 'grid', gap: 1.75 }}>
        {!canNegotiate && <Box sx={{ color: color.gold, fontWeight: 700 }}>The negotiation window isn&apos;t open to you right now.</Box>}
        {n.status === 'signed' && <Box sx={{ color: color.green, fontWeight: 800 }}>Signed. Start a new negotiation from the commissioner tools to reopen it.</Box>}
        {n.status === 'ended' && <Box sx={{ color: color.redText, fontWeight: 800 }}>Talks have ended.</Box>}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
          <MoneyField label="Years" value={years} onChange={setYears} step={1} min={1} max={config.maxYears} decimals={0} disabled={!open} />
          <MoneyField label="Total salary ($M)" value={total} onChange={setTotal} step={0.1} min={0} max={500} disabled={!open} />
          <MoneyField label="Guaranteed ($M)" value={guar} onChange={setGuar} step={0.1} min={0} max={500} disabled={!open} />
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', fontWeight: 800, alignItems: 'center' }}>
          <span>Per year {offer.total > 0 ? formatMoney(offer.total / offer.years) : '—'}</span>
          <span style={{ color: color.muted }}>Cap room after: {formatMoney(t.room + capHit(c, p.status, config) - (offer.total > 0 ? offer.total / offer.years : 0))}</span>
        </Box>
        {!check.ok && Number(total) > 0 && <Box sx={{ color: color.redText, fontSize: 13, fontWeight: 700 }}>{check.reasons.join(' ')}</Box>}
        <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
          <Pill variant="primary" disabled={!open || !formOk || actions.submit.isPending} onClick={submit}>{actions.submit.isPending ? 'Sending…' : 'Send offer'}</Pill>
          {counter && open && (
            <Pill disabled={actions.acceptCounter.isPending} onClick={() => actions.acceptCounter.mutate(undefined, { onSuccess: () => setMessage({ tone: 'green', text: 'You accepted his counter.' }) })}>
              Accept counter: {formatMoney(counter.total / counter.years)} × {counter.years} yrs
            </Pill>
          )}
        </Box>
        {message && <Box role="status" sx={{ color: color[message.tone], fontWeight: 700, lineHeight: 1.5 }}>{message.text}</Box>}
        {(actions.submit.error ?? actions.acceptCounter.error) && <ErrorState error={actions.submit.error ?? actions.acceptCounter.error} title="That didn't go through" />}
      </Card>

      {offers.length > 0 && (
        <>
          <SectionTitle>Offer history</SectionTitle>
          <Card sx={{ display: 'grid', gap: '6px' }}>
            {offers.map(o => (
              <Box key={o.id} sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', background: color.row, borderRadius: '12px', px: 1.5, py: 1 }}>
                <Tag tone={o.side === 'owner' ? 'blue' : 'cream'}>{o.side === 'owner' ? 'You' : 'Him'}</Tag>
                <b>{formatMoney(o.offer.total / o.offer.years)}/yr</b>
                <span>{o.offer.years} yrs · {formatMoney(o.offer.total)} · {formatMoney(o.offer.guaranteed)} guaranteed</span>
                {o.side === 'owner' && <Tag tone={RESULT_TONE[o.result]}>{RESULT_LABEL[o.result]}</Tag>}
              </Box>
            ))}
          </Card>
        </>
      )}

      {isCommissioner && (
        <Box sx={{ mt: 3, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <Tag tone="gold">Commissioner</Tag>
          <Pill size="sm" to={`/admin/cap/team/${rosterId}`}>Edit contract directly</Pill>
          <Pill size="sm" onClick={() => { setMessage(undefined); actions.start.mutate({ ...fresh, ask }); }} disabled={actions.start.isPending}>Reset negotiation</Pill>
        </Box>
      )}
    </>
  );
}

/** First-round rookies in the final year of their deal: exercise adds one fully guaranteed year at a set price, or decline. */
function FifthYearOption({ playerId, years }: { playerId: string; years: number }) {
  const o = useFifthYearOption(playerId, true);
  const busy = o.exercise.isPending || o.decline.isPending;
  const err = o.quote.error ?? o.exercise.error ?? o.decline.error;
  return (
    <>
      <SectionTitle>Fifth-year option</SectionTitle>
      <Card sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ flex: '1 1 240px' }}>
          <Box sx={{ fontFamily: font.display, fontSize: 24 }}>{o.quote.data ? `${formatMoney(o.quote.data.price)} a year` : 'Loading price…'}</Box>
          <Box sx={{ color: color.muted, fontSize: 13 }}>Adds a {years + 1}th year, fully guaranteed. The price is the average of the 3rd to 12th highest salaries at his position.</Box>
        </Box>
        <Pill variant="primary" disabled={busy || !o.quote.data?.due} onClick={() => o.exercise.mutate()}>{o.exercise.isPending ? 'Exercising…' : 'Exercise option'}</Pill>
        <Pill disabled={busy || !o.quote.data?.due} onClick={() => o.decline.mutate()}>Decline</Pill>
        {err && <Box sx={{ flexBasis: '100%' }}><ErrorState error={err} title="That didn't go through" /></Box>}
      </Card>
    </>
  );
}
