import { createHash, randomInt } from 'node:crypto';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';

// Linking a Discord account to a site account. The site hands out a short one-time code; the Discord bot
// verifies it (it reads discordLinkCodes with the admin SDK) and writes discordLinks. Browsers can read neither.

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I, O, 0 or 1
const CODE_LENGTH = 8;
const CODE_TTL_MS = 10 * 60 * 1000;

const hashCode = (code: string) => createHash('sha256').update(code.trim().toUpperCase()).digest('hex');

async function member(req: CallableRequest) {
  const email = req.auth?.token.email?.toLowerCase();
  if (!email) throw new HttpsError('unauthenticated', 'Sign in first.');
  const user = (await getFirestore().collection('approvedUsers').doc(email).get()).data();
  if (!user) throw new HttpsError('permission-denied', 'Only league members can link Discord.');
  return { email, rosterId: typeof user.rosterId === 'number' ? user.rosterId : -1, displayName: typeof user.displayName === 'string' ? user.displayName : undefined };
}

function newCode(): string {
  let out = '';
  for (let i = 0; i < CODE_LENGTH; i++) out += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return out;
}

/** Makes a one-time code for the signed-in member. Only the hash is stored; the plain code is returned once. */
export async function createLinkCode(req: CallableRequest): Promise<{ code: string; expiresAt: number }> {
  const { email, rosterId, displayName } = await member(req);
  const db = getFirestore();
  // One active code per person: drop any earlier unused ones.
  const old = await db.collection('discordLinkCodes').where('email', '==', email).get();
  const batch = db.batch();
  old.docs.filter(d => d.data().used !== true).forEach(d => batch.delete(d.ref));
  const code = newCode();
  const now = Date.now();
  batch.set(db.collection('discordLinkCodes').doc(hashCode(code)), {
    email,
    rosterId,
    ...(displayName ? { displayName } : {}),
    createdAt: Timestamp.fromMillis(now),
    expiresAt: Timestamp.fromMillis(now + CODE_TTL_MS),
    used: false,
  });
  await batch.commit();
  return { code, expiresAt: now + CODE_TTL_MS };
}

export type LinkStatus = { linked: boolean; discordUsername?: string; linkedAt?: number; pendingCodeExpiresAt?: number };

/** Whether the signed-in member is linked, and whether they have a code waiting. Never returns Discord ids or other people's data. */
export async function linkStatus(req: CallableRequest): Promise<LinkStatus> {
  const { email } = await member(req);
  const db = getFirestore();
  const [links, codes] = await Promise.all([
    db.collection('discordLinks').where('email', '==', email).limit(1).get(),
    db.collection('discordLinkCodes').where('email', '==', email).get(),
  ]);
  const link = links.docs[0]?.data();
  const now = Date.now();
  const pending = codes.docs
    .map(d => d.data())
    .filter(c => c.used !== true && c.expiresAt instanceof Timestamp && c.expiresAt.toMillis() > now)
    .map(c => (c.expiresAt as Timestamp).toMillis())
    .sort((a, b) => b - a)[0];
  return {
    linked: !!link,
    ...(link ? { discordUsername: typeof link.discordUsername === 'string' ? link.discordUsername : undefined, linkedAt: link.linkedAt instanceof Timestamp ? link.linkedAt.toMillis() : undefined } : {}),
    ...(pending ? { pendingCodeExpiresAt: pending } : {}),
  };
}
