import { Suspense, useState } from 'react';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Box from '@mui/material/Box';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { color } from '../theme/tokens';
import { ADMIN_MORE, ADMIN_NAV } from './nav';
import { Dash, Loading, LogoLockup, NavPill, Pill, Tag } from '../ui';

/** Commissioner frame: compact header with the admin nav. Pages render into the Outlet. */
function MoreMenu() {
  const { hasFlag } = useAuth();
  const { pathname } = useLocation();
  const go = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const items = ADMIN_MORE.filter(item => !('flag' in item) || hasFlag(item.flag));
  const current = items.find(i => pathname.startsWith(i.to));
  return (
    <>
      <Pill size="sm" active={!!current} onClick={(e: React.MouseEvent<HTMLElement>) => setAnchor(e.currentTarget)} aria-haspopup="menu" aria-expanded={!!anchor}>{current ? current.label : 'More'} ▾</Pill>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} slotProps={{ paper: { sx: { background: color.card2, color: color.cream, borderRadius: '12px', mt: 0.5, minWidth: 160 } } }}>
        {items.map(i => (
          <MenuItem key={i.to} selected={pathname.startsWith(i.to)} onClick={() => { setAnchor(null); go(i.to); }} sx={{ fontWeight: 800, fontSize: 13, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{i.label}</MenuItem>
        ))}
      </Menu>
    </>
  );
}

export default function AdminLayout() {
  return (
    <Box sx={{ background: color.ground, color: color.cream, minHeight: '100vh' }}>
      <Box sx={{ maxWidth: 1040, mx: 'auto', px: { xs: 1.5, sm: 2.5 }, pb: 7 }}>
        <Box component="header" sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 2.75, pb: 0.75 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Box component={RouterLink} to="/" aria-label="CCFL home">
              <LogoLockup size="sm" />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Tag>Commissioner</Tag>
              <Pill size="sm" to="/">View site</Pill>
            </Box>
          </Box>
          <Box component="nav" aria-label="Commissioner" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {ADMIN_NAV.map(item => (
              <NavPill key={item.to} to={item.to} end={'end' in item} size="sm">{item.label}</NavPill>
            ))}
            <MoreMenu />
          </Box>
        </Box>
        <Dash margin="14px 0 24px" />
        <main>
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </main>
        <Dash margin="34px 0 18px" />
        <Box component="footer" sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.25, fontSize: 12, fontWeight: 700, color: color.muted }}>
          <span>&copy; {new Date().getFullYear()} CCFL. All rights reserved.</span>
          <span>Created by Newton</span>
        </Box>
      </Box>
    </Box>
  );
}
