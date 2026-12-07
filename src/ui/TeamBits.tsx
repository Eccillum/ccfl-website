import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';
import { color, font } from '../theme/tokens';
import { largeAvatar } from '../data/franchises';
import type { Team } from '../lib/league';

type Identity = Pick<Team, 'name' | 'short' | 'avatarUrl'> & { id?: string };

/** Square illustrated avatar; falls back to the team's initial. */
export function TeamAvatar({ team, size = 34, radius, crop }: { team: Pick<Identity, 'name' | 'avatarUrl'>; size?: number; radius?: number | string; /** Zoom flat icons so their own rounded edge and shadow are cropped away. */ crop?: boolean }) {
  // A face-only portrait (it has a fuller `-large` twin) is shown as a circle when small.
  const faceOnly = size < 100 && largeAvatar(team.avatarUrl) !== team.avatarUrl;
  const r = faceOnly ? '50%' : radius ?? Math.round(size * 0.22);
  if (!team.avatarUrl) {
    return (
      <Box
        aria-hidden
        sx={{ width: size, height: size, flex: 'none', display: 'grid', placeItems: 'center', background: color.card2, border: `2px solid ${color.line}`, borderRadius: `${r}px`, fontFamily: font.display, fontSize: size * 0.5 }}
      >
        {team.name.charAt(0).toUpperCase()}
      </Box>
    );
  }
  if (crop && !faceOnly && size < 100) {
    return (
      <Box sx={{ width: size, height: size, flex: 'none', overflow: 'hidden', borderRadius: `${r}px`, display: 'block' }}>
        <Box component="img" src={team.avatarUrl} alt="" loading="lazy" sx={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover', transform: 'scale(1.3)' }} />
      </Box>
    );
  }
  return <Box component="img" src={size >= 100 ? largeAvatar(team.avatarUrl) : team.avatarUrl} alt="" width={size} height={size} loading="lazy" sx={{ width: size, height: size, flex: 'none', display: 'block', borderRadius: typeof r === 'number' ? `${r}px` : r, objectFit: 'cover' }} />;
}

type TeamNameProps = { team: Identity; size?: number; short?: boolean; link?: boolean };

/** Avatar + display-font team name, optionally linking to the team profile. */
export function TeamName({ team, size = 30, short, link }: TeamNameProps) {
  const content = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      <TeamAvatar team={team} size={size} />
      <Box sx={{ fontFamily: font.display, fontSize: 17, letterSpacing: '0.03em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {short ? team.short : team.name}
      </Box>
    </Box>
  );
  if (link && team.id) {
    return (
      <Box component={RouterLink} to={`/profiles/${team.id}`} sx={{ minWidth: 0, '&:hover': { color: color.gold } }}>
        {content}
      </Box>
    );
  }
  return content;
}

/** Compact uppercase name chip. */
export function NamePill({ children }: { children: string }) {
  return (
    <Box sx={{ background: color.card2, borderRadius: 999, px: 1.25, py: 0.75, textAlign: 'center', fontWeight: 800, fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
      {children}
    </Box>
  );
}
