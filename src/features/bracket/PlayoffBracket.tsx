import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import { useQueries } from '@tanstack/react-query';
import { record, type Team } from '../../lib/league';
import { sleeperApi } from '../../lib/sleeper/api';
import type { SleeperMatchup } from '../../lib/sleeper/types';
import { color, font, inkOn, smallShadow } from '../../theme/tokens';
import { TeamAvatar } from '../../ui';
import { BYE_H, CARD_W, COL_GAP, ROW_Y, layoutConferenceBracket, weekText, type Group, type Node, type Slot } from './model';

type Props = {
  groups: Group[];
  leagueId: string | undefined;
  playoffStart: number;
  /** Current NFL week: decides what is live, what is final, and which weeks keep refreshing. */
  nflWeek: number;
  kind: 'playoff' | 'toilet';
  /** Freezes the bracket as of this week: later weeks read as not yet played and never refresh. Used by articles. */
  asOfWeek?: number;
  /** Shrink the whole bracket to fit instead of switching to round tabs on narrow screens. */
  fit?: boolean;
};

type Side = { team?: Team; seed?: number; label?: string; pts: number };
type Result = { sides: [Side, Side]; final: boolean; live: boolean; winner?: Team; loser?: Team };

const CONF_COLOR: Record<string, string> = { NFC: color.blue, AFC: color.red };
/** Below this width the bracket would shrink past readability, so it becomes round tabs instead. */
const MIN_DESKTOP = 720;

