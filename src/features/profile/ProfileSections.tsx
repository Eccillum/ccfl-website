import { isActive } from '../presence/store';
import { useAuth } from '../../auth/AuthContext';
import { useManagerName } from './useManagerName';
import { useOwnerPresence } from '../presence/useOwnerPresence';
import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';
import { useMatchups } from '../../hooks/useSleeper';
import { largeAvatar } from '../../data/franchises';
import { record, type Team } from '../../lib/league';
import { color, font, outline } from '../../theme/tokens';
import { Icon, Label, Pill, Tag, TeamAvatar, type IconName } from '../../ui';
import { TeamMedalsModal, TeamShelfModal } from '../trophy/TeamModals';
import { fmt } from './format';
import type { Bank } from './bank';
import type { Game } from './teamGames';


const money = (n: number) => `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function Panel({ children, sx }: { children: ReactNode; sx?: object }) {
  return <Box sx={{ background: color.card2, borderRadius: '24px', p: { xs: 2, md: 3.25 }, ...sx }}>{children}</Box>;
}

function Dash() {
  return <Box component="span" sx={{ display: 'inline-block', width: 18, height: 5, borderRadius: 3, background: 'currentColor', opacity: 0.6 }} />;
}

/** Tile with a titled header rule, big value and optional rank. */
export function StatTile({ label, value, rank, dim }: { label: string; value: ReactNode; rank?: number; dim?: boolean }) {
  return (
    <Box sx={{ background: color.card, borderRadius: '24px', p: 2, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <Box sx={{ textAlign: 'center', fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase', pb: 1, borderBottom: `2px solid ${color.line}` }}>{label}</Box>
      <Box sx={{ fontFamily: font.display, fontSize: { xs: 28, md: 38 }, textAlign: 'center', py: 1.25, color: dim ? color.muted : color.cream, lineHeight: 1.1 }}>{value ?? <Dash />}</Box>
      <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textAlign: 'right', textTransform: 'uppercase', minHeight: 12 }}>
        {rank !== undefined && `RANK: #${rank}`}
      </Box>
    </Box>
  );
}

