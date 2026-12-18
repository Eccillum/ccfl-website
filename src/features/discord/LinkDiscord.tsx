import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isFirebaseConfigured } from '../../lib/firebase';
import { color, font } from '../../theme/tokens';
import { Card, ErrorState, Label, Pill, Tag } from '../../ui';
import { DISCORD_INVITE } from './invite';
import { createLinkCode, getLinkStatus, type LinkCode } from './store';

function useCountdown(until: number | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [until]);
  return until ? Math.max(0, until - now) : 0;
}

const mmss = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

/** Profile card: link your Discord account to the league bot with a one-time code. Shown only on your own team. */
export default function LinkDiscord() {
  const qc = useQueryClient();
  const [fresh, setFresh] = useState<LinkCode | null>(null);
  // While a code is on screen, check every few seconds so the card disappears as soon as the bot links the account.
  const status = useQuery({ queryKey: ['discordLink'], queryFn: getLinkStatus, enabled: isFirebaseConfigured, retry: false, staleTime: 0, refetchInterval: q => (fresh && !q.state.data?.linked ? 4000 : false) });
  const make = useMutation({ mutationFn: createLinkCode, onSuccess: c => { setFresh(c); void qc.invalidateQueries({ queryKey: ['discordLink'] }); } });
  const left = useCountdown(fresh?.expiresAt);
  const showCode = fresh && left > 0;

  // Once linked there is nothing left to do here (unlink is /unlink in Discord), so the card goes away.
  // Wait for the answer first, otherwise the card flashes up for people who are already linked.
  if (!isFirebaseConfigured || status.isPending || status.data?.linked) return null;
  return (
    <Card tone="card2" flat sx={{ mt: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
        <Box>
          <Label>Discord</Label>
          <Box sx={{ fontFamily: font.display, fontSize: 22, mt: 0.25 }}>LINK YOUR DISCORD</Box>
        </Box>
        {status.data?.linked && <Tag tone="green">Linked{status.data.discordUsername ? ` as ${status.data.discordUsername}` : ''}</Tag>}
      </Box>
      {status.error ? <ErrorState error={status.error} title="Could not check your Discord link" /> : (
        <>
          <Box sx={{ mt: 1, color: color.muted, fontSize: 14, lineHeight: 1.55 }}>
            {status.data?.linked
              ? 'Your Discord account is linked. You can unlink any time with /unlink in the server.'
              : 'Get a one-time code, then type /link and the code in the CCFL Discord server. The code works once and expires in 10 minutes.'}
          </Box>
          {showCode && (
            <Box sx={{ mt: 1.5, textAlign: 'center' }}>
              <Box sx={{ display: 'inline-block', fontFamily: font.mono, fontWeight: 800, fontSize: 34, letterSpacing: '0.25em', pl: '0.25em', px: 2.5, py: 1, border: `3px dashed ${color.gold}`, borderRadius: '12px', color: color.gold }}>{fresh.code}</Box>
              <Box sx={{ mt: 1, fontSize: 13, color: color.muted }}>In Discord, type <Box component="span" sx={{ fontFamily: font.mono, color: color.cream }}>/link {fresh.code}</Box> · expires in {mmss(left)}</Box>
            </Box>
          )}
          {fresh && !showCode && <Box sx={{ mt: 1.5, fontSize: 13, color: color.muted }}>That code expired. Get a new one below.</Box>}
          {make.error && <Box sx={{ mt: 1, color: color.redText, fontSize: 13, fontWeight: 700 }}>{make.error.message}</Box>}
          <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Pill size="sm" href={DISCORD_INVITE} target="_blank" rel="noopener noreferrer">Join the server</Pill>
            <Pill size="sm" variant="primary" disabled={make.isPending} onClick={() => make.mutate()}>
              {make.isPending ? 'Making code…' : showCode ? 'New code' : status.data?.linked ? 'Link a different account' : 'Get my code'}
            </Pill>
          </Box>
        </>
      )}
    </Card>
  );
}
