import Box from '@mui/material/Box';
import { RIVALRIES_SEED, type Rivalry as RivalryItem } from '../features/content';
import { useLeagueGames } from '../features/profile/useLeagueGames';
import { CHAMPIONSHIP_WEEKS, type Game } from '../features/profile/teamGames';
import { findTeam, norm } from '../features/rivalry/match';
import { TROPHY_SVG } from '../features/rivalry/trophies';
import { useContent } from '../hooks/useContent';
import { useAllSeasonTeams } from '../hooks/useSleeper';
import type { Team } from '../lib/league';
import { color, font, hardShadow, outline } from '../theme/tokens';
import { DisplayTitle, EmptyState } from '../ui';

const RED = '#C62B32';
const BLUE = '#3563C0';
const GOLD = '#FFC93C';
/** The brand red and blue are fills; as text on the dark card they use the lighter shades. */
const LIGHTER: Record<string, string> = { [RED]: '#FF6B6F', [BLUE]: '#7BA3EE' };
const MUTED = '#9aa0ad';

/** Accent colour and trophy artwork per rivalry (seed ids). Anything else gets the gold default and no artwork. */
const LOOK: Record<string, string> = { 'seed-margin': '#FF9F5A', 'seed-heat': '#B8E986', 'seed-con': '#7ED6DF', 'seed-trilogy': '#9AA8FF', 'seed-photo': '#FFC93C', 'seed-reset': '#FF8FB1' };

const fmt = (n: number) => n.toFixed(1);

/** Manager icons shipped with the Rivalry cards, keyed by normalised manager name. */
const ICONS = new Set(['MDN97', 'AMP7070', 'LILMAC1315', 'OBESEBADGER', 'CMASSIE97', 'YABOILUCKY', 'MATTPITZER', 'LEWIS5289', 'DYLANREN', 'SULSDADDY', 'PRINCEADRIAN15', 'CJSNAVY13']);

type Side = { team: string; handle: string; icon: string; wins: number; avg?: number; high?: number; champ?: string; side: 'a' | 'b' };