/** Card with a title, subtitle, centred value and rank. */
export function FeatureCard({ title, sub, value, rank, sx }: { title: string; sub?: string; value: ReactNode; rank?: number; sx?: object }) {
  return (
    <Box sx={{ background: color.card, borderRadius: '24px', p: 2.25, display: 'flex', flexDirection: 'column', minHeight: 150, ...sx }}>
      <Box sx={{ fontFamily: font.display, fontSize: 18, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{title}</Box>
      {sub && <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase' }}>{sub}</Box>}
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', fontFamily: font.display, fontSize: { xs: 28, md: 36 }, textAlign: 'center', py: 1 }}>{value ?? <Dash />}</Box>
      <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textAlign: 'right', textTransform: 'uppercase' }}>{rank !== undefined ? `RANK: #${rank}` : 'RANK: #—'}</Box>
    </Box>
  );
}

export function TeamStrip({ teams, activeId }: { teams: Team[]; activeId: string }) {
  return (
    <Box component="nav" aria-label="Choose a team" sx={{ display: { xs: 'grid', sm: 'flex' }, gridTemplateColumns: 'repeat(6, minmax(0,1fr))', justifyItems: 'center', justifyContent: 'center', gap: { xs: 0.5, sm: 1, md: 1.75 }, flexWrap: 'wrap', mb: 2.5 }}>
      {teams.map(t => (
        <Box
          key={t.id}
          component={RouterLink}
          to={`/managers/${t.id}`}
          aria-label={t.name}
          aria-current={t.id === activeId ? 'page' : undefined}
          title={t.name}
          sx={{ borderRadius: '50%', p: { xs: '1px', sm: '3px' }, border: t.id === activeId ? outline : '2.5px solid transparent', display: 'block', opacity: t.id === activeId ? 1 : 0.85, '&:hover': { opacity: 1 } }}
        >
          <TeamAvatar team={t} size={38} crop />
        </Box>
      ))}
    </Box>
  );
}

type Action = { label: string; icon: IconName; to?: string; modal?: 'shelf' | 'medals'; scroll?: string };

const tileSx = { textAlign: 'center', cursor: 'pointer', background: 'none', border: 0, p: 0, color: 'inherit', font: 'inherit', display: 'block', '&:hover .tile': { background: color.cream, '& svg': { stroke: color.ground } } } as const;

/** Phones: the actions are equal-sized buttons in two columns, icon beside label; an odd last one fills its row. */
const PHONE_ACTIONS = {
  '@media (max-width:599.95px)': {
    '& > a, & > button': { display: 'flex', alignItems: 'center', gap: '10px', minHeight: 48, boxSizing: 'border-box', padding: '8px 12px', textAlign: 'left', border: `2px solid ${color.line}`, borderRadius: '12px', background: color.card },
    '& > :last-child:nth-of-type(odd)': { gridColumn: '1 / -1' },
    '& .tile': { width: 24, height: 24, flex: 'none', border: 0, margin: 0, background: 'transparent' },
    '& .tile svg': { width: 22, height: 22 },
    '& .tile + div': { marginTop: 0, letterSpacing: '0.04em', whiteSpace: 'nowrap' },
    '& > a:hover .tile, & > button:hover .tile': { background: 'transparent' },
    '& > a:hover .tile svg, & > button:hover .tile svg': { stroke: color.gold },
  },
} as const;

/** First name under the portrait. The manager sees an inline box to add or change their own. */
function FirstName({ rosterId }: { rosterId: number }) {
  const { team: mine } = useAuth();
  const { name, save } = useManagerName(rosterId);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const own = mine?.rosterId === rosterId;
  if (editing) {
    return (
      <Box component="form" onSubmit={e => { e.preventDefault(); if (draft.trim()) save.mutate(draft, { onSuccess: () => setEditing(false) }); }} sx={{ mt: 1.5, display: 'flex', gap: 0.75, justifyContent: 'center' }}>
        <Box component="input" autoFocus value={draft} maxLength={30} onChange={e => setDraft(e.target.value)} placeholder="First name" aria-label="Your first name" sx={{ minWidth: 0, width: '100%', font: 'inherit', fontWeight: 800, textAlign: 'center', background: color.card2, color: color.cream, border: `2px solid ${color.line}`, borderRadius: '12px', px: 1, py: 0.5 }} />
        <Pill size="sm" variant="primary" type="submit" disabled={save.isPending || !draft.trim()}>Save</Pill>
      </Box>
    );
  }
  if (!name && !own) return null;
  return (
    <Box sx={{ mt: 1.5, textAlign: 'center', fontFamily: font.display, fontSize: { xs: 17, md: 22 }, letterSpacing: '0.04em', textTransform: 'uppercase', lineHeight: 1.1 }}>
      {name ?? <Box component="button" type="button" onClick={() => { setDraft(''); setEditing(true); }} sx={{ all: 'unset', cursor: 'pointer', color: color.gold, fontSize: 13, fontWeight: 800, textDecoration: 'underline' }}>Add your first name</Box>}
    </Box>
  );
}

export function ProfileHeader({ team }: { team: Team }) {
  const owner = useOwnerPresence(team.rosterId);
  const online = isActive(owner.seen);
  const [modal, setModal] = useState<'shelf' | 'medals' | null>(null);
  const portrait = largeAvatar(team.avatarUrl);
  const actions: Action[] = [
    { label: 'Shelf', icon: 'cup', modal: 'shelf' },
    { label: 'Schedule', icon: 'cal', scroll: 'schedule' },
    { label: 'History', icon: 'trend', scroll: 'season-history' },
    { label: 'Draft', icon: 'list', to: `/draft?team=${encodeURIComponent(team.id)}` },
    { label: 'Rivalry Wk', icon: 'bolt', to: '/rivalries' },
    { label: 'Rivalries', icon: 'swords', scroll: 'versus' },
    { label: 'Medals', icon: 'star', modal: 'medals' },
  ];
  const tile = (a: Action) => (
    <>
      <Box className="tile" sx={{ width: { xs: 56, md: 72 }, height: { xs: 56, md: 72 }, border: `2px solid ${color.line}`, borderRadius: '12px', display: 'grid', placeItems: 'center', background: color.card, mx: 'auto' }}>
        <Icon name={a.icon} size={30} stroke={color.muted} />
      </Box>
      <Box sx={{ mt: 0.75, fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase' }}>{a.label}</Box>
    </>
  );
  return (
    <Box sx={{ display: { xs: 'grid', sm: 'flex' }, gridTemplateColumns: '104px minmax(0,1fr)', alignItems: 'center', gap: { xs: 1.5, md: 3 }, pb: 1 }}>
      {/* Full portrait where we have one; a silhouette otherwise. */}
      <Box sx={{ flex: 'none', width: { xs: 104, sm: 150, md: 190 } }}>
        <Box sx={{ position: 'relative' }}>
        <Box aria-hidden sx={{ width: '100%', aspectRatio: '1', borderRadius: { xs: '24px', md: '34px' }, background: color.card2, border: `4px solid ${color.cream}`, boxShadow: `5px 5px 0 ${color.black}`, overflow: 'hidden', position: 'relative' }}>
          {portrait && portrait !== team.avatarUrl ? <Box component="img" src={portrait} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : team.avatarUrl ? (
            <Box component="img" src={team.avatarUrl} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...(/sleepercdn|sleeper\.com/.test(team.avatarUrl) ? {} : { transformOrigin: '46.875% 46.875%', transform: 'translate(3.125%, 3.125%) scale(1.18)' }) }} />
          ) : (
            <>
              <Box sx={{ position: 'absolute', left: '50%', top: '20%', width: '34%', height: '34%', transform: 'translateX(-50%)', borderRadius: '50%', background: color.line }} />
              <Box sx={{ position: 'absolute', left: '50%', top: '60%', width: '74%', height: '70%', transform: 'translateX(-50%)', borderRadius: '50% 50% 0 0', background: color.line }} />
            </>
          )}
        </Box>
        {owner.show && (
          <Box
            role="img"
            aria-label={online ? 'Online now' : 'Offline'}
            title={online ? 'Online now' : owner.seen ? `Last seen ${owner.seen.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` : 'Not seen yet'}
            sx={{ position: 'absolute', right: { xs: -6, md: -8 }, bottom: { xs: -6, md: -8 }, width: { xs: 22, md: 28 }, height: { xs: 22, md: 28 }, borderRadius: '50%', boxSizing: 'border-box', background: online ? color.green : color.card2, border: `4px solid ${color.shell}`, outline: online ? 'none' : `3px solid ${color.muted}`, outlineOffset: -7, boxShadow: online ? `0 0 0 3px ${color.green}55` : 'none' }}
          />
        )}
        </Box>
        <FirstName rosterId={team.rosterId} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0, display: { xs: 'contents', sm: 'flex' }, flexDirection: 'column', gap: { sm: 1.5, md: 2 } }}>
        <Box component="h1" sx={{ m: 0, pb: 1.25, borderBottom: `4px solid ${color.line}`, fontFamily: font.display, fontWeight: 400, fontSize: { xs: 28, sm: 40, md: 56 }, letterSpacing: '0.02em', textTransform: 'uppercase', lineHeight: 1.05, overflowWrap: 'anywhere' }}>
          {team.short}
        </Box>
        <Box sx={{ display: { xs: 'grid', sm: 'flex' }, gridColumn: '1 / -1', gridTemplateColumns: '1fr 1fr', gap: { xs: 1, md: 1.25 }, justifyContent: 'flex-start', flexWrap: 'wrap', ...PHONE_ACTIONS }}>
          {actions.map(a => a.to
            ? <Box key={a.label} component={RouterLink} to={a.to} sx={tileSx}>{tile(a)}</Box>
            : <Box key={a.label} component="button" type="button" onClick={() => (a.scroll ? document.getElementById(a.scroll)?.scrollIntoView({ behavior: 'smooth' }) : setModal(a.modal!))} sx={tileSx}>{tile(a)}</Box>)}
        </Box>
      </Box>
      {modal === 'shelf' && <TeamShelfModal team={team} onClose={() => setModal(null)} />}
      {modal === 'medals' && <TeamMedalsModal team={team} onClose={() => setModal(null)} />}
    </Box>
  );
}


