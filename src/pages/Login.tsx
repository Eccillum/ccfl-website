import { useState } from 'react';
import Box from '@mui/material/Box';
import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { color } from '../theme/tokens';
import { Card, DisplayTitle, ErrorState, Loading, Pill } from '../ui';

export default function Login() {
  const { user, ready, configured, isMember, login } = useAuth();
  const location = useLocation();
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  if (!ready) return <Loading />;
  if (user && isMember) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? '/'} replace />;
  }

  const signIn = async () => {
    setBusy(true);
    setError(null);
    try {
      await login();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 480, mx: 'auto' }}>
      <DisplayTitle accent="gold" size={56}>Log in</DisplayTitle>
      <Card sx={{ mt: 4, display: 'grid', gap: 2, textAlign: 'center' }}>
        {user ? (
          <>
            <Box sx={{ fontWeight: 700 }}>Signed in as {user.email}</Box>
            <Box sx={{ color: color.muted }}>This account isn&apos;t approved yet. Request access and the commissioner will review it.</Box>
            <Pill to="/signup" variant="primary">Request access</Pill>
          </>
        ) : (
          <>
            <Box sx={{ color: color.muted }}>Sign in with the Google account you use for the league.</Box>
            <Pill variant="primary" onClick={() => void signIn()} disabled={busy || !configured}>
              {busy ? 'Opening Google…' : 'Continue with Google'}
            </Pill>
            {!configured && <Box sx={{ color: color.muted, fontSize: 12 }}>Sign-in isn&apos;t configured for this deployment.</Box>}
            <Box sx={{ fontSize: 13, color: color.muted }}>
              New here? <Box component={RouterLink} to="/signup" sx={{ color: color.gold, fontWeight: 800 }}>Request access</Box>
            </Box>
          </>
        )}
        {error !== null && <ErrorState error={error} title="Couldn't sign in" />}
      </Card>
    </Box>
  );
}