function Fighter({ s, leader, tied }: { s: Side; leader: boolean; tied: boolean }) {
  const ring = s.champ ? GOLD : s.side === 'a' ? RED : BLUE;
  const key = norm(s.icon);
  return (
    <Box sx={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', width: { xs: '34%', sm: 200 }, minWidth: 0 }}>
      <Box sx={{ position: 'relative', width: { xs: 92, sm: 132 }, height: { xs: 92, sm: 132 }, borderRadius: '50%', background: color.ground, border: `6px solid ${ring}`, boxShadow: '0 0 0 3px #000, 0 10px 28px rgba(0,0,0,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#2C2F38' }}>
          {ICONS.has(key) && <Box component="img" src={`/rivalry/${key.toLowerCase()}.svg`} alt="" sx={{ width: '85%', height: '85%', display: 'block', borderRadius: '50%' }} />}
        </Box>
        {s.champ && <Box sx={{ position: 'absolute', left: '50%', top: '-14px', transform: 'translateX(-50%)', background: GOLD, color: '#000', fontSize: { xs: 9, sm: 11 }, fontWeight: 800, letterSpacing: { xs: '0.04em', sm: '0.14em' }, px: { xs: '6px', sm: '10px' }, py: '3px', borderRadius: '999px', border: '2px solid #000', whiteSpace: 'nowrap', zIndex: 3, textTransform: 'uppercase' }}>★ {s.champ}</Box>}
      </Box>
      <Box sx={{ fontFamily: font.display, fontSize: { xs: 13, sm: 24 }, lineHeight: 1.1, letterSpacing: '0.04em', textTransform: 'uppercase', textAlign: 'center', textShadow: '2px 2px 0 #000', maxWidth: '100%', overflowWrap: 'anywhere' }}>{s.team}</Box>
      <Box sx={{ color: color.cream, opacity: 0.85, fontSize: { xs: 10, sm: 11 }, fontWeight: 800, letterSpacing: { xs: 0, sm: '0.08em' }, textAlign: 'center', overflowWrap: 'anywhere' }}>{s.handle}</Box>
      <Box sx={{ minHeight: 26, mt: '-4px' }}>
        {leader && !tied && <Box component="span" sx={{ display: 'inline-block', background: GOLD, color: '#000', borderRadius: '999px', px: '10px', py: '3px', fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Series leader</Box>}
      </Box>
    </Box>
  );
}

function StatRow({ label, a, b }: { label: string; a?: number; b?: number }) {
  const aWins = a !== undefined && b !== undefined && a > b;
  const bWins = a !== undefined && b !== undefined && b > a;
  const cell = (v: number | undefined, win: boolean) => (
    <Box sx={{ fontFamily: font.display, fontSize: win ? { xs: 26, sm: 34 } : { xs: 20, sm: 26 }, color: win ? GOLD : color.cream, opacity: win ? 1 : 0.6, textAlign: 'center' }}>{v === undefined ? '–' : fmt(v)}</Box>
  );
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 90px 1fr', sm: '1fr 150px 1fr' }, alignItems: 'center', py: '7px', borderTop: '2px solid #3A3D46' }}>
      {cell(a, aWins)}
      <Box sx={{ textAlign: 'center', fontSize: 11, fontWeight: 800, letterSpacing: '0.16em', color: MUTED, textTransform: 'uppercase' }}>{label}</Box>
      {cell(b, bWins)}
    </Box>
  );
}

function Note({ title, accent, children }: { title: string; accent: string; children: string }) {
  return (
    <Box sx={{ background: '#22252D', borderRadius: '24px', px: 2.5, py: 2.25, borderTop: `5px solid ${accent}` }}>
      <Box sx={{ fontFamily: font.display, fontSize: 20, letterSpacing: '0.06em', textTransform: 'uppercase', color: LIGHTER[accent] ?? accent, mb: 1 }}>{title}</Box>
      <Box sx={{ color: color.cream, fontWeight: 500, fontSize: { xs: 13, sm: 14 }, lineHeight: 1.65 }}>{children}</Box>
    </Box>
  );
}

type Meta = { meetings: number; playoff: number; biggest?: number; closest?: number };

function Card({ r, a, b, meta }: { r: RivalryItem & { id: string }; a: Side; b: Side; meta: Meta }) {
  const accent = LOOK[r.id] ?? GOLD;
  // The Yardstick shows the series' closest game, in points.
  const base = TROPHY_SVG[r.id.replace('seed-', '')];
  const art = base && meta.closest !== undefined && r.id === 'seed-margin' ? base.replace('>21</text>', `>${fmt(meta.closest)}</text>`) : base;
  const total = a.wins + b.wins;
  const aShare = total ? (a.wins / total) * 100 : 50;
  const tied = a.wins === b.wins;
  return (
    <Box component="article" sx={{ background: color.card, border: outline, borderRadius: '24px', p: { xs: 2, sm: 3.25 }, boxShadow: hardShadow, minWidth: 0, borderTop: `8px solid ${accent}` }}>
      <Box component="h2" sx={{ m: 0, mt: '4px', fontFamily: font.display, fontWeight: 400, fontSize: { xs: 30, sm: 46 }, lineHeight: 1, textAlign: 'center', letterSpacing: '0.03em', textTransform: 'uppercase', color: color.cream, textShadow: `3px 3px 0 ${RED}` }}>{r.name}</Box>

      <Box sx={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', border: '3px solid #000', background: color.ground, px: { xs: 1, sm: 2.25 }, pt: { xs: 4.5, sm: 4.25 }, pb: 2.75, mt: 2.25 }}>
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(224,56,62,.62), rgba(224,56,62,.12))', clipPath: 'polygon(0 0, 57% 0, 45% 100%, 0 100%)' }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(270deg, rgba(62,111,209,.62), rgba(62,111,209,.12))', clipPath: 'polygon(59% 0, 100% 0, 100% 100%, 47% 100%)' }} />
        <Box sx={{ position: 'absolute', inset: 0, background: GOLD, clipPath: 'polygon(57% 0, 59% 0, 47% 100%, 45% 100%)' }} />
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Fighter s={a} leader={a.wins > b.wins} tied={tied} />
          <Box sx={{ position: 'relative', zIndex: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', mt: '-4px', flex: 'none' }}>
            {art && <Box aria-hidden sx={{ m: '-6px 0 2px', filter: `drop-shadow(0 0 16px ${accent}) drop-shadow(0 6px 8px rgba(0,0,0,.5))`, lineHeight: 0, '& svg': { width: { xs: 78, sm: 120 }, height: 'auto' } }} dangerouslySetInnerHTML={{ __html: art }} />}
            <Box sx={{ fontFamily: font.script, fontSize: { xs: 15, sm: 19 }, color: color.cream, textShadow: '2px 2px 0 #000', textAlign: 'center', lineHeight: 1.1, maxWidth: { xs: 90, sm: 120 } }}>{r.trophy}</Box>
            <Box sx={{ mt: '10px', fontFamily: font.display, fontSize: { xs: 22, sm: 30 }, color: '#000', background: color.cream, border: '3px solid #000', borderRadius: '50%', width: { xs: 44, sm: 56 }, height: { xs: 44, sm: 56 }, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `3px 3px 0 ${RED}` }}>VS</Box>
          </Box>
          <Fighter s={b} leader={b.wins > a.wins} tied={tied} />
        </Box>
      </Box>

      <Box sx={{ mt: 2.5, display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.75 } }}>
        <Box sx={{ fontFamily: font.display, fontSize: { xs: 40, sm: 54 }, lineHeight: 1, color: LIGHTER[RED] }}>{a.wins}</Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ textAlign: 'center', fontSize: 11, fontWeight: 800, letterSpacing: '0.18em', color: MUTED, mb: '6px' }}>
            SERIES · {meta.meetings} {meta.meetings === 1 ? 'MEETING' : 'MEETINGS'} · {meta.playoff} IN THE PLAYOFFS
          </Box>
          <Box sx={{ display: 'flex', height: 18, borderRadius: '12px', overflow: 'hidden', border: '3px solid #000' }}>
            <Box sx={{ width: `${aShare}%`, background: RED }} />
            <Box sx={{ flex: 1, background: BLUE }} />
          </Box>
        </Box>
        <Box sx={{ fontFamily: font.display, fontSize: { xs: 40, sm: 54 }, lineHeight: 1, color: LIGHTER[BLUE] }}>{b.wins}</Box>
      </Box>

      <Box sx={{ mt: 1.75 }}>
        <StatRow label="Avg score" a={a.avg} b={b.avg} />
        <StatRow label="High score" a={a.high} b={b.high} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mt: 1.75 }}>
        {[{ label: 'BIGGEST MARGIN', v: meta.biggest, c: RED }, { label: 'CLOSEST GAME', v: meta.closest, c: BLUE }].map(x => (
          <Box key={x.label} sx={{ background: '#262932', borderRadius: '12px', p: 1.5, textAlign: 'center', borderBottom: `4px solid ${x.c}` }}>
            <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.16em', color: MUTED }}>{x.label}</Box>
            <Box sx={{ fontFamily: font.display, fontSize: 30, mt: '2px' }}>{x.v === undefined ? '–' : fmt(x.v)}</Box>
          </Box>
        ))}
      </Box>

      <Box sx={{ display: 'grid', gap: 1.75, mt: 2.75 }}>
        <Note title="History" accent={RED}>{r.history}</Note>
        <Note title="The Trophy" accent={accent}>{r.trophyText}</Note>
        {r.bet && <Note title="The Bet" accent={BLUE}>{r.bet}</Note>}
      </Box>
    </Box>
  );
}