function streak(games: Game[]) {
  const sorted = [...games].sort((a, b) => b.week - a.week);
  if (!sorted.length) return null;
  const won = sorted[0].pts > sorted[0].oppPts;
  let n = 0;
  for (const g of sorted) {
    if ((g.pts > g.oppPts) !== won || g.pts === g.oppPts) break;
    n++;
  }
  return { won, n };
}

export function Schedule({ team, teamsById, games, leagueId, week, season }: { team: Team; teamsById: Map<string, Team>; games: Game[]; leagueId: string; week: number; season: string }) {
  const live = useMatchups(leagueId, week);
  const mine = games.filter(g => g.season === season).sort((a, b) => b.week - a.week);
  type Row = { week: number; opp?: Team; pts?: number; oppPts?: number; live: boolean };
  const rows: Row[] = mine.map(g => ({ week: g.week, opp: teamsById.get(g.opp), pts: g.pts, oppPts: g.oppPts, live: g.week === week }));
  if (!rows.some(r => r.week === week)) {
    const me = live.data?.find(m => m.roster_id === team.rosterId);
    const other = me?.matchup_id != null ? live.data?.find(m => m.matchup_id === me.matchup_id && m.roster_id !== me.roster_id) : undefined;
    if (me && other) {
      const opp = [...teamsById.values()].find(t => t.rosterId === other.roster_id);
      rows.unshift({ week, opp, pts: me.points, oppPts: other.points, live: true });
    }
  }
  // The streak counts finished games only; this week's game is still being played.
  const s = streak(mine.filter(g => g.week !== week));
  return (
    <Box sx={{ background: color.card, borderRadius: '24px', p: 2.25 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Box sx={{ fontFamily: font.display, fontSize: 18, letterSpacing: '0.04em' }}>{season} SCHEDULE</Box>
        {s && <Tag tone={s.won ? 'green' : 'red'}>{s.won ? 'W' : 'L'}{s.n}</Tag>}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: 470, overflowY: 'auto', pr: 0.5 }}>
        {rows.length === 0 && <Box sx={{ color: color.muted, fontWeight: 600 }}>No games played yet.</Box>}
        {rows.map(r => {
          const done = !r.live && r.pts !== undefined && r.oppPts !== undefined;
          const won = done && r.pts! > r.oppPts!;
          return (
            <Box key={r.week} sx={{ display: 'grid', gridTemplateColumns: '38px minmax(0,1fr) auto', alignItems: 'center', gap: 1.25, background: color.row, borderRadius: '12px', px: 1.25, py: 1, border: r.live ? outline : '2.5px solid transparent' }}>
              <Box sx={{ width: 36, height: 30, borderRadius: 1.5, background: color.card, display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 800, color: done ? (won ? color.green : color.redText) : color.cream, fontFamily: done ? font.display : undefined }}>
                {r.live ? 'LIVE' : done ? (won ? 'W' : r.pts === r.oppPts ? 'T' : 'L') : '–'}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Box sx={{ fontFamily: font.display, fontSize: 15, color: r.live ? color.green : color.cream, textTransform: 'uppercase' }}>Week {r.week}{r.live ? ' · LIVE' : ''}</Box>
                <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: color.muted, textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>vs {r.opp?.short ?? 'TBD'}</Box>
              </Box>
              <Box sx={{ fontWeight: 700, fontSize: 14 }}>{r.pts !== undefined ? fmt(r.pts) : '—'}</Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

const whole = (n: number) => `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US')}`;

/** Cash in hand: placement prizes and weekly high-score money, minus entry fees. */
export function BankCard({ title, sub, bank, rank, bars, rows }: { title: string; sub: string; bank?: Bank; rank?: number; bars?: boolean; rows?: boolean }) {
  const b = bank ?? { playoffs: 0, high: 0, dues: 0, net: 0, in: 0, out: 0 };
  const parts = [
    { label: 'Playoffs', note: rows ? 'Career winnings' : 'Round wins and titles', amount: b.playoffs, tone: color.green },
    { label: 'High score', note: 'Weekly top scorer', amount: b.high, tone: color.blueText },
    { label: 'Dues paid', note: 'Entry and tax', amount: -b.dues, tone: color.cream },
  ];
  const total = b.playoffs + b.high + b.dues;
  const share = (n: number) => (total > 0 ? Math.abs(n) / total : 1 / 3);
  return (
    <Box sx={{ background: color.card, borderRadius: '24px', p: 2.25 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Box sx={{ fontFamily: font.display, fontSize: 18, textTransform: 'uppercase' }}>{title}</Box>
          <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase' }}>{sub}</Box>
        </Box>
        <Box sx={{ background: color.card2, borderRadius: 99, px: 1.25, py: 0.4, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: color.muted }}>{rank !== undefined ? `RANK: #${rank}` : 'RANK: #—'}</Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 1, flexWrap: 'wrap', my: 1.5 }}>
        <Box sx={{ fontFamily: font.display, fontSize: { xs: 40, md: 52 }, color: b.net < 0 ? color.redText : color.green, lineHeight: 1.1 }}>{money(b.net)}</Box>
        <Box sx={{ textAlign: 'right', ml: 'auto' }}>
          <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted }}>{rows ? 'ALL SEASONS' : 'NET THIS SEASON'}</Box>
          <Box sx={{ fontFamily: font.display, fontSize: 20 }}>{whole(b.in)} IN · {whole(b.out)} OUT</Box>
        </Box>
      </Box>
      <Box sx={{ borderTop: `2px dashed ${color.line}`, pt: 1.5, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0,1fr))' }, gap: 1 }}>
        {parts.map(p => (
          <Box key={p.label} sx={{ background: color.card2, borderRadius: '12px', borderLeft: `4px solid ${p.tone}`, p: 1.25 }}>
            <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: color.muted, textTransform: 'uppercase' }}>{p.label}</Box>
            <Box sx={{ fontFamily: font.display, fontSize: 20 }}>{whole(p.amount)}</Box>
            <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 600 }}>{p.note}</Box>
          </Box>
        ))}
      </Box>
      {rows && (
        <Box sx={{ mt: 1.5 }}>
          {parts.map(p => (
            <Box key={p.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.6, borderBottom: `1px solid ${color.line}`, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: p.tone }} />
                {p.label === 'Dues paid' ? 'Dues/tax paid' : p.label}
              </Box>
              <Box>{whole(p.amount)}</Box>
            </Box>
          ))}
        </Box>
      )}
      {bars && (
        <>
          <Box sx={{ display: 'flex', height: 26, borderRadius: 99, overflow: 'hidden', border: outline, mt: 1.75 }} role="img" aria-label="Share of playoffs, high score and dues">
            <Box sx={{ flex: share(b.playoffs), background: color.green }} />
            <Box sx={{ flex: share(b.high), background: color.blue }} />
            <Box sx={{ flex: share(b.dues), background: color.line }} />
          </Box>
          <Box sx={{ display: 'flex', gap: 2, mt: 1, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: color.muted }}>
            <span>• PLAYOFFS</span><span>• HIGH SCORE</span><span>• DUES</span>
          </Box>
        </>
      )}
    </Box>
  );
}

