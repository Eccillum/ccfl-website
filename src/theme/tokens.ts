// Design tokens for the CCFL redesign (see handoff/DESIGN.md).

export const color = {
  ground: '#121316',
  shell: '#2C2F38',
  card: '#1A1C22',
  card2: '#22252D',
  row: '#262932',
  line: '#3A3D46',
  footer: '#0B0C0E',
  cream: '#F4E9D2',
  muted: '#9AA0AD',
  red: '#E0383E',
  blue: '#3E6FD1',
  gold: '#FFC93C',
  green: '#3DDC97',
  toilet: '#C8814A',
  black: '#000',
} as const;

export type Accent = 'red' | 'blue' | 'gold' | 'green';

export const font = {
  display: "'Lilita One', sans-serif",
  body: "'DM Sans', system-ui, sans-serif",
  script: "'Kaushan Script', cursive",
  mono: "'JetBrains Mono', ui-monospace, monospace",
} as const;

export const outline = `2.5px solid ${color.cream}`;
export const hardShadow = `5px 5px 0 ${color.black}`;
export const smallShadow = `4px 4px 0 ${color.black}`;

/** Offset display-text shadow used on page titles. */
export const titleShadow = (accent: Accent = 'red', step = 3) =>
  `${step}px ${step}px 0 ${color[accent]}, ${step * 2}px ${step * 2}px 0 ${color.black}`;
