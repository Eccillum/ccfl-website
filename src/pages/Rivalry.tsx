import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import { RIVALRIES_SEED, type Rivalry as RivalryItem } from '../features/content';
import { useLeagueGames } from '../features/profile/useLeagueGames';
import { CHAMPIONSHIP_WEEKS, type Game } from '../features/profile/teamGames';
import { useContent } from '../hooks/useContent';
import { useAllSeasonTeams } from '../hooks/useSleeper';
import type { Team } from '../lib/league';
import { color, font, hardShadow, outline } from '../theme/tokens';
import { DisplayTitle, EmptyState, SampleNote } from '../ui';

const PLATE = '#C9CCD3';

const norm = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
const fmt = (n: number) => n.toFixed(2);
const word = (n: number) => ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] ?? String(n);

function findTeam(teams: Team[], name: string) {
  const k = norm(name);
  return teams.find(t => norm(t.short) === k || norm(t.name) === k || norm(t.id) === k || (t.user?.display_name && norm(t.user.display_name) === k));
}

/** Manager icons shipped with the Rivalry cards, keyed by normalised manager name. */
const ICONS = new Set(['MDN97', 'AMP7070', 'LILMAC1315', 'OBESEBADGER', 'CMASSIE97', 'YABOILUCKY', 'MATTPITZER', 'LEWIS5289', 'DYLANREN', 'SULSDADDY', 'PRINCEADRIAN15', 'CJSNAVY13']);

/** Trophy artwork per rivalry. Anything else gets the plain cup. */
const cupPath = <path d="M26 20h48v22a24 24 0 0 1-48 0zM50 66v12M34 86h32" fill="none" stroke="#121316" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />;
const TROPHIES: Record<string, ReactNode> = {
  'seed-peach': <><path d="M30 14h40l-6 62H36z" fill="#FF9F5A" stroke="#121316" strokeWidth="4" strokeLinejoin="round" /><path d="M32 30h36" stroke="#121316" strokeWidth="4" /></>,
  'seed-badger': <><path d="M20 74L50 14l30 60z" fill="#B8E986" stroke="#121316" strokeWidth="4" strokeLinejoin="round" /><circle cx="50" cy="52" r="8" fill="#121316" /></>,
  'seed-looney': <path d="M24 76c0-30 8-52 26-60 18 8 26 30 26 60z" fill="#7ED6DF" stroke="#121316" strokeWidth="4" strokeLinejoin="round" />,
  'seed-grudge': <><path d="M26 20h48v22a24 24 0 0 1-48 0z" fill="#9AA8FF" stroke="#121316" strokeWidth="4" strokeLinejoin="round" /><path d="M50 66v12M34 86h32" stroke="#121316" strokeWidth="6" strokeLinecap="round" /></>,
  'seed-bye': <><path d="M26 20h48v22a24 24 0 0 1-48 0z" fill="#FFC93C" stroke="#121316" strokeWidth="4" strokeLinejoin="round" /><path d="M50 66v12M34 86h32" stroke="#121316" strokeWidth="6" strokeLinecap="round" /></>,
  'seed-night': <><rect x="26" y="16" width="48" height="56" rx="8" fill="#FF8FB1" stroke="#121316" strokeWidth="4" /><path d="M36 30h28M36 44h28M36 58h18" stroke="#121316" strokeWidth="4" strokeLinecap="round" /></>,
};