export default function PlayoffBracket({ groups, leagueId, playoffStart, nflWeek, kind, asOfWeek, fit }: Props) {
  const accent = kind === 'toilet' ? color.toilet : color.green;
  const accentText = kind === 'toilet' ? color.toiletText : color.green;
  const layout = layoutConferenceBracket(groups, playoffStart, kind);
  const weeks = layout ? [...new Set(layout.nodes.flatMap(n => n.weeks))].sort((a, b) => a - b) : [];
  const scoreQs = useQueries({
    queries: weeks.map(w => ({
      queryKey: ['sleeper', 'matchups', leagueId, w],
      queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.matchups(leagueId!, w, signal),
      enabled: !!leagueId,
      refetchInterval: asOfWeek === undefined && w <= nflWeek ? 60_000 : (false as const),
    })),
  });
  const byWeek = new Map<number, SleeperMatchup[] | undefined>(weeks.map((w, i) => [w, scoreQs[i].data]));
  const ptsOf = (t: Team, wks: number[]) => wks.reduce((sum, w) => sum + (asOfWeek !== undefined && w > asOfWeek ? 0 : byWeek.get(w)?.find(x => x.roster_id === t.rosterId)?.points ?? 0), 0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [picked, setPicked] = useState<number>();

  if (!layout) return null;

  // Resolve every match in column order, so later rounds can read earlier winners.
  const results = new Map<string, Result>();
  const sideOf = (s: Slot, wks: number[]): Side => {
    if (s.kind === 'team') return { team: s.team, seed: s.seed, pts: ptsOf(s.team, wks) };
    const src = results.get(s.id);
    // In the Toilet Bowl the loser advances (to avoid last place you want to win), so the slot that moves on reads "Loser".
    const toilet = kind === 'toilet';
    const who = (s.take === 'w') !== toilet ? 'Winner' : 'Loser';
    const got = s.take === 'w' ? src?.winner : src?.loser;
    if (src?.final && got) {
      const seed = src.sides.find(x => x.team === got)?.seed;
      return { team: got, seed, pts: ptsOf(got, wks) };
    }
    const from = layout.nodes.find(x => x.id === s.id);
    const conf = from?.conference;
    let label = `${who} of earlier game`;
    if (conf && s.id.endsWith('-r1')) label = `${who} of ${conf} wild card`;
    else if (conf && s.id.endsWith('-cf')) label = !toilet && s.take === 'w' ? `${conf} Champion` : `${who} of ${conf} conference final`;
    return { label, pts: 0 };
  };
  for (const n of [...layout.nodes].filter(n => n.type === 'match').sort((a, b) => a.col - b.col)) {
    const [a, b] = n.slots!;
    const sides: [Side, Side] = [sideOf(a, n.weeks), sideOf(b, n.weeks)];
    const played = sides[0].pts > 0 || sides[1].pts > 0;
    const last = n.weeks[n.weeks.length - 1];
    const final = !!sides[0].team && !!sides[1].team && played && nflWeek > last;
    const live = !final && !!sides[0].team && !!sides[1].team && played && nflWeek >= n.weeks[0];
    // The team that moves on: the higher score in the playoffs, the lower score in the Toilet Bowl.
    const higher = sides[1].pts > sides[0].pts ? sides[1].team : sides[0].team;
    const lower = sides[1].pts > sides[0].pts ? sides[0].team : sides[1].team;
    const winner = final ? (kind === 'toilet' ? lower : higher) : undefined;
    const loser = final ? (winner === sides[0].team ? sides[1].team : sides[0].team) : undefined;
    results.set(n.id, { sides, final, live, winner, loser });
  }
  const finalNode = layout.nodes.find(n => n.id === layout.finalId)!;
  const champ = results.get(layout.finalId)?.winner;

  const firstOpen = layout.columns.findIndex((_, c) => layout.nodes.some(n => n.col === c && n.type === 'match' && !results.get(n.id)?.final));
  const activeCol = picked ?? (firstOpen === -1 ? layout.columns.length - 1 : firstOpen);

  const Card = ({ n }: { n: Node }) => {
    const r = results.get(n.id)!;
    const edge = r.final || r.live ? accent : color.line;
    const wk = weekText(n.weeks).replace('WEEKS ', 'WK ').replace(' + ', '+').replace('WEEK ', 'WK ');
    const label = `${n.conference ?? n.label} · ${wk}`;
    return (
      <Box sx={{ width: CARD_W, maxWidth: '100%', background: color.card, border: `2.5px solid ${edge}`, borderRadius: '12px', boxShadow: smallShadow, overflow: 'hidden', boxSizing: 'border-box' }}>
        <Box sx={{ height: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 1.25, background: color.card2, fontSize: 10, fontWeight: 800, letterSpacing: '0.08em', whiteSpace: 'nowrap', color: r.final || r.live ? accent : color.muted }}>
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center' }}>
            {r.live && <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', background: accent, mr: '5px', boxShadow: '0 0 0 3px rgba(61,220,151,.25)', animation: 'bracketPulse 1.4s ease-in-out infinite', '@keyframes bracketPulse': { '50%': { opacity: 0.35 } } }} />}
            {r.final ? 'FINAL' : r.live ? 'LIVE' : 'SCHEDULED'}
          </Box>
          <span>{label}</span>
        </Box>
        {r.sides.map((s, i) => (
          <Box key={i}>
            {i === 1 && <Box sx={{ borderTop: `1.5px solid ${color.line}` }} />}
            <Row side={s} showScore={r.final || r.live} isWinner={!!r.winner && s.team === r.winner} dim={kind === 'playoff' && r.final && !!r.winner && s.team !== r.winner} accent={accent} />
          </Box>
        ))}
      </Box>
    );
  };

  const ByeCard = ({ n }: { n: Node }) => (
    <Box sx={{ width: CARD_W, maxWidth: '100%', height: BYE_H, background: color.card, border: `2.5px solid ${color.line}`, borderRadius: '12px', boxShadow: smallShadow, display: 'flex', alignItems: 'center', gap: 1, px: 1.25, boxSizing: 'border-box' }}>
      <Box sx={{ fontFamily: font.display, fontSize: 13, color: color.gold, width: 14, textAlign: 'center' }}>{n.seed}</Box>
      <TeamAvatar team={n.team!} size={26} radius="50%" />
      <Box sx={{ flex: 1, minWidth: 0, fontWeight: 800, fontSize: 12, letterSpacing: '0.04em', textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.team!.short}</Box>
      <Box component="span" sx={{ background: accent, color: color.ground, borderRadius: 999, px: 1.1, py: '2px', fontSize: 11, fontWeight: 800, letterSpacing: '0.12em' }}>BYE</Box>
    </Box>
  );

  const pill = (c: string) => (
    <Box component="span" sx={{ display: 'inline-block', background: kind === 'toilet' ? color.toilet : CONF_COLOR[c] ?? color.cream, color: kind === 'toilet' ? color.ground : inkOn(CONF_COLOR[c] ?? color.cream), borderRadius: 999, px: 2, py: '5px', fontFamily: font.display, fontSize: 20, letterSpacing: '0.08em' }}>{c}</Box>
  );

  const legend = (
    <Box sx={{ display: 'flex', gap: 2.75, justifyContent: 'center', flexWrap: 'wrap', fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, mt: 2.5 }}>
      <Dot c={accent} t="LIVE / ADVANCED" />
      <Dot c={color.gold} t="SEED" />
      <Dot c={color.line} t="UPCOMING" />
      <span>SEED 1 EARNS A BYE · PLACEMENT GAMES FOLLOW</span>
    </Box>
  );

  const shell = { background: color.card, border: `2.5px solid ${color.cream}`, borderRadius: '24px', p: { xs: 2, md: 3.25 }, boxShadow: '5px 5px 0 #000', boxSizing: 'border-box' as const, minWidth: 0, mb: 4.25 };

  // Even a shrink-to-fit bracket is unreadable on a phone, so it gets the round tabs there.
  const mobile = width > 0 && width < (fit ? 520 : MIN_DESKTOP);
  let body;
  if (mobile) {
    const here = layout.nodes.filter(n => n.col === activeCol);
    body = (
      <>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap', mb: 2.5 }}>
          {layout.columns.map((c, i) => (
            <Box key={c.label} component="button" type="button" onClick={() => setPicked(i)} sx={{ border: `2.5px solid ${i === activeCol ? accent : color.line}`, background: i === activeCol ? accent : 'transparent', color: i === activeCol ? color.ground : color.cream, borderRadius: 999, px: 2, py: 0.75, fontWeight: 800, fontSize: 11, letterSpacing: '0.1em', cursor: 'pointer', fontFamily: font.body }}>{c.label}</Box>
          ))}
        </Box>
        <Box sx={{ textAlign: 'center', fontSize: 11, fontWeight: 800, letterSpacing: '0.16em', color: accentText, mb: 2 }}>{weekText(layout.columns[activeCol].weeks)}</Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center' }}>
          {[...here].sort((a, b) => a.y - b.y).map(n => (n.type === 'bye' ? <ByeCard key={n.id} n={n} /> : <Card key={n.id} n={n} />))}
          {activeCol === layout.columns.length - 1 && champ && <Box sx={{ fontFamily: font.display, fontSize: 22, color: color.gold, textAlign: 'center' }}>{kind === 'playoff' ? 'CCFL CHAMPION' : 'TOILET KING'}: {champ.short.toUpperCase()}</Box>}
        </Box>
      </>
    );
  } else {
    const scale = width > 0 ? Math.min(1, width / layout.width) : 1;
    const lines: Array<{ d: string; on: boolean }> = [];
    for (const n of layout.nodes) {
      if (n.type !== 'match') continue;
      n.slots!.forEach((s, idx) => {
        if (s.kind === 'from' && s.take === 'l') return; // placement games have no connector lines
        const srcId = s.kind === 'from' ? s.id : s.byeId;
        const src = srcId ? layout.nodes.find(o => o.id === srcId) : undefined;
        if (!src) return;
        const x1 = src.x + CARD_W;
        const y1 = src.y + src.h / 2;
        const y2 = n.y + ROW_Y[idx];
        const xm = x1 + COL_GAP / 2;
        lines.push({ d: `M${x1} ${y1} H${xm} V${y2} H${n.x}`, on: s.kind === 'from' && !!results.get(s.id)?.final });
      });
    }
    body = (
      <Box sx={{ height: 44 + layout.height * scale, overflow: 'hidden' }}>
        <Box sx={{ position: 'relative', width: layout.width, height: layout.height, mt: '44px', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          {layout.columns.map((c, i) => (
            <Box key={c.label} sx={{ position: 'absolute', left: i * (CARD_W + COL_GAP), top: -34, width: CARD_W, textAlign: 'center', fontSize: 11, fontWeight: 800, letterSpacing: '0.16em', color: i === activeCol ? accent : color.muted }}>
              {kind === 'toilet' && i === 2 ? 'TOILET BOWL FINAL' : c.label} · {weekText(c.weeks)}
            </Box>
          ))}
          <svg width={layout.width} height={layout.height} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
            {lines.map((l, i) => <path key={i} d={l.d} fill="none" stroke={l.on ? accent : color.line} strokeWidth={3} strokeLinejoin="round" />)}
          </svg>
          {layout.groups.map(g => <Box key={g.conference} sx={{ position: 'absolute', left: 0, top: g.y }}>{pill(g.conference)}</Box>)}
          {layout.nodes.map(n => (
            <Box key={n.id} sx={{ position: 'absolute', left: n.x, top: n.y }}>{n.type === 'bye' ? <ByeCard n={n} /> : <Card n={n} />}</Box>
          ))}
          <Box sx={{ position: 'absolute', left: finalNode.x, top: finalNode.y - 176, width: CARD_W, textAlign: 'center' }}>
            <Box sx={{ position: 'relative', width: 118, height: 118, mx: 'auto' }}>
              <svg width="118" height="118" viewBox="0 0 100 100" aria-hidden="true">
                <path d="M30 18h40v24a20 20 0 0 1-40 0z" fill={champ ? color.gold : kind === 'toilet' ? color.toilet : color.line} stroke={color.ground} strokeWidth="4" strokeLinejoin="round" />
                <path d="M30 26H16c0 14 7 22 16 24M70 26h14c0 14-7 22-16 24" fill="none" stroke={color.ground} strokeWidth="4" strokeLinecap="round" />
                <path d="M50 62v14M34 84h32" stroke={color.ground} strokeWidth="6" strokeLinecap="round" />
                {!champ && <path d="M38 24v14" stroke={color.cream} strokeWidth="4" strokeLinecap="round" />}
              </svg>
              {champ && <Box sx={{ position: 'absolute', left: 37, top: 16 }}><TeamAvatar team={champ} size={44} radius="50%" /></Box>}
            </Box>
          </Box>
          <Box sx={{ position: 'absolute', left: finalNode.x, top: finalNode.y - 52, width: CARD_W, textAlign: 'center' }}>
            <Box component="span" sx={{ display: 'inline-block', background: color.cream, color: color.ground, px: 2.75, py: 0.5, fontFamily: font.display, fontSize: champ ? 16 : 22, letterSpacing: '0.08em', clipPath: 'polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%)', lineHeight: 1.15 }}>
              {champ && <Box component="span" sx={{ display: 'block', fontSize: 20 }}>{champ.short.toUpperCase()}</Box>}
              {kind === 'playoff' ? 'CCFL CHAMPION' : 'TOILET KING'}
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={shell}>
      <Box ref={wrapRef}>{body}</Box>
      {legend}
    </Box>
  );
}

function Dot({ c, t }: { c: string; t: string }) {
  return <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}><Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', background: c }} />{t}</Box>;
}

function Row({ side, showScore, isWinner, dim, accent }: { side: Side; showScore: boolean; isWinner: boolean; dim: boolean; accent: string }) {
  const t = side.team;
  return (
    <Box sx={{ height: 34, display: 'flex', alignItems: 'center', gap: 1, px: 1.25, background: isWinner ? 'rgba(61,220,151,.14)' : 'transparent', opacity: dim ? 0.45 : 1, color: t ? color.cream : color.muted }}>
      {side.seed != null ? <Box sx={{ fontFamily: font.display, fontSize: 13, color: color.gold, width: 14, textAlign: 'center' }}>{side.seed}</Box> : null}
      {t ? <TeamAvatar team={t} size={26} radius="50%" /> : <Box sx={{ width: 26, height: 26, borderRadius: '50%', border: `2px dashed ${color.line}`, flex: 'none' }} />}
      <Box sx={{ flex: 1, minWidth: 0, fontWeight: 800, fontSize: t ? 12 : 11, letterSpacing: t ? '0.04em' : '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {isWinner && <Box component="span" sx={{ color: accent, mr: 0.5 }}>&#9654;</Box>}
        {t ? t.short : side.label}
      </Box>
      {showScore && t ? (
        <Box sx={{ fontFamily: font.display, fontSize: 20, minWidth: 52, textAlign: 'right', color: isWinner ? accent : color.cream }}>{side.pts.toFixed(1)}</Box>
      ) : t ? (
        <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted }}>{record(t)}</Box>
      ) : null}
    </Box>
  );
}
