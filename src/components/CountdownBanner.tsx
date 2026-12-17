import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';
import { useActiveBanner } from '../features/banners/useBanners';
import { formatRemaining } from '../features/polls/time';
import { color, font } from '../theme/tokens';

/** A strip above the header: the commissioner's message, with a countdown when it has a date. */
export default function CountdownBanner() {
  const { banner, now } = useActiveBanner();
  if (!banner) return null;
  const left = banner.live || !banner.at ? '' : formatRemaining(new Date(banner.at).getTime() - now);
  const body = (
    <>
      <Box component="span" sx={{ fontFamily: font.display, fontSize: { xs: 20, md: 28 } }}>{banner.message}</Box>
      {left && <Box component="span" sx={{ fontFamily: font.display, fontSize: { xs: 20, md: 28 }, ml: 1.5, whiteSpace: 'nowrap' }}>{left}</Box>}
    </>
  );
  const sx = { display: 'flex', justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap', gap: 0.5, textAlign: 'center', background: color.gold, color: color.ground, borderRadius: '999px', px: 2.5, py: 0.5, mt: 1.5, lineHeight: 1.15, letterSpacing: '0.03em' } as const;
  return banner.link
    ? <Box component={RouterLink} to={banner.link} role="status" sx={{ ...sx, textDecoration: 'none', '&:hover': { filter: 'brightness(1.06)' } }}>{body}</Box>
    : <Box role="status" sx={sx}>{body}</Box>;
}
