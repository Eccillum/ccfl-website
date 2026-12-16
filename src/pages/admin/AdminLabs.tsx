import { useState } from 'react';
import Box from '@mui/material/Box';
import Switch from '@mui/material/Switch';
import { useAuth } from '../../auth/AuthContext';
import { FLAGS, type FlagKey } from '../../features/flags';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, ErrorState, Label, Pill, Tag } from '../../ui';

/** Switch unfinished features on for your own account. Nobody else sees them. */
export default function AdminLabs() {
  const { hasFlag, setFlag, user } = useAuth();
  const [busy, setBusy] = useState<FlagKey>();
  const [error, setError] = useState<unknown>(null);

  const toggle = async (key: FlagKey, on: boolean) => {
    setBusy(key);
    setError(null);
    try {
      await setFlag(key, on);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(undefined);
    }
  };

  return (
    <>
      <AdminPageHeader title="LABS" sub="Features that are still being built. Switching one on only affects you, signed in as a commissioner." />
      <Card tone="card2" flat sx={{ mb: 2.5, fontSize: 13, color: color.muted, lineHeight: 1.5 }}>
        Saved to your account{user?.email ? ` (${user.email})` : ''}, so it follows you across devices. To let specific managers try a feature, use Testers. Everyone else never sees it until it is released.
      </Card>
      <Box sx={{ display: 'grid', gap: 1.75 }}>
        {FLAGS.map(f => {
          const on = hasFlag(f.key);
          return (
            <Card key={f.key} sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ flex: 1, minWidth: 220 }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 0.5 }}>
                  <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 26 }}>{f.label.toUpperCase()}</Box>
                  <Tag tone={on ? 'green' : 'cream'}>{on ? 'On for you' : 'Off'}</Tag>
                </Box>
                <Box sx={{ color: color.muted, lineHeight: 1.5 }}>{f.description}</Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {on && f.key === 'cap' && <Pill size="sm" to="/cap">Open</Pill>}
                {on && f.key === 'wrapped' && <Pill size="sm" href="/wrapped/index.html">Open</Pill>}
                <Label>{on ? 'On' : 'Off'}</Label>
                <Switch checked={on} disabled={busy === f.key} onChange={(_, checked) => void toggle(f.key, checked)} slotProps={{ input: { 'aria-label': `${f.label} for my account` } }} />
              </Box>
            </Card>
          );
        })}
      </Box>
      {error !== null && <Box sx={{ mt: 2 }}><ErrorState error={error} title="Could not save the flag" /></Box>}
    </>
  );
}
