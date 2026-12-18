import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import { useAuth } from '../../auth/AuthContext';
import { annualSalary, formatMoney, notStarted, usageLabel, usageRate, yearsLeft, yearsToGo, type CapConfig } from '../../lib/cap/engine';
import { color, font } from '../../theme/tokens';
import { Pill, Tag, TeamAvatar } from '../../ui';
import { assessPlayer } from './assessment';
import { nflNameStyle } from './nflTheme';
import { useTeamContext } from './useTeamContext';
import { PlayerChips } from './CapUI';
import { useCapLeague, type CapTeam, type RosterPlayer } from './useCapLeague';
import type { useMarket } from './useMarket';

type Props = {
  player: RosterPlayer | null;
  team: CapTeam;
  config: CapConfig;
  season: number;
  market: ReturnType<typeof useMarket>;
  onClose: () => void;
};

const Label = ({ children }: { children: string }) => (
  <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase', mb: '2px' }}>{children}</Box>
);
const Big = ({ children }: { children: React.ReactNode }) => <Box sx={{ fontFamily: font.display, fontSize: 24, lineHeight: 1.1 }}>{children}</Box>;
const Block = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Box sx={{ mt: 2.25 }}>
    <Box sx={{ fontFamily: font.display, fontSize: 18, mb: 1, letterSpacing: '0.04em' }}>{title}</Box>
    {children}
  </Box>
);

