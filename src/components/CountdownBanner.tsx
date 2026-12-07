import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';
import { useActiveBanner } from '../features/banners/useBanners';
import { formatRemaining } from '../features/polls/time';
import { color, font } from '../theme/tokens';

/** A thin strip above the header counting down to the next deadline the commissioner has set. */
export default function CountdownBanner() {
  const { banner, now } = useActiveBanner();
  if (!banner) return null;
  const left = banner.live ? '' : formatRemaining(new Date(banner.at).getTime() - now);
  const body = (
    <>
      <Box component="span" sx={{ fontWeight: 800 }}>{banner.message}</Box>
      {left && <Box component="span" sx={{ fontFamily: font.display, fontSize: 18, ml: 1.5, whiteSpace: 'nowrap' }}>{left}</Box>}
    </>
  );
  const sx = { display: 'flex', justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap', gap: 0.5, textAlign: 'center', background: color.gold, color: color.ground, borderRadius: '999px', px: 2.5, py: 0.75, mt: 1.5, fontSize: 13, letterSpacing: '0.04em' } as const;
  return banner.link
    ? <Box component={RouterLink} to={banner.link} role="status" sx={{ ...sx, textDecoration: 'none', '&:hover': { filter: 'brightness(1.06)' } }}>{body}</Box>
    : <Box role="status" sx={sx}>{body}</Box>;
}
