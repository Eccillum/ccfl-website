import Box from '@mui/material/Box';
import { color, font } from '../theme/tokens';

/** CCFL football mark. */
export function LogoMark({ width = 76 }: { width?: number }) {
  return (
    <svg width={width} height={(width * 52) / 76} viewBox="0 0 96 64" role="img" aria-label="CCFL football mark">
      <ellipse cx="48" cy="34" rx="42" ry="24" fill={color.red} stroke={color.cream} strokeWidth="3" />
      <path d="M30 34h36M38 28v12M48 28v12M58 28v12" stroke={color.cream} strokeWidth="3" strokeLinecap="round" />
      <path d="M14 18c8-8 20-12 34-12s26 4 34 12" fill="none" stroke={color.gold} strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
    </svg>
  );
}

export function LogoLockup({ size = 'lg' }: { size?: 'sm' | 'lg' }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: size === 'lg' ? 'column' : 'row', alignItems: 'center', gap: size === 'lg' ? 0.5 : 1.5 }}>
      <LogoMark width={size === 'lg' ? 76 : 56} />
      <Box component="span" sx={{ fontFamily: font.display, fontSize: size === 'lg' ? 26 : 30, letterSpacing: '0.06em', textShadow: `2px 2px 0 ${color.red}, 4px 4px 0 ${color.black}` }}>
        CCFL
      </Box>
    </Box>
  );
}