/** The three players at his position closest to him in the market rankings, with their contract terms for comparison. */
function SimilarContracts({ player: p, market, season }: { player: RosterPlayer; market: ReturnType<typeof useMarket>; season: number }) {
  const { teams, isLoading } = useCapLeague();
  const myRank = market.priced.get(p.id)?.rank ?? null;
  const mySalary = p.contract ? annualSalary(p.contract) : null;
  const near = teams
    .flatMap(t => t.players.map(x => ({ x, team: t.team.short })))
    .filter(({ x }) => x.id !== p.id && x.position === p.position && x.contract)
    .map(o => {
      const rank = market.priced.get(o.x.id)?.rank ?? null;
      // Closest in position rank when both are ranked; otherwise closest in salary.
      const gap = myRank !== null && rank !== null ? Math.abs(rank - myRank) : Math.abs(annualSalary(o.x.contract!) - (mySalary ?? annualSalary(o.x.contract!))) / 1_000_000 + 1000;
      return { ...o, rank, gap };
    })
    .sort((a, b) => a.gap - b.gap)
    .slice(0, 3);
  return (
    <Block title="SIMILAR CONTRACTS">
      {isLoading ? <Box sx={{ color: color.muted, fontSize: 13 }}>Loading…</Box> : near.length === 0 ? <Box sx={{ color: color.muted, fontSize: 13 }}>No comparable contracts have been entered yet.</Box> : (
        <>
          <Box sx={{ color: color.muted, fontSize: 12, mb: 1 }}>{myRank !== null ? `The three ${p.position}s ranked closest to him (${p.position}${myRank}).` : `The three ${p.position}s paid closest to him.`}</Box>
          <Box sx={{ display: 'grid', gap: '6px' }}>
            {near.map(({ x, team, rank }) => {
              const c = x.contract!;
              return (
                <Box key={x.id} sx={{ background: color.row, borderRadius: '12px', px: 1.5, py: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'baseline' }}>
                    <Box sx={{ fontFamily: font.display, fontSize: 16, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.name}</Box>
                    <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700, whiteSpace: 'nowrap' }}>{rank ? `${x.position}${rank} · ` : ''}{team}{x.age != null && ` · Age ${x.age}`}</Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: '4px 16px', flexWrap: 'wrap', fontSize: 13, fontWeight: 700, mt: 0.5 }}>
                    <span>{formatMoney(annualSalary(c))}/yr</span>
                    <span>{yearsToGo(c, season)} yr left</span>
                    <span>{formatMoney(c.total)} total</span>
                    <span>{formatMoney(c.guaranteed)} guaranteed</span>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </>
      )}
    </Block>
  );
}

/** A modal overview of one player: contract, production, background, and how he feels about re-signing. */
export default function PlayerOverview({ player: p, team, config, season, market, onClose }: Props) {
  const { isCommissioner } = useAuth();
  const teamCtx = useTeamContext(team.team.rosterId);
  if (!p) return null;
  const priced = market.priced.get(p.id);
  const rate = usageRate(market.history.usage.get(p.id) ?? [], config);
  const label = usageLabel(rate);
  const pts = market.history.points.get(p.id) ?? [];
  const a = assessPlayer({
    position: String(p.position), age: p.age, injury: p.injury,
    positionRank: priced?.rank ?? null, overallRank: market.overall.get(p.id) ?? null,
    ask: priced?.salary ?? 0, usage: rate,
    team: { name: team.team.name, wins: team.team.wins, losses: team.team.losses, ties: team.team.ties },
    capRoom: team.room, history: market.teams?.[String(team.team.rosterId)], context: teamCtx,
    positionMates: team.players.filter(x => x.id !== p.id && x.position === p.position && x.slot !== 'ir' && x.slot !== 'taxi').length,
  }, config);
  const c = p.contract;
  const canNegotiate = !!c && yearsLeft(c, season) === 1 && (config.negotiation.window === 'all' || (config.negotiation.window === 'commissioner' && isCommissioner));
  const moodTone = a.mood === 'Eager' ? 'green' : a.mood === 'Warm' ? 'gold' : 'red';

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { background: color.card, color: color.cream, border: `2.5px solid ${color.line}`, borderRadius: '24px', backgroundImage: 'none', p: { xs: 2, sm: 3 } } } }}>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <TeamAvatar team={{ name: p.name, avatarUrl: p.avatarUrl }} size={76} radius="50%" />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ fontFamily: font.display, fontSize: 30, lineHeight: 1.05, ...nflNameStyle(p.nflTeam, 2) }}>{p.name}</Box>
          <Box sx={{ color: color.muted, fontWeight: 700, fontSize: 13 }}>{p.position} · {p.nflTeam ?? 'Free agent'}{p.age != null && ` · Age ${p.age}`}{p.yearsExp != null && ` · ${p.yearsExp === 0 ? 'Rookie' : `Year ${p.yearsExp + 1}`}`}</Box>
          <PlayerChips injury={p.injury} usage={label && rate !== null ? { label, pct: Math.round(rate * 100) } : null} />
        </Box>
        <Pill size="sm" onClick={onClose} aria-label="Close">Close</Pill>
      </Box>

      <Block title="CONTRACT">
        {c ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5 }}>
            <Box><Label>Per year</Label><Big>{formatMoney(annualSalary(c))}</Big></Box>
            <Box><Label>Years left</Label><Big>{yearsToGo(c, season)}</Big></Box>
            <Box><Label>Cap hit</Label><Big>{formatMoney(p.hit)}</Big>{notStarted(c, season) && <Box sx={{ fontSize: 11, fontWeight: 700, color: color.gold }}>Starts {c.startSeason}</Box>}</Box>
            <Box><Label>Total</Label><Big>{formatMoney(c.total)}</Big></Box>
            <Box><Label>Guaranteed</Label><Big>{formatMoney(c.guaranteed)}</Big></Box>
            <Box><Label>Roster spot</Label><Big>{p.slot === 'ir' ? 'IR' : p.slot === 'taxi' ? 'Taxi' : p.slot === 'starter' ? 'Starter' : 'Bench'}</Big></Box>
          </Box>
        ) : <Box sx={{ color: color.muted }}>No contract has been entered for him yet.</Box>}
      </Block>

      <Block title="PRODUCTION">
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: 1.5 }}>
          {market.history.seasons.map((s, i) => <Box key={s}><Label>{`${s} pts`}</Label><Big>{pts[i] != null ? Math.round(pts[i]!) : '—'}</Big></Box>)}
          <Box><Label>{`${p.position} rank`}</Label><Big>{priced?.rank ? `${p.position}${priced.rank}` : '—'}</Big></Box>
          <Box><Label>Overall rank</Label><Big>{market.overall.get(p.id) ? `#${market.overall.get(p.id)}` : '—'}</Big></Box>
          <Box><Label>Started</Label><Big>{rate !== null ? `${Math.round(rate * 100)}%` : '—'}</Big></Box>
        </Box>
      </Block>

      <Block title="BACKGROUND">
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 1.5 }}>
          <Box><Label>League rookie draft</Label><Big>{p.rookie ? `${p.rookie.draftSeason} · R${p.rookie.round}.${String(p.rookie.pick).padStart(2, '0')}` : 'Not a rookie pick'}</Big></Box>
          {p.rookie && <Box><Label>Pick overall</Label><Big>#{p.rookie.overall}</Big></Box>}
        </Box>
      </Block>

      <Block title="WILL HE RE-SIGN?">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.25 }}>
          <Tag tone={moodTone}>{a.mood} to re-signing</Tag>
          <Box sx={{ flex: 1, height: 8, borderRadius: 4, background: color.card2 }}><Box sx={{ width: `${a.willingness}%`, height: '100%', borderRadius: 4, background: color[moodTone] }} /></Box>
          <b>{a.willingness}</b>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <Box>
            <Label>What he likes</Label>
            {a.likes.length ? a.likes.map(t => <Box key={t} sx={{ display: 'flex', gap: 0.75, py: '3px', fontSize: 13 }}><span style={{ color: color.green }}>+</span>{t}</Box>) : <Box sx={{ color: color.muted, fontSize: 13 }}>Nothing stands out.</Box>}
          </Box>
          <Box>
            <Label>What he doesn&apos;t</Label>
            {a.dislikes.length ? a.dislikes.map(t => <Box key={t} sx={{ display: 'flex', gap: 0.75, py: '3px', fontSize: 13 }}><span style={{ color: color.redText }}>−</span>{t}</Box>) : <Box sx={{ color: color.muted, fontSize: 13 }}>No complaints.</Box>}
          </Box>
        </Box>
      </Block>

      <SimilarContracts player={p} market={market} season={season} />

      {canNegotiate && <Box sx={{ mt: 2.5 }}><Pill variant="primary" to={`/my-team/${p.id}`}>Negotiate</Pill></Box>}
    </Dialog>
  );
}
