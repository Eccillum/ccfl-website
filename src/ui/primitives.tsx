import type { ComponentProps, ElementType, ReactNode } from 'react';
import Box, { type BoxProps } from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';
import { color, font, hardShadow, outline, titleShadow, type Accent } from '../theme/tokens';

type Sx = SxProps<Theme>;

const mergeSx = (base: Sx, extra?: Sx): Sx => [base, ...(Array.isArray(extra) ? extra : extra ? [extra] : [])] as Sx;

// ---- Shell / Card ----

/** The big rounded panel every page sits in. */
export function Shell({ children, sx, ...rest }: BoxProps) {
  return (
    <Box
      sx={mergeSx(
        { background: color.shell, borderRadius: { xs: '28px', md: '44px' }, p: { xs: 2, sm: 3, md: '30px' }, minWidth: 0 },
        sx,
      )}
      {...rest}
    >
      {children}
    </Box>
  );
}

type CardProps = BoxProps & { tone?: 'card' | 'card2' | 'row'; pad?: number | string; flat?: boolean; accent?: Accent };

/** Dark card with cream outline and a hard black drop shadow. */
export function Card({ tone = 'card', pad = 2.75, flat, accent, sx, children, ...rest }: CardProps) {
  return (
    <Box
      sx={mergeSx(
        {
          background: color[tone],
          border: accent ? `2.5px solid ${color[accent]}` : outline,
          borderRadius: '24px',
          p: pad,
          boxShadow: flat ? 'none' : hardShadow,
          minWidth: 0,
        },
        sx,
      )}
      {...rest}
    >
      {children}
    </Box>
  );
}

// ---- Typography ----

type DisplayTitleProps = {
  children: ReactNode;
  accent?: Accent;
  size?: number | { xs?: number; sm?: number; md?: number };
  align?: 'left' | 'center' | 'right';
  component?: ElementType;
  sx?: Sx;
};

export function DisplayTitle({ children, accent = 'blue', size = 64, align = 'center', component = 'h1', sx }: DisplayTitleProps) {
  const fontSize = typeof size === 'number' ? { xs: Math.round(size * 0.6), md: size } : size;
  return (
    <Box
      component={component}
      sx={mergeSx(
        {
          m: 0,
          fontFamily: font.display,
          fontWeight: 400,
          lineHeight: 1,
          letterSpacing: '0.02em',
          color: color.cream,
          textAlign: align,
          fontSize,
          textShadow: titleShadow(accent),
        },
        sx,
      )}
    >
      {children}
    </Box>
  );
}

export function Dash({ margin = '18px 0', sx }: { margin?: string; sx?: Sx }) {
  return <Box sx={mergeSx({ borderTop: `3px dashed ${color.line}`, margin }, sx)} />;
}

/** Section heading: Lilita text between dashed rules. */
export function SectionTitle({ children, sub, sx }: { children: ReactNode; sub?: ReactNode; sx?: Sx }) {
  return (
    <Box sx={mergeSx({ my: '30px' }, sx)}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ flex: 1, borderTop: `3px dashed ${color.line}` }} />
        <Box
          component="h2"
          sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: { xs: 22, md: 30 }, letterSpacing: '0.06em', textTransform: 'uppercase', textAlign: 'center' }}
        >
          {children}
        </Box>
        <Box sx={{ flex: 1, borderTop: `3px dashed ${color.line}` }} />
      </Box>
      {sub && (
        <Box sx={{ textAlign: 'center', color: color.muted, fontSize: 12, fontWeight: 600, mt: 0.75 }}>{sub}</Box>
      )}
    </Box>
  );
}

/** Rounded bar with a centered title, optional left/right slots. */
export function PillBar({ title, left, right }: { title: ReactNode; left?: ReactNode; right?: ReactNode }) {
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, background: color.card2, borderRadius: 999, px: 2.5, py: 1.5, mb: 2.25 }}
    >
      <Box sx={{ minWidth: 90, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em' }}>{left}</Box>
      <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: { xs: 20, md: 30 }, letterSpacing: '0.06em', textAlign: 'center' }}>
        {title}
      </Box>
      <Box sx={{ minWidth: 90, textAlign: 'right', fontSize: 11, color: color.muted, fontWeight: 700, letterSpacing: '0.06em' }}>{right}</Box>
    </Box>
  );
}

