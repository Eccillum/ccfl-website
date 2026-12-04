import { Suspense } from 'react';
import Box from '@mui/material/Box';
import { Link as RouterLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { color } from '../theme/tokens';
import { ADMIN_NAV } from './nav';
import { Dash, Loading, LogoLockup, NavPill, Pill, Tag } from '../ui';

/** Commissioner frame: compact header with the admin nav. Pages render into the Outlet. */
export default function AdminLayout() {
  const { hasFlag } = useAuth();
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
            {ADMIN_NAV.filter(item => !('flag' in item) || hasFlag(item.flag)).map(item => (
              <NavPill key={item.to} to={item.to} end={'end' in item} size="sm">{item.label}</NavPill>
            ))}
          </Box>
        </Box>
        <Dash margin="14px 0 24px" />
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
        <Dash margin="34px 0 18px" />
        <Box component="footer" sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.25, fontSize: 12, fontWeight: 700, color: color.muted }}>
          <span>&copy; {new Date().getFullYear()} CCFL. All rights reserved.</span>
          <span>Created by Newton</span>
        </Box>
      </Box>
    </Box>
  );
}