export function Trophies({ counts }: { counts: [number, number, number] }) {
  const medals = [
    { label: '1st', bg: color.gold },
    { label: '2nd', bg: color.line },
    { label: '3rd', bg: '#C8814A' },
  ];
  return (
    <Box sx={{ background: color.card, borderRadius: '24px', p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, height: '100%' }}>
      <Box sx={{ width: '100%', textAlign: 'center', fontFamily: font.display, fontSize: 14, textTransform: 'uppercase', pb: 1, borderBottom: `2px solid ${color.line}` }}>Trophies</Box>
      {medals.map((m, i) => (
        <Box key={m.label} sx={{ textAlign: 'center' }}>
          <Box sx={{ width: 56, height: 56, borderRadius: '50%', background: m.bg, color: color.ground, display: 'grid', placeItems: 'center', fontFamily: font.display, fontSize: 26, mx: 'auto' }}>{counts[i]}</Box>
          <Box sx={{ fontFamily: font.display, fontSize: 13, mt: 0.5, textTransform: 'uppercase' }}>{m.label}</Box>
        </Box>
      ))}
    </Box>
  );
}

export type HistoryRow = { season: string; team: Team; playoffs: boolean; finish: string | null; /** Season still in its regular season, so a miss is not final yet. */ undecided?: boolean };