/** Small uppercase muted caption. */
export function Label({ children, sx }: { children: ReactNode; sx?: Sx }) {
  return (
    <Box sx={mergeSx({ fontSize: 10, fontWeight: 800, letterSpacing: '0.14em', color: color.muted, textTransform: 'uppercase' }, sx)}>
      {children}
    </Box>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  return <Box component="span" sx={{ color: color.muted }}>{children}</Box>;
}

/** Monospace text for ids and raw values. */
export function Mono({ children }: { children: ReactNode }) {
  return <Box component="span" sx={{ fontFamily: font.mono, fontSize: 13, overflowWrap: 'anywhere' }}>{children}</Box>;
}

export function Tag({ children, tone = 'gold', sx }: { children: ReactNode; tone?: Accent | 'cream'; sx?: Sx }) {
  const bg = tone === 'cream' ? color.cream : color[tone];
  return (
    <Box
      component="span"
      sx={mergeSx(
        { display: 'inline-block', background: bg, color: tone === 'blue' || tone === 'red' ? color.cream : color.ground, borderRadius: 999, px: '10px', py: '3px', fontSize: 10, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' },
        sx,
      )}
    >
      {children}
    </Box>
  );
}

/** Banner ribbon with notched ends. */
export function Ribbon({ children, tone = 'cream', size = 40 }: { children: ReactNode; tone?: Accent | 'cream'; size?: number }) {
  const bg = tone === 'cream' ? color.cream : color[tone];
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', my: 0.75 }}>
      <Box
        sx={{
          background: bg,
          color: tone === 'blue' || tone === 'red' ? color.cream : color.ground,
          fontFamily: font.display,
          fontSize: { xs: Math.round(size * 0.6), md: size },
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          px: { xs: 4, md: 7 },
          py: 1.25,
          border: `3px solid ${color.black}`,
          clipPath: 'polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%)',
          textAlign: 'center',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

// ---- Pills (links and buttons) ----

type PillBase = {
  children: ReactNode;
  active?: boolean;
  variant?: 'outline' | 'primary' | 'danger';
  size?: 'sm' | 'md';
  sx?: Sx;
};
type PillProps = PillBase &
  (
    | ({ to: string } & Omit<ComponentProps<typeof RouterLink>, 'to' | 'children'>)
    | ({ href: string; to?: undefined } & Omit<ComponentProps<'a'>, 'children'>)
    | ({ to?: undefined; href?: undefined } & Omit<ComponentProps<'button'>, 'children'>)
  );

/** Pill-shaped control. Renders a router link (`to`), anchor (`href`) or button. */
export function Pill({ children, active, variant = 'outline', size = 'md', sx, ...rest }: PillProps) {
  const palette =
    variant === 'primary'
      ? { bg: color.green, fg: color.ground, bd: color.ground }
      : variant === 'danger'
        ? { bg: color.red, fg: color.cream, bd: color.black }
        : active
          ? { bg: color.cream, fg: color.ground, bd: color.cream }
          : { bg: 'transparent', fg: color.cream, bd: color.cream };
  const style: Sx = mergeSx(
    {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1,
      border: `2.5px solid ${palette.bd}`,
      borderRadius: 999,
      px: size === 'sm' ? 2 : 2.75,
      py: size === 'sm' ? '9px' : '12px',
      fontFamily: font.body,
      fontWeight: 800,
      fontSize: 12,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      textAlign: 'center',
      background: palette.bg,
      color: palette.fg,
      cursor: 'pointer',
      transition: 'background .12s, color .12s',
      '&:hover': { background: color.cream, color: color.ground },
      '&:disabled': { opacity: 0.45, pointerEvents: 'none' },
    },
    sx,
  );
  if ('to' in rest && rest.to !== undefined) {
    const { to, ...linkRest } = rest;
    return <Box component={RouterLink} to={to} sx={style} {...linkRest}>{children}</Box>;
  }
  if ('href' in rest && rest.href !== undefined) {
    return <Box component="a" sx={style} {...(rest as ComponentProps<'a'>)}>{children}</Box>;
  }
  return <Box component="button" type="button" sx={style} {...(rest as ComponentProps<'button'>)}>{children}</Box>;
}

// ---- Table-like rows ----

/** Row of grid cells: `cols` is a CSS grid-template-columns value. */
export function DataRow({ cols, children, sx, tone = 'row', ...rest }: BoxProps & { cols: string; tone?: 'row' | 'card2' | 'card' }) {
  return (
    <Box
      sx={mergeSx(
        { display: 'grid', gridTemplateColumns: cols, gap: '10px', alignItems: 'center', background: color[tone], borderRadius: '14px', px: 1.5, py: 1 },
        sx,
      )}
      {...rest}
    >
      {children}
    </Box>
  );
}

export function DataHead({ cols, labels }: { cols: string; labels: ReactNode[] }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: cols, gap: '10px', px: 1.5, mb: 0.75, fontSize: 10, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase' }}>
      {labels.map((l, i) => (
        <Box key={i}>{l}</Box>
      ))}
    </Box>
  );
}

/** Responsive grid with a minimum column width. */
export function AutoGrid({ min = 220, gap = 14, children, sx }: { min?: number; gap?: number; children: ReactNode; sx?: Sx }) {
  return (
    <Box sx={mergeSx({ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(min(${min}px, 100%), 1fr))`, gap: `${gap}px` }, sx)}>
      {children}
    </Box>
  );
}
