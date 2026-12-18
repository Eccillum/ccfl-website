import { Children, type ComponentProps, type ElementType, type ReactNode } from 'react';
import Box, { type BoxProps } from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';
import { color, font, hardShadow, outline, textColor, titleShadow, type Accent } from '../theme/tokens';

type Sx = SxProps<Theme>;

const mergeSx = (base: Sx, extra?: Sx): Sx => [base, ...(Array.isArray(extra) ? extra : extra ? [extra] : [])] as Sx;

// ---- Shell / Card ----

/** The big rounded panel every page sits in. */
export function Shell({ children, sx, ...rest }: BoxProps) {
  return (
    <Box
      sx={mergeSx(
        { background: color.shell, borderRadius: { xs: '24px', md: '44px' }, p: { xs: 2, sm: 3, md: '30px' }, minWidth: 0 },
        sx,
      )}
      {...rest}
    >
      {children}
    </Box>
  );
}

type CardProps = BoxProps & { tone?: 'card' | 'card2' | 'row'; pad?: number | string | Record<string, number | string>; flat?: boolean; accent?: Accent };

/** Dark card with cream outline and a hard black drop shadow. */
export function Card({ tone = 'card', pad = { xs: 1.75, sm: 2.75 }, flat, accent, sx, children, ...rest }: CardProps) {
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
          overflowWrap: 'anywhere',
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

type Look = { variant: BannerStyle; accent: Accent };

/** A fixed look for every section title, chosen so titles on the same page never match. */
const TITLE_LOOKS: Record<string, Look> = {
  // Profiles
  'year season': { variant: 'sticker', accent: 'gold' },
  'career stats': { variant: 'ribbon', accent: 'blue' },
  'playoff stats': { variant: 'scoreboard', accent: 'gold' },
  'season history': { variant: 'tape', accent: 'red' },
  versus: { variant: 'chevron', accent: 'red' },
  'jump to profile': { variant: 'highlight', accent: 'gold' },
  // Standings
  afc: { variant: 'ticket', accent: 'red' },
  nfc: { variant: 'script', accent: 'blue' },
  'league table': { variant: 'label', accent: 'red' },
  'toilet bowl seeds': { variant: 'stamp', accent: 'red' },
  // Records and champions
  'all-time standings': { variant: 'neon', accent: 'blue' },
  records: { variant: 'retro', accent: 'red' },
  'season champions': { variant: 'marquee', accent: 'gold' },
  banners: { variant: 'ribbon', accent: 'red' },
  // Contracts and cap
  'your cap': { variant: 'sticker', accent: 'blue' },
  'expiring contracts': { variant: 'neon', accent: 'green' },
  'roster and contracts': { variant: 'tape', accent: 'blue' },
  'cap hit by season': { variant: 'chevron', accent: 'blue' },
  actions: { variant: 'label', accent: 'gold' },
  'your opening salaries': { variant: 'highlight', accent: 'blue' },
  'your offer': { variant: 'ribbon', accent: 'gold' },
  'offer history': { variant: 'scoreboard', accent: 'red' },
  'fifth-year option': { variant: 'stamp', accent: 'blue' },
};

const FALLBACK_LOOKS: Look[] = [
  { variant: 'ticket', accent: 'gold' }, { variant: 'neon', accent: 'red' }, { variant: 'highlight', accent: 'blue' },
  { variant: 'chevron', accent: 'gold' }, { variant: 'tape', accent: 'blue' }, { variant: 'ribbon', accent: 'gold' },
];

function textOf(node: ReactNode): string {
  return Children.toArray(node).map(c => (typeof c === 'string' || typeof c === 'number' ? String(c) : '')).join('');
}

/**
 * Section heading on a dashed rail. With no `variant` it picks one of the banner looks from the title text, so a
 * page gets a mix and each title keeps the same look every time. Pass `variant="plain"` for plain text (admin tools).
 * `bg` is the colour the heading sits on, so the rail breaks cleanly behind it.
 */
export function SectionTitle({ children, sub, sx, variant, accent, bg = color.shell }: { children: ReactNode; sub?: ReactNode; sx?: Sx; variant?: BannerStyle; accent?: Accent; bg?: string }) {
  const text = textOf(children).trim().toLowerCase();
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const auto = TITLE_LOOKS[/^\d{4} season$/.test(text) ? 'year season' : text] ?? FALLBACK_LOOKS[h % FALLBACK_LOOKS.length];
  return (
    <Box sx={mergeSx({ my: '30px' }, sx)}>
      <Rail variant={variant ?? auto.variant} accent={accent ?? auto.accent} bg={bg}>{children}</Rail>
      {sub && (
        <Box sx={{ textAlign: 'center', color: color.muted, fontSize: 12, fontWeight: 600, mt: 0.75 }}>{sub}</Box>
      )}
    </Box>
  );
}

export type BannerStyle = 'ticket' | 'sticker' | 'stamp' | 'script' | 'marquee' | 'ribbon' | 'highlight' | 'tape' | 'scoreboard' | 'retro' | 'chevron' | 'neon' | 'label' | 'plain';

const TITLE_FONT = { fontFamily: font.display, fontWeight: 400, textTransform: 'uppercase', textAlign: 'center', m: 0 } as const;

/** Section banner. Each `variant` is a different look, so a page can mix them. */
function BannerTitle({ variant, accent, children }: { variant: BannerStyle; accent: Accent; children: ReactNode }) {
  const c = color[accent];
  switch (variant) {
    case 'ticket':
      // Cream ticket stub with notched ends and a hard shadow, tilted slightly.
      return (
        <Box sx={{ filter: `drop-shadow(5px 5px 0 ${color.black})`, transform: 'rotate(-1.5deg)', maxWidth: '100%' }}>
          <Box component="h2" sx={{ ...TITLE_FONT, px: { xs: 4, md: 8 }, py: { xs: 0.75, md: 1 }, background: color.cream, color: color.ground, fontSize: { xs: 22, md: 34 }, letterSpacing: '0.05em', clipPath: 'polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%)', borderBottom: `5px solid ${c}` }}>{children}</Box>
        </Box>
      );
    case 'sticker':
      // Bright pill sticker with a thick dark outline, tilted the other way.
      return (
        <Box component="h2" sx={{ ...TITLE_FONT, px: { xs: 3, md: 4.5 }, py: { xs: 0.75, md: 1 }, background: c, color: color.ground, fontSize: { xs: 22, md: 32 }, letterSpacing: '0.06em', borderRadius: 999, border: `3px solid ${color.cream}`, boxShadow: `4px 4px 0 ${color.black}`, transform: 'rotate(1.5deg)' }}>{children}</Box>
      );
    case 'stamp':
      // Rubber-stamp: outlined, no fill, double border, tilted.
      return (
        <Box sx={{ border: `3px solid ${c}`, borderRadius: '12px', p: '3px', transform: 'rotate(-2deg)', opacity: 0.95 }}>
          <Box component="h2" sx={{ ...TITLE_FONT, px: { xs: 2.5, md: 4 }, py: { xs: 0.5, md: 0.75 }, border: `2px solid ${c}`, borderRadius: '4px', color: textColor(accent), fontSize: { xs: 22, md: 32 }, letterSpacing: '0.14em' }}>{children}</Box>
        </Box>
      );
    case 'script':
      // Hand-lettered script with a wavy underline.
      return (
        <Box sx={{ textAlign: 'center', transform: 'rotate(-1deg)' }}>
          <Box component="h2" sx={{ m: 0, fontFamily: font.script, fontWeight: 400, color: color.cream, fontSize: { xs: 34, md: 52 }, lineHeight: 1.1, textShadow: `3px 3px 0 ${c}` }}>{children}</Box>
          <Box aria-hidden sx={{ height: 10, mt: 0.25, mx: 'auto', maxWidth: 260, backgroundImage: `radial-gradient(circle at 5px 0, transparent 5px, ${color.gold} 5.5px, ${color.gold} 7px, transparent 7.5px)`, backgroundSize: '10px 10px', backgroundRepeat: 'repeat-x', opacity: 0.9 }} />
        </Box>
      );
    case 'marquee':
      // Theatre marquee: dark plate with a dotted bulb border.
      return (
        <Box sx={{ p: '6px', borderRadius: '12px', background: color.card, border: `3px dotted ${color.gold}`, boxShadow: `0 0 0 3px ${color.card}, 4px 4px 0 3px ${color.black}` }}>
          <Box component="h2" sx={{ ...TITLE_FONT, px: { xs: 2.5, md: 5 }, py: { xs: 0.5, md: 0.75 }, color: color.gold, fontSize: { xs: 22, md: 32 }, letterSpacing: '0.1em', textShadow: `0 0 10px ${color.gold}66` }}>{children}</Box>
        </Box>
      );
    case 'ribbon': {
      // Banner ribbon with folded, notched tails behind the plate.
      const ink = accent === 'blue' || accent === 'red' ? color.cream : color.ground;
      const tail = { content: '""', position: 'absolute', top: '14px', width: 46, height: '100%', background: c, filter: 'brightness(0.62)', zIndex: -1 } as const;
      return (
        <Box sx={{ position: 'relative', isolation: 'isolate', mx: { xs: 4, md: 6 }, filter: `drop-shadow(4px 4px 0 ${color.black})`, '&::before': { ...tail, left: -34, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 32% 50%)' }, '&::after': { ...tail, right: -34, clipPath: 'polygon(0 0, 100% 0, 68% 50%, 100% 100%, 0 100%)' } }}>
          <Box component="h2" sx={{ ...TITLE_FONT, px: { xs: 3, md: 5 }, py: { xs: 0.75, md: 1 }, background: c, color: ink, fontSize: { xs: 22, md: 32 }, letterSpacing: '0.07em' }}>{children}</Box>
        </Box>
      );
    }
    case 'highlight':
      // Big cream lettering with a marker swipe behind the lower half.
      return (
        <Box component="h2" sx={{ ...TITLE_FONT, px: { xs: 2, md: 3 }, color: color.cream, fontSize: { xs: 26, md: 40 }, letterSpacing: '0.04em', lineHeight: 1.15, textShadow: `3px 3px 0 ${color.black}`, background: `linear-gradient(transparent 56%, ${c}d9 56%, ${c}d9 92%, transparent 92%)`, transform: 'skewX(-5deg)' }}>{children}</Box>
      );
    case 'tape':
      // Masking tape strip with torn ends.
      return (
        <Box sx={{ filter: `drop-shadow(3px 3px 0 ${color.black})`, transform: 'rotate(1deg)', maxWidth: '100%' }}>
          <Box component="h2" sx={{ ...TITLE_FONT, px: { xs: 4, md: 6 }, py: { xs: 0.75, md: 1 }, background: '#E8D9B0', color: color.ground, fontSize: { xs: 20, md: 28 }, letterSpacing: '0.16em', clipPath: 'polygon(0 0, 100% 0, 98% 10%, 100% 20%, 98% 30%, 100% 40%, 98% 50%, 100% 60%, 98% 70%, 100% 80%, 98% 90%, 100% 100%, 0 100%, 2% 90%, 0 80%, 2% 70%, 0 60%, 2% 50%, 0 40%, 2% 30%, 0 20%, 2% 10%)' }}>{children}</Box>
        </Box>
      );
    case 'scoreboard':
      // Dark LED scoreboard plate.
      return (
        <Box sx={{ background: '#08090B', border: `4px solid ${c}`, borderRadius: '12px', boxShadow: `inset 0 0 0 2px ${color.line}, 4px 4px 0 ${color.black}`, px: { xs: 2.5, md: 4.5 }, py: { xs: 0.75, md: 1 } }}>
          <Box component="h2" sx={{ ...TITLE_FONT, fontFamily: font.mono, fontWeight: 500, color: '#FFB020', fontSize: { xs: 18, md: 26 }, letterSpacing: '0.24em', textShadow: '0 0 8px #FFB02099' }}>{children}</Box>
        </Box>
      );
    case 'retro':
      // No box: stacked colour shadows, like the page titles.
      return (
        <Box component="h2" sx={{ ...TITLE_FONT, color: color.cream, fontSize: { xs: 30, md: 46 }, letterSpacing: '0.04em', lineHeight: 1.05, textShadow: `3px 3px 0 ${c}, 6px 6px 0 ${color.black}` }}>{children}</Box>
      );
    case 'chevron': {
      // Pointed-end plate with a cream outline.
      const ink = accent === 'blue' || accent === 'red' ? color.cream : color.ground;
      const hex = 'polygon(5% 0, 95% 0, 100% 50%, 95% 100%, 5% 100%, 0 50%)';
      return (
        <Box sx={{ filter: `drop-shadow(4px 4px 0 ${color.black})`, maxWidth: '100%' }}>
          <Box sx={{ background: color.cream, clipPath: hex, p: '4px' }}>
            <Box component="h2" sx={{ ...TITLE_FONT, background: c, color: ink, clipPath: hex, px: { xs: 4, md: 7 }, py: { xs: 0.75, md: 1 }, fontSize: { xs: 22, md: 32 }, letterSpacing: '0.08em' }}>{children}</Box>
          </Box>
        </Box>
      );
    }
    case 'neon':
      // Glowing sign.
      return (
        <Box sx={{ border: `3px solid ${c}`, borderRadius: '12px', px: { xs: 2.5, md: 4.5 }, py: { xs: 0.5, md: 0.75 }, boxShadow: `0 0 14px ${c}99, inset 0 0 14px ${c}55` }}>
          <Box component="h2" sx={{ ...TITLE_FONT, color: color.cream, fontSize: { xs: 22, md: 32 }, letterSpacing: '0.12em', textShadow: `0 0 6px ${c}, 0 0 18px ${c}, 0 0 34px ${c}88` }}>{children}</Box>
        </Box>
      );
    case 'label':
      // Embossed label strip with an accent block on the left.
      return (
        <Box component="h2" sx={{ ...TITLE_FONT, background: '#111214', color: color.cream, borderLeft: `16px solid ${c}`, borderRadius: '4px', boxShadow: `3px 3px 0 ${color.black}, inset 0 0 0 2px ${color.line}`, px: { xs: 2.5, md: 4 }, py: { xs: 0.75, md: 1 }, fontSize: { xs: 20, md: 28 }, letterSpacing: '0.28em' }}>{children}</Box>
      );
    default:
      return <Box component="h2" sx={{ ...TITLE_FONT, fontSize: { xs: 22, md: 32 }, letterSpacing: '0.06em' }}>{children}</Box>;
  }
}

/** A banner title centred on a dashed rail. */
function Rail({ variant, accent, bg, children }: { variant: BannerStyle; accent: Accent; bg: string; children: ReactNode }) {
  return (
    <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', py: 1 }}>
      <Box aria-hidden sx={{ position: 'absolute', left: 0, right: 0, top: '50%', borderTop: `3px dashed ${color.line}` }} />
      <Box sx={{ position: 'relative', background: bg, px: { xs: 1.5, md: 3 }, maxWidth: '100%' }}>
        <BannerTitle variant={variant} accent={accent}>{children}</BannerTitle>
      </Box>
    </Box>
  );
}

/** Section banner with optional left/right slots on a dashed rail. Pass a `variant` to pick the look. */
export function PillBar({ title, left, right, variant = 'plain', accent = 'red' }: { title: ReactNode; left?: ReactNode; right?: ReactNode; variant?: BannerStyle; accent?: Accent }) {
  return (
    <Box sx={{ mb: 2.75 }}>
      <Rail variant={variant} accent={accent} bg={color.shell}>{title}</Rail>
      {(left || right) && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mt: 1.5, px: 0.5 }}>
          <Box sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em' }}>{left}</Box>
          <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700, letterSpacing: '0.08em', textAlign: 'right' }}>{right}</Box>
        </Box>
      )}
    </Box>
  );
}

/** Small uppercase muted caption. */
export function Label({ children, sx }: { children: ReactNode; sx?: Sx }) {
  return (
    <Box sx={mergeSx({ fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', color: color.muted, textTransform: 'uppercase' }, sx)}>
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
        { display: 'inline-block', background: bg, color: tone === 'blue' || tone === 'red' ? color.cream : color.ground, borderRadius: 999, px: '10px', py: '3px', fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' },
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
      // On touch screens every button is at least 44px tall.
      '@media (pointer: coarse)': { minHeight: 44 },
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
        { display: 'grid', gridTemplateColumns: cols, gap: { xs: '8px', sm: '10px' }, alignItems: 'center', background: color[tone], borderRadius: '12px', px: { xs: 1.25, sm: 1.5 }, py: 1 },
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
    <Box sx={{ display: 'grid', gridTemplateColumns: cols, gap: { xs: '8px', sm: '10px' }, px: { xs: 1.25, sm: 1.5 }, mb: 0.75, fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase' }}>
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
