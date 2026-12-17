import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';
import { color, font } from '../theme/tokens';
import { largeAvatar } from '../data/franchises';
import type { Team } from '../lib/league';

type Identity = Pick<Team, 'name' | 'short' | 'avatarUrl'> & { id?: string };

/** Circular team avatar; falls back to the team's initial. */
export function TeamAvatar({ team, size = 34 }: { team: Pick<Identity, 'name' | 'avatarUrl'>; size?: number; /** Kept so older call sites compile: every avatar is a circle now. */ radius?: number | string; crop?: boolean }) {
  const url = team.avatarUrl;
  if (!url) {
    return (
      <Box
        aria-hidden
        sx={{ width: size, height: size, flex: 'none', display: 'grid', placeItems: 'center', background: color.card2, border: `2px solid ${color.line}`, borderRadius: '50%', fontFamily: font.display, fontSize: size * 0.5 }}
      >
        {team.name.charAt(0).toUpperCase()}
      </Box>
    );
  }
  // The bundled team illustrations are squares with their own rounded edge and shadow, so they are zoomed a little
  // to fill the circle. The face sits at 4 to 116 of a 128 box, so it is re-centred first. Face portraits and Sleeper photos already suit a circle and are shown as they are.
  const faceOnly = largeAvatar(url) !== url;
  const art = !faceOnly && !/sleepercdn|sleeper\.com/.test(url);
  if (art) {
    return (
      <Box sx={{ width: size, height: size, flex: 'none', overflow: 'hidden', borderRadius: '50%', display: 'block', background: color.cream }}>
        <Box component="img" src={url} alt="" loading="lazy" sx={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover', transformOrigin: '46.875% 46.875%', transform: 'translate(3.125%, 3.125%) scale(1.18)' }} />
      </Box>
    );
  }
  return <Box component="img" src={size >= 100 ? largeAvatar(url) : url} alt="" width={size} height={size} loading="lazy" sx={{ width: size, height: size, flex: 'none', display: 'block', borderRadius: '50%', objectFit: 'cover' }} />;
}

type TeamNameProps = { team: Identity; size?: number; short?: boolean; link?: boolean };

/** Avatar + display-font team name, optionally linking to the team profile. */
export function TeamName({ team, size = 30, short, link }: TeamNameProps) {
  const content = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.25 }, minWidth: 0 }}>
      <TeamAvatar team={team} size={size} />
      <Box sx={{ fontFamily: font.display, fontSize: { xs: 13, sm: 17 }, lineHeight: 1.2, letterSpacing: { xs: 0, sm: '0.03em' }, textTransform: 'uppercase', minWidth: 0, whiteSpace: { xs: 'normal', sm: 'nowrap' }, overflowWrap: 'anywhere', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {short ? team.short : team.name}
      </Box>
    </Box>
  );
  if (link && team.id) {
    return (
      <Box component={RouterLink} to={`/managers/${team.id}`} sx={{ minWidth: 0, '&:hover': { color: color.gold } }}>
        {content}
      </Box>
    );
  }
  return content;
}

/** Compact uppercase name chip. */
export function NamePill({ children }: { children: string }) {
  return (
    <Box sx={{ background: color.card2, borderRadius: 999, px: 1.25, py: 0.75, textAlign: 'center', fontWeight: 800, fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
      {children}
    </Box>
  );
}
