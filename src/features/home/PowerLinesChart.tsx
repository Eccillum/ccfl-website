import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import { useQueries } from '@tanstack/react-query';
import { powerHistory } from '../../lib/powerHistory';
import { sleeperApi } from '../../lib/sleeper/api';
import type { Team } from '../../lib/league';
import { color, font, outline } from '../../theme/tokens';
import { largeAvatar } from '../../data/franchises';
import { Card, Loading, TeamAvatar } from '../../ui';

const LINE_COLORS = ['#FF6B6B', '#FFC93C', '#3DDC97', '#6EA8FF', '#B79CFF', '#FFA057', '#5FD8E8', '#A8E063', '#FF7EB6', '#8F9BFF', '#FFD6A0', '#E8C07A'];
const W = 900;
const X0 = 90;
const X1 = 820;
const Y0 = 60;
const STEP = 38.2;
const PLAYOFF_SPOTS = 6;

export default function PowerLinesChart({ teams, leagueId, throughWeek }: { teams: Team[]; leagueId: string | undefined; throughWeek: number }) {
  const last = Math.min(Math.max(throughWeek, 1), 18);
  const weekNums = Array.from({ length: last }, (_, i) => i + 1);
  const results = useQueries({
    queries: weekNums.map(w => ({
      queryKey: ['sleeper', 'matchups', leagueId, w],
      queryFn: ({ signal }: { signal: AbortSignal }) => sleeperApi.matchups(leagueId!, w, signal),
      enabled: !!leagueId,
    })),
  });
  const loading = results.some(r => r.isLoading);
  const history = powerHistory(teams, results.map(r => r.data));

  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const raf = useRef(0);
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

  if (loading && history.length === 0) return <Card><Loading label="Building the week-by-week Sofa Standings" /></Card>;
  if (history.length < 2) {
    return <Card><Box sx={{ color: color.muted, fontWeight: 600 }}>The Sofa Standings appear once two weeks of scores are in.</Box></Card>;
  }

  const n = history.length;
  const xAt = (i: number) => X0 + (i * (X1 - X0)) / (n - 1);
  const yAt = (rank: number) => Y0 + (rank - 1) * STEP;
  const final = history[n - 1].ranks;
  const ordered = [...teams].sort((a, b) => (final.get(a.rosterId) ?? 99) - (final.get(b.rosterId) ?? 99));
  const colorOf = new Map(ordered.map((t, i) => [t.rosterId, LINE_COLORS[i % LINE_COLORS.length]]));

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
      <Box sx={{ position: 'relative', background: color.card2, borderRadius: '18px', p: '6px', mt: 1.5 }}>
        <Box component="svg" viewBox={`0 0 ${W} 520`} role="img" aria-label="The Sofa Standings by week" sx={{ width: '100%', display: 'block' }}>
          <defs>
            {ordered.map(t => <clipPath key={t.id} id={`face-${t.id}`}><circle cx={X1 + 25} cy={yAt(final.get(t.rosterId) ?? teams.length)} r={16} /></clipPath>)}
          </defs>
          {history.map((h, i) => (
            <g key={h.week}>
              <line x1={xAt(i)} y1={40} x2={xAt(i)} y2={500} stroke={color.line} strokeWidth={1.5} />
              <text x={xAt(i)} y={28} fill={color.muted} fontSize={13} fontWeight={800} textAnchor="middle" fontFamily={font.body}>W{h.week}</text>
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
            const face = largeAvatar(t.avatarUrl) !== t.avatarUrl;
            return (
              <g key={t.id} opacity={progress >= 1 ? (dim(t.id) ? 0.2 : 1) : 0} style={{ transition: 'opacity .2s' }}>
                <rect x={X1 + 8} y={y - 17} width={34} height={34} rx={face ? 17 : 7} fill={color.card} stroke={color.cream} strokeWidth={1.5} />
                {t.avatarUrl && (
                  <g clipPath={face ? `url(#face-${t.id})` : undefined}>
                    <image href={t.avatarUrl} x={X1 + 9} y={y - 16} width={32} height={32} preserveAspectRatio="xMidYMid slice" />
                  </g>
                )}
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
              borderRadius: 99, pl: 0.5, pr: 1, py: 0.4, fontSize: 10, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase',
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
