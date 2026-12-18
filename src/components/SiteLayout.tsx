import { Suspense, useEffect, useState } from 'react';
import SiteTicker from '../features/home/TransactionTicker';
import WrappedBanner from '../features/home/WrappedBanner';
import CountdownBanner from './CountdownBanner';
import TodoBanner from './TodoBanner';
import Box from '@mui/material/Box';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { color, font } from '../theme/tokens';
import { MAIN_NAV } from './nav';
import DiscordTab from '../features/discord/DiscordTab';
import { DISCORD_INVITE } from '../features/discord/invite';
import { Dash, Loading, LogoLockup, NavPill, Pill, Shell } from '../ui';

const FOOTER_LINKS = [
  { label: 'Standings', to: '/standings' },
  { label: 'Champions', to: '/champions' },
  { label: 'Headlines', to: '/headlines' },
  { label: 'Records', to: '/records' },
  { label: 'The Draft', to: '/draft' },
  { label: 'Questionnaires', to: '/questionnaires' },
  { label: 'Rivalry Week', to: '/rivalries' },
  { label: 'Medals', to: '/medals' },
  { label: 'Constitution', to: '/constitution' },
  { label: 'Trophy Room', to: '/trophy-room' },
  { label: 'Legal', to: '/legal' },
] as const;

function AuthPills() {
  const { user, ready, logout, isCommissioner } = useAuth();
  if (!ready) return null;
  return (
    <>
      {isCommissioner && <Pill size="sm" to="/admin">Commissioner</Pill>}
      {user ? (
        <Pill size="sm" onClick={() => void logout()} title={user.email ?? undefined}>Log out</Pill>
      ) : (
        <Pill size="sm" to="/login">Log in</Pill>
      )}
    </>
  );
}

function Header() {
  const { user, team, isCommissioner, hasFlag } = useAuth();
  const { pathname } = useLocation();
  // The page the phone menu was opened on, so moving to another page closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;
  // Managers manage only their own team, so this shows for a signed-in account linked to a team.
  // A commissioner with the flag on always sees it: the page lets them link themselves to preview.
  const showMyTeam = hasFlag('cap') && !!user && (!!team || isCommissioner);
  const links = (
    <>
      {showMyTeam && <NavPill to="/my-team">My Team</NavPill>}
      {MAIN_NAV.map(item => (
        <NavPill key={item.to} to={item.to}>{item.label}</NavPill>
      ))}
    </>
  );
  return (
    <Box component="header" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.75, pt: { xs: 1.5, sm: 2.75 }, pb: { xs: 0, sm: 0.75 } }}>
      {/* Phones: one short row, with everything else behind Menu. */}
      <Box sx={{ display: { xs: 'flex', sm: 'none' }, width: '100%', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box component={RouterLink} to="/" aria-label="CCFL home" sx={{ display: 'flex' }}>
          <LogoLockup size="sm" />
        </Box>
        <Pill size="sm" onClick={() => setOpenedOn(open ? null : pathname)} aria-expanded={open} aria-controls="phone-menu">
          {open ? 'Close \u2715' : 'Menu \u2630'}
        </Pill>
      </Box>
      {open && (
        <Box id="phone-menu" onClick={() => setOpenedOn(null)} sx={{ display: { xs: 'grid', sm: 'none' }, gridTemplateColumns: '1fr 1fr', gap: 1, width: '100%' }}>
          <Box component="nav" aria-label="Main" sx={{ display: 'contents' }}>{links}</Box>
          <Box sx={{ gridColumn: '1 / -1', display: 'flex', gap: 1, '& > *': { flex: 1 } }}><AuthPills /></Box>
          <Pill href={DISCORD_INVITE} target="_blank" rel="noopener noreferrer" sx={{ gridColumn: '1 / -1', background: '#5865F2', borderColor: '#5865F2', color: '#fff' }}>
            Join our Discord
          </Pill>
        </Box>
      )}

      <Box sx={{ display: { xs: 'none', sm: 'grid' }, gridTemplateColumns: '1fr auto 1fr', width: '100%', alignItems: 'center' }}>
        <Box />
        <Box component={RouterLink} to="/" aria-label="CCFL home">
          <LogoLockup />
        </Box>
        <Box sx={{ display: 'flex', gap: 1.25, justifyContent: 'flex-end', flexWrap: 'wrap', alignSelf: 'start' }}>
          <AuthPills />
        </Box>
      </Box>
      <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', sm: 'flex' }, flexWrap: 'wrap', gap: 1.25, justifyContent: 'center', mt: 0.75 }}>
        {links}
      </Box>
    </Box>
  );
}

function Footer() {
  const { user, hasFlag } = useAuth();
  // The cap audit stays behind the Cap flag, like the rest of the contract tools.
  const links = hasFlag('cap') && user ? [...FOOTER_LINKS, { label: 'Cap Audit', to: '/my-team/audit' }] : FOOTER_LINKS;
  return (
    <Box component="footer" sx={{ mt: 4.25, background: color.footer, borderRadius: '24px', px: { xs: 2.5, md: 3.75 }, py: 3.25 }}>
      <Box sx={{ borderTop: `3px dashed ${color.line}`, mb: 2.5 }} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, auto)', sm: 'repeat(3, auto)', md: 'repeat(5, auto)' }, gap: '16px 28px', justifyContent: 'space-between' }}>
        {links.map(l => (
          <Box key={l.to} component={RouterLink} to={l.to} sx={{ fontFamily: font.display, fontSize: 14, letterSpacing: '0.08em', textTransform: 'uppercase', '&:hover': { color: color.gold } }}>
            {l.label}
          </Box>
        ))}
      </Box>
      <Box sx={{ mt: 2.5, color: color.muted, fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <span>&copy; {new Date().getFullYear()} CCFL. Fantasy data provided by Sleeper.</span>
        <span>Created by Newton</span>
      </Box>
    </Box>
  );
}

/** Public site frame: header, page shell, footer. Pages render into the Outlet. */
export default function SiteLayout() {
  const { pathname } = useLocation();
  // The canonical link names each page's own address, so search engines treat ccfl.football as the main one.
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (link) link.href = `https://ccfl.football${pathname === '/' ? '/' : pathname.replace(/\/$/, '')}`;
  }, [pathname]);
  return (
    <Box
      sx={{
        background: color.ground, color: color.cream, minHeight: '100vh',
        // Faint football-field art that fills the empty side margins on widescreens (it fades out toward the centre).
        '&::before': {
          content: '""', position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
          backgroundImage: 'url(/bg/ccfl-site-bg.png)', backgroundRepeat: 'no-repeat', backgroundPosition: 'center top', backgroundSize: 'cover',
          display: 'none', '@media (min-width: 1100px)': { display: 'block' },
        },
      }}
    >
      <DiscordTab />
      <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 980, mx: 'auto', px: { xs: 1.5, sm: 2.5 }, pb: 7 }}>
        <CountdownBanner />
        <TodoBanner />
        <Header />
        <Dash margin="14px 0 16px" />
        <SiteTicker />
        {pathname === '/' && <WrappedBanner />}
        <main>
          <Shell key={pathname}>
            <Suspense fallback={<Loading />}>
              <Outlet />
            </Suspense>
          </Shell>
        </main>
        <Footer />
      </Box>
    </Box>
  );
}
