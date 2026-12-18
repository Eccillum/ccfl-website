import { largeAvatar } from '../../data/franchises';
import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useQueries, useQuery } from '@tanstack/react-query';
import { powerHistory, type PowerWeek } from '../../lib/powerHistory';
import { preseasonRanks, rostersAtCutoff } from '../../lib/preseasonPower';
import { sleeperApi } from '../../lib/sleeper/api';
import type { Team } from '../../lib/league';
import { color, font, outline } from '../../theme/tokens';
import { Card, Loading, TeamAvatar } from '../../ui';

const LINE_COLORS = ['#FF6B6B', '#FFC93C', '#3DDC97', '#6EA8FF', '#B79CFF', '#FFA057', '#5FD8E8', '#A8E063', '#FF7EB6', '#8F9BFF', '#FFD6A0', '#E8C07A'];
const W = 900;
const X0 = 90;
const X1 = 820;
const Y0 = 60;
const STEP = 38.2;
const PLAYOFF_SPOTS = 6;

export default function PowerLinesChart({ teams, leagueId, throughWeek }: { teams: Team[]; leagueId: string | undefined; throughWeek: number }) {
  const last = Math.min(Math.max(throughWeek, 1), 17);
  const weekNums = Array.from({ length: last }, (_, i) => i + 1);
  const results = useQueries({
    queries: weekNums.map(w => ({
      queryKey: ['sleeper', 'matchups', leagueId, w],
      queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.matchups(leagueId!, w, signal),
      enabled: !!leagueId,
    })),
  });
  // Preseason column: once the draft is finished, rank rosters as they stood when it ended.
  const drafts = useQuery({ queryKey: ['sleeper', 'drafts-meta', leagueId], queryFn: ({ signal }) => sleeperApi.drafts(leagueId!, signal), enabled: !!leagueId });
  const finished = (drafts.data ?? []).filter(d => d.status === 'complete');
  const cutoff = finished.length ? Math.max(...finished.map(d => d.last_picked ?? 0)) : 0;
  const preOn = finished.length > 0;
  const leagueQ = useQuery({ queryKey: ['sleeper', 'league', leagueId], queryFn: ({ signal }) => sleeperApi.league(leagueId!, signal), enabled: preOn });
  const rostersQ = useQuery({ queryKey: ['sleeper', 'rosters', leagueId], queryFn: ({ signal }) => sleeperApi.rosters(leagueId!, signal), enabled: preOn });
  const playersQ = useQuery({ queryKey: ['sleeper', 'players'], queryFn: ({ signal }) => sleeperApi.players(signal), staleTime: 12 * 3_600_000, gcTime: Infinity, enabled: preOn });
  const txQ = useQueries({
    queries: weekNums.map(w => ({
      queryKey: ['sleeper', 'transactions', leagueId, w],
      queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.transactions(leagueId!, w, signal),
      enabled: preOn,
    })),
  });
  const preLoading = preOn && (leagueQ.isLoading || rostersQ.isLoading || playersQ.isLoading || txQ.some(r => r.isLoading));
  const loading = results.some(r => r.isLoading) || preLoading;
  const weekly = powerHistory(teams, results.map(r => r.data));
  const pre: PowerWeek[] = preOn && leagueQ.data?.roster_positions && rostersQ.data && playersQ.data && !txQ.some(r => !r.data)
    ? [{ week: 0, ranks: preseasonRanks(rostersAtCutoff(rostersQ.data, txQ.flatMap(r => r.data ?? []), cutoff), playersQ.data, leagueQ.data.roster_positions) }]
    : [];
  const history = [...pre, ...weekly];

  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const raf = useRef(0);
  // Phones get a ranked list for one week at a time; a dozen crossing lines can't be read that small.
  const phone = useMediaQuery('(max-width:599.95px)');
  const [shown, setShown] = useState<number>();
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const play = () => {
    cancelAnimationFrame(raf.current);
    setPlaying(true);
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 4500);
      setProgress(p);
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    setProgress(0);
    raf.current = requestAnimationFrame(tick);
  };

  if (loading && history.length === 0) return <Card><Loading label="Building the week-by-week power rankings" /></Card>;
  if (history.length < 2) {
    return <Card><Box sx={{ color: color.muted, fontWeight: 600 }}>The power rankings appear once the draft is finished, then fill in week by week.</Box></Card>;
  }

  const n = history.length;
  const xAt = (i: number) => X0 + (i * (X1 - X0)) / (n - 1);
  const yAt = (rank: number) => Y0 + (rank - 1) * STEP;
  const final = history[n - 1].ranks;
  const ordered = [...teams].sort((a, b) => (final.get(a.rosterId) ?? 99) - (final.get(b.rosterId) ?? 99));
  const colorOf = new Map(ordered.map((t, i) => [t.rosterId, LINE_COLORS[i % LINE_COLORS.length]]));

  if (phone) {
    const i = Math.min(shown ?? n - 1, n - 1);
    const ranks = history[i].ranks;
    const before = i > 0 ? history[i - 1].ranks : undefined;
    const rows = [...teams].sort((a, b) => (ranks.get(a.rosterId) ?? 99) - (ranks.get(b.rosterId) ?? 99));
    const step = (label: string, to: number, glyph: string) => (
      <Box component="button" type="button" aria-label={label} disabled={to < 0 || to >= n} onClick={() => setShown(to)} sx={{ width: 42, height: 42, flex: 'none', borderRadius: '50%', border: outline, background: 'transparent', color: color.cream, fontSize: 20, cursor: 'pointer', '&:disabled': { opacity: 0.3 } }}>{glyph}</Box>
    );
    return (
      <Card>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.5 }}>
          {step('Previous week', i - 1, '\u2039')}
          <Box aria-live="polite" sx={{ fontFamily: font.display, fontSize: 20, textTransform: 'uppercase' }}>{history[i].week === 0 ? 'Preseason' : `Week ${history[i].week}`}</Box>
          {step('Next week', i + 1, '\u203a')}
        </Box>
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {rows.map(t => {
            const rank = ranks.get(t.rosterId) ?? teams.length;
            const moved = before ? (before.get(t.rosterId) ?? rank) - rank : 0;
            return (
              <Box component="li" key={t.id} sx={{ display: 'grid', gridTemplateColumns: '24px 30px minmax(0,1fr) auto', alignItems: 'center', gap: 1.25, background: color.card2, borderRadius: '12px', px: 1.25, py: 1 }}>
                <Box sx={{ fontFamily: font.display, fontSize: 18, color: color.gold, textAlign: 'center' }}>{rank}</Box>
                <TeamAvatar team={t} size={30} />
                <Box sx={{ fontFamily: font.display, fontSize: 14, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>{t.short}</Box>
                <Box sx={{ fontSize: 12, fontWeight: 800, color: moved > 0 ? color.green : moved < 0 ? color.redText : color.muted }}>{moved > 0 ? `\u25b2 ${moved}` : moved < 0 ? `\u25bc ${-moved}` : '\u2013'}</Box>
              </Box>
            );
          })}
        </Box>
      </Card>
    );
  }

  const dim = (id: string) => selected !== null && selected !== id;
  const pathFor = (t: Team) => {
    const pts = history.map((h, i) => [xAt(i), yAt(h.ranks.get(t.rosterId) ?? teams.length)] as const);
    return pts.map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`;
      const [px, py] = pts[i - 1];
      const mx = (px + x) / 2;
      return `C${mx} ${py} ${mx} ${y} ${x} ${y}`;
    }).join(' ');
  };
  const playoffY = Y0 + (PLAYOFF_SPOTS - 0.5) * STEP;

  return (
    <Card>
      <Box sx={{ color: color.muted, fontWeight: 600 }}>Where every team has ranked, week by week.</Box>
      <Box sx={{ position: 'relative', background: color.card2, borderRadius: '24px', p: '6px', mt: 1.5 }}>
        <Box component="svg" viewBox={`0 0 ${W} 520`} role="img" aria-label="Power rankings by week" sx={{ width: '100%', display: 'block' }}>
          <defs>
            {ordered.map(t => <clipPath key={t.id} id={`face-${t.id}`}><circle cx={X1 + 25} cy={yAt(final.get(t.rosterId) ?? teams.length)} r={16} /></clipPath>)}
          </defs>
          {history.map((h, i) => (
            <g key={h.week}>
              <line x1={xAt(i)} y1={40} x2={xAt(i)} y2={500} stroke={color.line} strokeWidth={1.5} />
              <text x={xAt(i)} y={28} fill={color.muted} fontSize={13} fontWeight={800} textAnchor="middle" fontFamily={font.body}>{h.week === 0 ? 'PRE' : `W${h.week}`}</text>
            </g>
          ))}
          {teams.map((_, r) => (
            <text key={r} x={40} y={Y0 + r * STEP + 5} fill={color.muted} fontSize={14} fontWeight={800} fontFamily={font.body}>{r + 1}</text>
          ))}
          <line x1={30} y1={playoffY} x2={880} y2={playoffY} stroke={color.green} strokeWidth={2} strokeDasharray="6 6" />
          <rect x={40} y={playoffY - 10} width={74} height={20} rx={10} fill={color.green} />
          <text x={77} y={playoffY + 4} fontSize={10} fontWeight={800} textAnchor="middle" fill={color.ground} fontFamily={font.body}>PLAYOFFS</text>
          {ordered.map(t => (
            <path key={t.id} d={pathFor(t)} fill="none" stroke={colorOf.get(t.rosterId)} strokeWidth={selected === t.id ? 8 : 5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} opacity={dim(t.id) ? 0.12 : 1} style={{ transition: 'opacity .2s' }} />
          ))}
          {ordered.map(t => {
            const y = yAt(final.get(t.rosterId) ?? teams.length);
            const art = !!t.avatarUrl && largeAvatar(t.avatarUrl) === t.avatarUrl && !/sleepercdn|sleeper\.com/.test(t.avatarUrl);
            const size = art ? 32 * 1.18 : 32;
            const centre = art ? 0.46875 : 0.5;
            return (
              <g key={t.id} opacity={progress >= 1 ? (dim(t.id) ? 0.2 : 1) : 0} style={{ transition: 'opacity .2s' }}>
                {/* Same zoom as TeamAvatar: the drawn team art is a square whose face is off-centre. */}
                <circle cx={X1 + 25} cy={y} r={16} fill={color.cream} />
                {t.avatarUrl && (
                  <g clipPath={`url(#face-${t.id})`}>
                    <image href={t.avatarUrl} x={X1 + 25 - size * centre} y={y - size * centre} width={size} height={size} preserveAspectRatio="xMidYMid slice" />
                  </g>
                )}
                <circle cx={X1 + 25} cy={y} r={16.5} fill="none" stroke={color.cream} strokeWidth={1.5} />
              </g>
            );
          })}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
        <Box
          component="button"
          type="button"
          onClick={play}
          disabled={playing}
          aria-label="Replay animation"
          sx={{ width: 42, height: 42, flex: 'none', borderRadius: '50%', border: outline, background: 'transparent', color: color.cream, cursor: 'pointer', display: 'grid', placeItems: 'center', '&:hover:not(:disabled)': { background: color.cream, color: color.ground }, '&:disabled': { opacity: 0.5 } }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M3 1.5v11l9-5.5z" fill="currentColor" /></svg>
        </Box>
        <Box sx={{ flex: 1, height: 8, borderRadius: 99, background: color.card2, overflow: 'hidden' }} role="presentation">
          <Box sx={{ height: '100%', width: `${progress * 100}%`, background: color.green, borderRadius: 99 }} />
        </Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(3, minmax(0, 1fr))', sm: 'repeat(6, minmax(0, 1fr))' }, gap: 1, mt: 2 }}>
        {ordered.map(t => (
          <Box
            key={t.id}
            component="button"
            type="button"
            aria-pressed={selected === t.id}
            onClick={() => setSelected(selected === t.id ? null : t.id)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0, cursor: 'pointer', color: color.cream, font: 'inherit',
              background: color.card2, border: selected === t.id ? `2px solid ${colorOf.get(t.rosterId)}` : '2px solid transparent',
              borderRadius: 99, pl: 0.5, pr: 1, py: 0.4, fontSize: 11, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase',
              opacity: dim(t.id) ? 0.4 : 1, transition: 'opacity .2s', '&:hover': { opacity: 1 },
            }}
          >
            <TeamAvatar team={t} size={20} />
            <Box sx={{ width: 8, height: 8, flex: 'none', borderRadius: '50%', background: colorOf.get(t.rosterId) }} />
            <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.short}</Box>
          </Box>
        ))}
      </Box>
    </Card>
  );
}
