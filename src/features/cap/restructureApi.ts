import { httpsCallable } from 'firebase/functions';
import { fns } from '../../lib/firebase';

export async function restructurePlayer(playerId: string, bonus: number): Promise<void> {
  if (!fns) throw new Error('Firebase is not configured.');
  await httpsCallable<{ playerId: string; bonus: number }, { bonus: number }>(fns, 'restructurePlayerContract')({ playerId, bonus });
}