function Portrait({ name }: { name: string }) {
  const key = norm(name);
  return (
    <Box aria-hidden sx={{ width: { xs: 104, sm: 168, md: 200 }, height: { xs: 104, sm: 168, md: 200 }, flex: 'none', borderRadius: { xs: '22px', sm: '30px' }, background: PLATE, border: '5px solid #000', boxShadow: `4px 4px 0 ${color.black}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
      {ICONS.has(key) ? (
        <Box component="img" src={`/rivalry/${key.toLowerCase()}.svg`} alt="" sx={{ width: '89%', height: '89%', display: 'block', borderRadius: '18px' }} />
      ) : (
        <>
          <Box sx={{ position: 'absolute', left: '50%', top: '20%', width: '34%', height: '34%', transform: 'translateX(-50%)', borderRadius: '50%', background: color.line }} />
          <Box sx={{ position: 'absolute', left: '50%', top: '60%', width: '74%', height: '70%', transform: 'translateX(-50%)', borderRadius: '50% 50% 0 0', background: color.line }} />
        </>
      )}
    </Box>
  );
}

function NamePlate({ name, champ }: { name: string; champ?: string }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minWidth: 0 }}>
      <Box sx={{ width: '100%', background: PLATE, color: '#000', borderRadius: '14px', px: 1, py: 1.5, fontFamily: font.display, fontSize: { xs: 16, sm: 24, md: 28 }, letterSpacing: '0.06em', textTransform: 'uppercase', textAlign: 'center', border: '3px solid #000', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</Box>
      {champ && <Box sx={{ mt: '-4px', background: '#000', color: color.cream, borderRadius: '0 0 10px 10px', px: 1.5, py: '3px', fontSize: 9, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase' }}>{champ}</Box>}
    </Box>
  );
}

function Plate({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <Box sx={{ background: PLATE, color: '#000', borderRadius: '10px', px: 1, py: big ? 1.75 : 1, textAlign: 'center', flex: big ? 1 : undefined, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Box sx={{ fontSize: 9, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', borderBottom: '2px solid #000', pb: '4px', mb: '6px' }}>{label}</Box>
      <Box sx={{ fontFamily: font.display, fontSize: big ? { xs: 44, sm: 72, md: 88 } : { xs: 18, sm: 28, md: 34 }, lineHeight: 1.05 }}>{value}</Box>
    </Box>
  );
}

type Side = { name: string; wins: number; avg?: number; high?: number; champ?: string };

function Stats({ s, right }: { s: Side; right?: boolean }) {
  const wins = <Box sx={{ display: 'flex', flex: 0.8 }}><Plate big label="Rivalry wins" value={String(s.wins)} /></Box>;
  const col = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1 }}>
      <Plate label="Average score" value={s.avg === undefined ? '–' : fmt(s.avg)} />
      <Plate label="High score" value={s.high === undefined ? '–' : fmt(s.high)} />
    </Box>
  );
  return <Box sx={{ display: 'flex', gap: 1, flex: 1, minWidth: 0 }}>{right ? <>{col}{wins}</> : <>{wins}{col}</>}</Box>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ fontFamily: font.display, fontSize: { xs: 20, md: 24 }, letterSpacing: '0.06em', textTransform: 'uppercase', mb: '5px' }}>{title}</Box>
      <Box sx={{ color: '#cfc8b8', fontWeight: 500, fontSize: { xs: 13, md: 15 }, lineHeight: 1.65 }}>{children}</Box>
    </Box>
  );
}

type Meta = { meetings: number; playoff: number };

function Card({ r, a, b, meta }: { r: RivalryItem & { id: string }; a: Side; b: Side; meta: Meta }) {
  const lead = a.wins === b.wins ? `TIED ${a.wins}-${b.wins}` : `${(a.wins > b.wins ? a : b).name.toUpperCase()} LEADS ${Math.max(a.wins, b.wins)}-${Math.min(a.wins, b.wins)}`;
  return (
    <Box component="article" sx={{ background: color.card, border: outline, borderRadius: '24px', p: { xs: 2, sm: 4, md: 5 }, boxShadow: hardShadow, minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.75, mb: 1.75 }}>
        <Box component="span" sx={{ color: color.muted, fontSize: 22 }}>&#9733;</Box>
        <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: { xs: 24, sm: 40, md: 48 }, letterSpacing: '0.04em', textTransform: 'uppercase', textAlign: 'center' }}>{r.name}</Box>
        <Box component="span" sx={{ color: color.muted, fontSize: 22 }}>&#9733;</Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: { xs: 0.75, md: 3 } }}>
        <Portrait name={a.name} />
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minWidth: 0 }}>
          <svg width="93" height="93" viewBox="0 0 100 100" aria-hidden="true">{TROPHIES[r.id] ?? <g>{cupPath}</g>}</svg>
          <Box sx={{ fontFamily: font.script, fontSize: { xs: 18, sm: 26, md: 32 }, textAlign: 'center', lineHeight: 1.05 }}>{r.trophy}</Box>
        </Box>
        <Portrait name={b.name} />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mt: 1.75 }}>
        <NamePlate name={a.name} champ={a.champ} />
        <Box sx={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 0.75, pt: 1 }}>
          <Box sx={{ width: { xs: 10, sm: 22 }, borderTop: `3px solid ${color.line}` }} />
          <Box sx={{ width: 40, height: 40, borderRadius: '50%', background: PLATE, color: '#000', fontFamily: font.display, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid #000' }}>vs</Box>
          <Box sx={{ width: { xs: 10, sm: 22 }, borderTop: `3px solid ${color.line}` }} />
        </Box>
        <NamePlate name={b.name} champ={b.champ} />
      </Box>

      <Box sx={{ borderTop: `3px dashed ${color.line}`, mt: 2.75, mb: 1.25, position: 'relative' }}>
        <Box sx={{ position: 'absolute', left: '50%', top: '-12px', transform: 'translateX(-50%)', background: color.card, px: 1.75, fontFamily: font.display, fontSize: 18, letterSpacing: '0.1em' }}>STATS</Box>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mt: 2.5 }}>
        <Stats s={a} />
        <Box sx={{ flex: 'none', display: { xs: 'none', sm: 'block' }, lineHeight: 0 }}>
          <svg width="44" height="64" viewBox="0 0 100 100" fill="none" stroke={color.cream} strokeWidth="5" strokeLinejoin="round" aria-hidden="true"><path d="M60 6L24 56h22l-8 38 40-54H54z" /></svg>
        </Box>
        <Stats s={b} right />
      </Box>
      <Box sx={{ textAlign: 'center', mt: 1, color: color.muted, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em' }}>
        {lead} · {meta.meetings} {meta.meetings === 1 ? 'MEETING' : 'MEETINGS'} · {meta.playoff} PLAYOFF · ALL SEASONS, FROM SLEEPER
      </Box>

      <Section title="History">{r.history}</Section>
      <Section title="The Trophy">{r.trophyText}</Section>
      <Section title="The Bet">{r.bet}</Section>
    </Box>
  );
}

export default function Rivalry() {
  const { items, isSample } = useContent<RivalryItem>('rivalries', RIVALRIES_SEED);
  const all = useAllSeasonTeams();
  const games = useLeagueGames();
  const latest = all.seasons[all.seasons.length - 1]?.teams ?? [];

  // The most recent season with a champion; only that champion wears the tag.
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
    // A final spans two weeks on a combined score, so it is left out of the averages but counts as one decided game.
    const isFinal = (g: Game) => g.playoff && g.week === CHAMPIONSHIP_WEEKS[0];
    const recent = meetings.filter(g => !isFinal(g));
    const live = meetings.length > 0;
    const side = (t: Team | undefined, name: string, saved: number, won: (g: Game) => boolean, pts: (g: Game) => number): Side => ({
      name: t?.user?.display_name ?? t?.short ?? name,
      wins: live ? meetings.filter(won).length : saved,
      avg: recent.length ? recent.reduce((n, g) => n + pts(g), 0) / recent.length : undefined,
      high: recent.length ? Math.max(...recent.map(pts)) : undefined,
      champ: t && t.id === champId ? `${champSeason} Champion` : undefined,
    });
    return {
      a: side(ta, r.a, r.winsA, g => g.pts > g.oppPts, g => g.pts),
      b: side(tb, r.b, r.winsB, g => g.oppPts > g.pts, g => g.oppPts),
      meta: { meetings: meetings.length, playoff: meetings.filter(g => g.playoff).length },
    };
  };

  return (
    <>
      <DisplayTitle accent="gold">RIVALRY CARDS</DisplayTitle>
      <Box sx={{ textAlign: 'center', color: color.muted, fontSize: 12, fontWeight: 700, maxWidth: 760, mx: 'auto', mt: 1, mb: 3 }}>
        Same rival, Week 4, every year. {word(items.length)} cross-division pairings that cover all 12 teams.
      </Box>
      {isSample && <Box sx={{ textAlign: 'center', mb: 2 }}><SampleNote /></Box>}
      {items.length === 0 ? <EmptyState /> : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3.25, maxWidth: 960, mx: 'auto' }}>
          {items.map(r => { const x = build(r); return <Card key={r.id} r={r} a={x.a} b={x.b} meta={x.meta} />; })}
        </Box>
      )}
    </>
  );
}
