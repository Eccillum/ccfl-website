import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Team } from '../../lib/league';
import { color, font } from '../../theme/tokens';
import { TeamAvatar } from '../../ui';
import SvgAvatar from '../../ui/SvgAvatar';

export type RatingSeries = { id: string; team: Pick<Team, 'name' | 'short' | 'avatarUrl'>; values: number[] };

/** Line colors for the three leaders, checked against the card background for color-blind readers. */
const LEADERS = ['#3987e5', '#199e70', '#c98500'];
const BADGE = 12;

/** Every team's rating over time, with its logo at the end of its line. */
export default function RatingGraph({ title, caption, starts, series }: { title: string; caption?: string; starts: Array<{ year: string; i: number }>; series: RatingSeries[] }) {
  const [picked, setPicked] = useState<string>();
  const [at, setAt] = useState<number>();
  const clip = useId();
  const narrow = useMediaQuery('(max-width:599.95px)');
  const count = Math.max(0, ...series.map(s => s.values.length));
  if (count < 2) return null;

  // Phones get a taller, narrower drawing so text and logos stay readable.
  const W = narrow ? 380 : 720, H = narrow ? 400 : 360;
  const pad = { l: 34, r: 2 * BADGE + 16, t: 14, b: 26 };
  const ranked = [...series].sort((a, b) => b.values[b.values.length - 1] - a.values[a.values.length - 1]);
  const lit = picked ? ranked.filter(s => s.id === picked) : ranked.slice(0, LEADERS.length);
  const hue = (i: number) => (picked ? color.gold : LEADERS[i]);
  const all = series.flatMap(s => s.values);
  const lo = Math.floor(Math.min(...all) / 100) * 100, hi = Math.ceil(Math.max(...all) / 100) * 100;
  const x = (i: number) => pad.l + ((W - pad.l - pad.r) * i) / (count - 1);
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));
  const path = (values: number[]) => values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');

  // Logos sit level with their line's end, nudged apart so none overlap.
  const gap = 2 * BADGE + 1.5;
  const badgeY = ranked.map(s => y(s.values[s.values.length - 1]));
  for (let i = 1; i < badgeY.length; i++) badgeY[i] = Math.max(badgeY[i], badgeY[i - 1] + gap);
  for (let i = badgeY.length - 1; i >= 0; i--) badgeY[i] = Math.min(badgeY[i], i === badgeY.length - 1 ? H - BADGE - 2 : badgeY[i + 1] - gap);
  const badgeX = W - BADGE - 2;

  const season = at == null ? undefined : [...starts].reverse().find(s => s.i <= at);
  const when = season ? (at === season.i ? `${season.year} start` : `${season.year}, week ${at! - season.i}`) : 'Now';
  const shown = at ?? count - 1;
  const move = (clientX: number, box: DOMRect) => setAt(Math.max(0, Math.min(count - 1, Math.round(((((clientX - box.left) / box.width) * W - pad.l) / (W - pad.l - pad.r)) * (count - 1)))));
  const toggle = (id: string) => setPicked(current => (current === id ? undefined : id));

  return (
    <Box sx={{ my: 3, background: color.card, borderRadius: '24px', p: { xs: 1.5, sm: 2.5 } }}>
      <Box component="h2" sx={{ m: 0, mb: 1, fontFamily: font.display, fontWeight: 400, textTransform: 'uppercase', lineHeight: 1.05, fontSize: { xs: 22, sm: 28 } }}>{title}</Box>
      {/* Readout: follows the finger or pointer, and shows today's numbers otherwise. */}
      <Box aria-live="polite" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 1.5, minHeight: 46 }}>
        <Box sx={{ background: color.cream, color: color.ground, borderRadius: 999, px: 1.75, py: 0.75, fontFamily: font.display, fontSize: 16, textTransform: 'uppercase' }}>
          {at == null && !picked ? 'Now: Top 3' : when}
        </Box>
        {/* At rest the logo rings name the top three; dragging or picking a team shows numbers. */}
        {(at != null || picked) && lit.map((s, i) => (
          <Box key={s.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, background: color.card2, border: `2.5px solid ${hue(i)}`, borderRadius: 999, pl: 0.5, pr: 1.75, py: 0.4 }}>
            <TeamAvatar team={s.team} size={30} />
            <Box sx={{ fontFamily: font.display, fontSize: 16, textTransform: 'uppercase' }}>{s.team.short}</Box>
            <Box sx={{ fontFamily: font.display, fontSize: 24, lineHeight: 1, color: hue(i) }}>{s.values[shown]}</Box>
          </Box>
        ))}
      </Box>
      <Box
        component="svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. Teams from highest to lowest now: ${ranked.map(s => `${s.team.short} ${s.values[s.values.length - 1]}`).join(', ')}.`}
        onPointerMove={(e: React.PointerEvent<SVGSVGElement>) => move(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setAt(undefined)}
        sx={{ display: 'block', width: '100%', touchAction: 'pan-y', cursor: 'crosshair', '& text': { fill: color.muted, fontSize: 12, fontWeight: 700, fontFamily: font.body } }}
      >
        {Array.from({ length: (hi - lo) / 100 + 1 }, (_, i) => lo + i * 100).map(v => (
          <g key={v}><line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke={color.line} strokeWidth={v === 1500 ? 1.5 : 0.6} /><text x={0} y={y(v) + 4}>{v}</text></g>
        ))}
        {starts.map(s => (
          <g key={s.year}>{s.i > 0 && <line x1={x(s.i)} x2={x(s.i)} y1={pad.t} y2={H - pad.b} stroke={color.line} strokeDasharray="4 4" />}<text x={x(s.i) + 4} y={H - 6}>{s.year}</text></g>
        ))}
        {series.filter(s => !lit.some(l => l.id === s.id)).map(s => <path key={s.id} d={path(s.values)} fill="none" stroke={color.muted} strokeOpacity={0.22} strokeWidth={1.5} />)}
        {lit.map((s, i) => (
          <g key={s.id}>
            <path d={path(s.values)} fill="none" stroke={hue(i)} strokeWidth={picked ? 3 : 2.5} strokeLinejoin="round" />
            {at != null && <circle cx={x(shown)} cy={y(s.values[shown])} r={5} fill={hue(i)} stroke={color.card} strokeWidth={2} />}
          </g>
        ))}
        {at != null && <line x1={x(at)} x2={x(at)} y1={pad.t} y2={H - pad.b} stroke={color.cream} strokeOpacity={0.5} />}
        {ranked.map((s, rank) => {
          const i = lit.findIndex(l => l.id === s.id);
          return (
            <g key={s.id} onClick={() => toggle(s.id)} style={{ cursor: 'pointer', opacity: picked && picked !== s.id ? 0.35 : 1 }}>
              <path d={`M${x(count - 1)} ${y(s.values[s.values.length - 1])}L${badgeX - BADGE} ${badgeY[rank]}`} stroke={i >= 0 ? hue(i) : color.line} strokeWidth={i >= 0 ? 2 : 1} fill="none" />
              <SvgAvatar id={`${clip}-${s.id}`} url={s.team.avatarUrl} cx={badgeX} cy={badgeY[rank]} r={BADGE} ring={i >= 0 ? hue(i) : color.cream} />
            </g>
          );
        })}
      </Box>
      <Box sx={{ mt: 1.5, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(6, minmax(0, 1fr))' }, gap: 1 }}>
        {ranked.map(s => (
          <Box
            key={s.id} component="button" type="button" aria-pressed={picked === s.id} onClick={() => toggle(s.id)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0, cursor: 'pointer', color: color.cream, font: 'inherit',
              background: color.card2, border: picked === s.id ? `2px solid ${color.gold}` : '2px solid transparent', borderRadius: 99, pl: 0.5, pr: 1, py: 0.4,
              fontSize: 11, fontWeight: 800, textTransform: 'uppercase', opacity: picked && picked !== s.id ? 0.4 : 1, '&:hover': { opacity: 1 },
            }}
          >
            <TeamAvatar team={s.team} size={20} />
            <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.team.short}</Box>
          </Box>
        ))}
      </Box>
      {caption && <Box sx={{ mt: 1.5, fontSize: 13, color: color.muted, fontWeight: 600 }}>{caption}</Box>}
    </Box>
  );
}
