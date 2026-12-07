import type { ReactNode } from 'react';
import { color } from '../theme/tokens';

const PATHS = {
  list: 'M30 30h10M30 50h10M30 70h10M48 30h30M48 50h30M48 70h30',
  flag: 'M32 22h40v52l-20-12-20 12zM42 38h20M42 48h20',
  chat: 'M24 28h52a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H48l-16 14V68h-8a6 6 0 0 1-6-6V34a6 6 0 0 1 6-6zM36 42h28M36 54h20',
  star: 'M50 20l9 20 22 2-17 14 5 22-19-12-19 12 5-22-17-14 22-2z',
  bars: 'M26 74V40h10v34M44 74V26h10v48M62 74V48h10v26M20 78h60',
  bolt: 'M56 18L30 56h18l-6 26 28-40H52z',
  doc: 'M30 20h30l14 14v46H30zM60 20v14h14M38 48h28M38 60h28M38 72h18',
  pen: 'M50 20l22 30-22 30-22-30zM50 20v36',
  mic: 'M30 46a20 20 0 0 0 40 0M50 66v14M40 80h20',
  cup: 'M32 22h36v22a18 18 0 0 1-36 0zM32 30h-10c0 12 6 18 12 18M68 30h10c0 12-6 18-12 18M50 62v12M38 78h24',
  face: 'M24 80c4-18 48-18 52 0',
  trend: 'M20 70c10-30 20 10 30-14s20-6 30-26',
  swords: 'M24 24l40 40M76 24L36 64M24 76l10-10M76 76L66 66',
  gear: 'M50 18v10M50 72v10M18 50h10M72 50h10M27 27l7 7M66 66l7 7M73 27l-7 7M34 66l-7 7',
  img: 'M24 70l18-16 12 10 10-8 14 14',
  users: 'M18 76c2-16 36-16 40 0M56 76c2-10 24-10 26 0',
  cal: 'M22 44h56M36 20v14M64 20v14',
  banner: 'M20 32h60v24H20zM30 44h26M34 56l-6 14M66 56l6 14',
  flask: 'M42 20h16M44 20v22L26 74a6 6 0 0 0 5 8h38a6 6 0 0 0 5-8L56 42V20M34 62h32',
  bracket: 'M22 28h18v16H22M22 60h18v16H22M40 36h14v32H40M54 52h24',
  db: 'M26 30v38c0 5 11 9 24 9s24-4 24-9V30M26 49c0 5 11 9 24 9s24-4 24-9',
  code: 'M38 32L20 50l18 18M62 32l18 18-18 18M56 26L44 74',
  coin: 'M50 32v36M40 42h14a6 6 0 0 1 0 12H42a6 6 0 0 0 0 12h16',
  swap: 'M22 36h50l-10-10M78 64H28l10 10',
  shield: 'M50 18l28 10v22c0 16-12 26-28 32-16-6-28-16-28-32V28z',
} as const;

// Shapes that need more than a path.
const EXTRA: Partial<Record<IconName, ReactNode>> = {
  mic: <rect x="40" y="18" width="20" height="36" rx="10" />,
  face: <circle cx="50" cy="40" r="16" />,
  img: (
    <>
      <rect x="20" y="26" width="60" height="48" rx="6" />
      <circle cx="38" cy="42" r="6" />
    </>
  ),
  users: (
    <>
      <circle cx="38" cy="38" r="10" />
      <circle cx="66" cy="42" r="8" />
    </>
  ),
  cal: <rect x="22" y="28" width="56" height="50" rx="6" />,
  db: <ellipse cx="50" cy="30" rx="24" ry="9" />,
  gear: <circle cx="50" cy="50" r="12" />,
  coin: <circle cx="50" cy="50" r="28" />,
  pen: <circle cx="50" cy="60" r="4" />,
  trend: <circle cx="80" cy="30" r="4" />,
};

export type IconName = keyof typeof PATHS;

/** Line icons from the design's tile set. */
export function Icon({ name, size = 56, stroke = color.cream }: { name: IconName; size?: number; stroke?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      stroke={stroke}
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {EXTRA[name]}
      <path d={PATHS[name]} />
    </svg>
  );
}
