import { useState, type FormEvent } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { submitSignupRequest } from '../lib/store/collections';
import { color } from '../theme/tokens';
import { Card, DisplayTitle, ErrorState, Pill } from '../ui';

export default function SignUp() {
  const { user } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [displayName, setDisplayName] = useState((user?.displayName ?? '').split(' ')[0]);
  const [note, setNote] = useState('');

  const request = useMutation({ mutationFn: submitSignupRequest });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    request.mutate({ username: username.trim(), email: email.trim(), displayName: displayName.trim(), note: note.trim() });
  };

  return (
    <Box sx={{ maxWidth: 560, mx: 'auto' }}>
      <DisplayTitle accent="green" size={56}>Request access</DisplayTitle>
      <Card sx={{ mt: 4 }}>
        {request.isSuccess ? (
          <Box sx={{ textAlign: 'center', display: 'grid', gap: 2 }}>
            <Box sx={{ fontWeight: 800, fontSize: 18 }}>Request sent</Box>
            <Box sx={{ color: color.muted }}>The commissioner will review it. Once approved, sign in with the same Google account.</Box>
            <Pill to="/login">Go to log in</Pill>
          </Box>
        ) : (
          <Box component="form" onSubmit={onSubmit} sx={{ display: 'grid', gap: 2 }}>
            <TextField label="Sleeper username" value={username} onChange={e => setUsername(e.target.value)} required />
            <TextField label="Google email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            <TextField label="First name" value={displayName} onChange={e => setDisplayName(e.target.value)} required helperText="Shown on your manager profile." slotProps={{ htmlInput: { maxLength: 30 } }} />
            <TextField label="Note to the commissioner" value={note} onChange={e => setNote(e.target.value)} multiline minRows={3} />
            {!isFirebaseConfigured && <ErrorState title="Requests are unavailable" error="Firebase isn't configured for this deployment." />}
            {request.error && <ErrorState error={request.error} title="Couldn't send request" />}
            <Pill variant="primary" type="submit" disabled={request.isPending || !isFirebaseConfigured}>
              {request.isPending ? 'Sending…' : 'Send request'}
            </Pill>
          </Box>
        )}
      </Card>
    </Box>
  );
}