export function SeasonHistory({ rows }: { rows: HistoryRow[] }) {
  const [filter, setFilter] = useState<string>('ALL');
  const shown = rows.filter(r => filter === 'ALL' || r.season === filter);
  const cols = '90px minmax(90px,1fr) 44px 80px 80px 70px';
  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.25, flexWrap: 'wrap', mb: 2 }}>
        {['ALL', ...rows.map(r => r.season)].map(f => (
          <Pill key={f} size="sm" active={filter === f} onClick={() => setFilter(f)}>{f}</Pill>
        ))}
      </Box>
      <Box sx={{ background: color.card, borderRadius: '24px', p: 1.5, overflowX: 'auto' }}>
        <Box sx={{ minWidth: 520 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: cols, gap: 1, px: 1.5, py: 1 }}>
            {['Year', 'W – L', 'PA', 'Avg pts', 'Pts ag', 'Finish'].map(h => <Label key={h}>{h}</Label>)}
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {shown.map(({ season, team, playoffs, finish, undecided }) => {
              const g = team.wins + team.losses + team.ties;
              return (
                <Box key={season} sx={{ display: 'grid', gridTemplateColumns: cols, gap: 1, alignItems: 'center', background: color.row, borderRadius: '12px', p: 1.25, fontWeight: 700, fontSize: 14 }}>
                  <Box sx={{ background: color.card, borderRadius: 99, px: 1.5, py: 0.5, textAlign: 'center', width: 'fit-content' }}>{season}</Box>
                  <Box sx={{ fontFamily: font.display, fontSize: 22 }}>{record(team).replace('-', ' – ')}</Box>
                  <Box
                    sx={{ width: 22, height: 22, borderRadius: '50%', background: playoffs ? color.green : undecided ? color.card : color.red, color: color.ground, display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 800 }}
                    title={playoffs ? 'Made the playoffs' : undecided ? 'Playoffs not decided yet' : 'Missed the playoffs'}
                  >{playoffs ? '✓' : undecided ? '' : '✕'}</Box>
                  <Box>{g ? fmt(team.pointsFor / g) : '—'}</Box>
                  <Box>{g ? fmt(team.pointsAgainst / g) : '—'}</Box>
                  <Box>{finish ?? '—'}</Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>
    </>
  );
}

export function Versus({ team, others, games }: { team: Team; others: Team[]; games: Game[] }) {
  const [oppId, setOppId] = useState<string>();
  const vs = (id: string) => games.filter(g => g.opp === id);
  const wl = (list: Game[]) => ({ w: list.filter(g => g.pts > g.oppPts).length, l: list.filter(g => g.pts < g.oppPts).length, t: list.filter(g => g.pts === g.oppPts).length });
  const opp = others.find(o => o.id === oppId);
  const meetings = opp ? vs(opp.id).sort((a, b) => b.season.localeCompare(a.season) || b.week - a.week) : [];
  const s = wl(meetings);
  const diff = meetings.reduce((a, g) => a + g.pts - g.oppPts, 0);
  const total = s.w + s.l + s.t;
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '270px minmax(0,1fr)' }, gap: 1.5 }}>
      <Box sx={{ background: color.card, borderRadius: '24px', p: 1.25, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {others.map(o => {
          const r = wl(vs(o.id));
          const active = o.id === oppId;
          return (
            <Box key={o.id} component="button" type="button" onClick={() => setOppId(o.id)} aria-pressed={active} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, background: color.row, border: active ? outline : '2.5px solid transparent', borderRadius: '12px', p: 1, color: color.cream, cursor: 'pointer', textAlign: 'left', font: 'inherit' }}>
              <TeamAvatar team={o} size={30} />
              <Box sx={{ flex: 1, fontFamily: font.display, fontSize: 14, textTransform: 'uppercase', lineHeight: 1.1 }}>{o.short}</Box>
              <Box sx={{ fontSize: 12, fontWeight: 800, color: color.muted, whiteSpace: 'nowrap' }}>{r.w + r.l + r.t ? `${r.w}-${r.l}${r.t ? `-${r.t}` : ''}` : '—'}</Box>
            </Box>
          );
        })}
      </Box>
      <Box sx={{ background: color.card, borderRadius: '24px', p: 2.5, minHeight: 300 }}>
        <Box sx={{ fontFamily: font.display, fontSize: 22, textTransform: 'uppercase' }}>{team.short} vs {opp ? opp.short : '...'}</Box>
        <Box sx={{ display: 'flex', height: 14, borderRadius: 99, overflow: 'hidden', background: color.line, my: 2 }} role="presentation">
          {total > 0 && <Box sx={{ width: `${(s.w / total) * 100}%`, background: color.green }} />}
          {total > 0 && <Box sx={{ width: `${(s.l / total) * 100}%`, background: color.red }} />}
        </Box>
        {!opp ? (
          <Box sx={{ color: color.muted, fontWeight: 600 }}>Pick an opponent to see the series record, point difference and every meeting.</Box>
        ) : total === 0 ? (
          <Box sx={{ color: color.muted, fontWeight: 600 }}>No meetings yet.</Box>
        ) : (
          <>
            <Box sx={{ display: 'flex', gap: 4, mb: 2, flexWrap: 'wrap' }}>
              <Box><Label>Series</Label><Box sx={{ fontFamily: font.display, fontSize: 30 }}>{s.w}–{s.l}{s.t ? `–${s.t}` : ''}</Box></Box>
              <Box><Label>Point difference</Label><Box sx={{ fontFamily: font.display, fontSize: 30, color: diff >= 0 ? color.green : color.redText }}>{diff >= 0 ? '+' : ''}{fmt(diff)}</Box></Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {meetings.map(g => (
                <Box key={`${g.season}-${g.week}`} sx={{ display: 'grid', gridTemplateColumns: '90px minmax(0,1fr) 28px', gap: 1, alignItems: 'center', background: color.row, borderRadius: '12px', px: 1.5, py: 1, fontSize: 13, fontWeight: 700 }}>
                  <Box sx={{ color: color.muted, fontSize: 11, letterSpacing: '0.08em' }}>{g.season} · WK {g.week}</Box>
                  <Box>{fmt(g.pts)} – {fmt(g.oppPts)}</Box>
                  <Box sx={{ fontFamily: font.display, color: g.pts > g.oppPts ? color.green : g.pts < g.oppPts ? color.redText : color.muted }}>{g.pts > g.oppPts ? 'W' : g.pts < g.oppPts ? 'L' : 'T'}</Box>
                </Box>
              ))}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}