export default function Rivalry() {
  const { items } = useContent<RivalryItem>('rivalries', RIVALRIES_SEED);
  const all = useAllSeasonTeams();
  const games = useLeagueGames();
  const latest = all.seasons[all.seasons.length - 1]?.teams ?? [];

  // The most recent season with a champion; only that champion wears the badge.
  let champId: string | undefined;
  let champSeason = '';
  if (games.data) {
    for (const [season, places] of [...games.data.finishes].reverse()) {
      const w = [...places].find(([, p]) => p === 1);
      if (w) { champId = w[0]; champSeason = season; break; }
    }
  }

  const build = (r: RivalryItem & { id: string }) => {
    const ta = findTeam(latest, r.a);
    const tb = findTeam(latest, r.b);
    const meetings: Game[] = ta && tb ? (games.data?.byTeam.get(ta.id) ?? []).filter(g => g.opp === tb.id) : [];
    // A final spans two weeks on a combined score, so it is left out of the score stats but counts as one decided game.
    const isFinal = (g: Game) => g.playoff && g.week === CHAMPIONSHIP_WEEKS[0];
    const recent = meetings.filter(g => !isFinal(g));
    const live = meetings.length > 0;
    const side = (t: Team | undefined, name: string, saved: number, won: (g: Game) => boolean, pts: (g: Game) => number, which: 'a' | 'b'): Side => ({
      team: t?.name ?? name,
      handle: `@${t?.user?.display_name ?? t?.short ?? name}${t ? ` · ${t.wins}-${t.losses}` : ''}`,
      icon: t?.user?.display_name ?? name,
      wins: live ? meetings.filter(won).length : saved,
      avg: recent.length ? recent.reduce((n, g) => n + pts(g), 0) / recent.length : undefined,
      high: recent.length ? Math.max(...recent.map(pts)) : undefined,
      champ: t && t.id === champId ? `${champSeason} Champion` : undefined,
      side: which,
    });
    const margins = recent.map(g => Math.abs(g.pts - g.oppPts));
    return {
      a: side(ta, r.a, r.winsA, g => g.pts > g.oppPts, g => g.pts, 'a'),
      b: side(tb, r.b, r.winsB, g => g.oppPts > g.pts, g => g.oppPts, 'b'),
      meta: { meetings: live ? meetings.length : r.winsA + r.winsB, playoff: meetings.filter(g => g.playoff).length, biggest: margins.length ? Math.max(...margins) : undefined, closest: margins.length ? Math.min(...margins) : undefined },
    };
  };

  return (
    <>
      <DisplayTitle accent="gold">RIVALRY CARDS</DisplayTitle>
      <Box sx={{ mb: 3 }} />
      {items.length === 0 ? <EmptyState /> : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3.75, maxWidth: 820, mx: 'auto' }}>
          {items.map(r => { const x = build(r); return <Card key={r.id} r={r} a={x.a} b={x.b} meta={x.meta} />; })}
        </Box>
      )}
    </>
  );
}
