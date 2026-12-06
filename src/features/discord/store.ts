// Discord linking. The browser only asks the Cloud Functions for a code and the link status; the bot does the linking.
import { httpsCallable } from 'firebase/functions';
import { fns } from '../../lib/firebase';

export type LinkStatus = { linked: boolean; discordUsername?: string; linkedAt?: number; pendingCodeExpiresAt?: number };
export type LinkCode = { code: string; expiresAt: number };

async function call<O>(name: string): Promise<O> {
  if (!fns) throw new Error('Firebase is not configured.');
  return (await httpsCallable<undefined, O>(fns, name)()).data;
}
export const getLinkStatus = () => call<LinkStatus>('getDiscordLinkStatus');
export const createLinkCode = () => call<LinkCode>('createDiscordLinkCode');
