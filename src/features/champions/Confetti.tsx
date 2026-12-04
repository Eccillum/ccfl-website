import { useMemo } from 'react';
import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { color } from '../../theme/tokens';

const fall = keyframes`
  0%   { top: -6%; transform: translateX(0) rotate(0deg); opacity: 0; }
  6%   { opacity: 1; }
  100% { top: 104%; transform: translateX(var(--drift)) rotate(var(--spin)); opacity: 1; }
`;

const COLORS = [color.gold, color.red, color.blue, color.green, color.cream, '#FF7EB6', '#B79CFF'];

/** Confetti drifting down over its (relatively positioned) parent. Decorative; off for reduced motion. */
export default function Confetti({ count = 46 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        // Deterministic pseudo-random so renders are stable.
        const r = (n: number) => { const x = Math.sin((i + 1) * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
        return {
          left: `${r(1) * 100}%`,
          w: 6 + r(2) * 7,
          h: 8 + r(3) * 9,
          bg: COLORS[Math.floor(r(4) * COLORS.length)],
          dur: 5 + r(5) * 6,
          delay: -r(6) * 10,
          drift: `${(r(7) - 0.5) * 120}px`,
          spin: `${(r(8) > 0.5 ? 1 : -1) * (360 + r(9) * 720)}deg`,
          round: r(10) > 0.7,
          still: `${r(11) * 100}%`,
        };
      }),
    [count],
  );
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 2, borderRadius: 'inherit' }}>
      {pieces.map((p, i) => (
        <Box
          key={i}
          component="span"
          sx={{
            position: 'absolute', top: 0, left: p.left, width: p.w, height: p.round ? p.w : p.h, background: p.bg, borderRadius: p.round ? '50%' : '2px',
            '--drift': p.drift, '--spin': p.spin,
            animation: `${fall} ${p.dur}s linear ${p.delay}s infinite`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none', top: p.still, transform: `rotate(${parseFloat(p.still) * 3.6}deg)` },
          }}
        />
      ))}
    </Box>
  );
}
