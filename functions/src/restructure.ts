// Restructure: a manager turns part of this season's salary into a bonus spread over the seasons he has left.
// Done here because managers cannot write contracts. One per player per season, two or more seasons left.
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import { canRestructure, maxRestructureBonus, restructured, type Contract } from '../../src/lib/cap/engine';
import { requireCaller } from './negotiate';
import { loadConfig } from './sleeper';

export async function restructureContract(req: CallableRequest): Promise<{ bonus: number }> {
  const caller = await requireCaller(req);
  const cfg = await loadConfig();
  const w = cfg.negotiation.window;
  if (w === 'closed' || (w === 'commissioner' && caller.role !== 'commissioner')) throw new HttpsError('permission-denied', 'The contract window is not open to you.');

  const { playerId, bonus } = (req.data ?? {}) as Record<string, unknown>;
  if (typeof playerId !== 'string' || !/^[A-Za-z0-9]{1,12}$/.test(playerId)) throw new HttpsError('invalid-argument', 'Bad player.');
  if (typeof bonus !== 'number' || !Number.isInteger(bonus) || bonus < 1) throw new HttpsError('invalid-argument', 'Pick a whole-dollar bonus.');

  const season = Number(cfg.season);
  const ref = getFirestore().collection('capContracts').doc(playerId);
  await getFirestore().runTransaction(async tx => {
    const contract = (await tx.get(ref)).data() as Contract | undefined;
    if (!contract || contract.rosterId !== caller.rosterId) throw new HttpsError('permission-denied', 'That player is not on your roster.');
    if (!canRestructure(contract, season)) throw new HttpsError('failed-precondition', 'He needs two or more seasons left, and only one restructure per season.');
    if (bonus > maxRestructureBonus(contract, season)) throw new HttpsError('invalid-argument', 'That is more than the most you can restructure.');
    tx.set(ref, { ...restructured(contract, season, bonus), updatedAt: FieldValue.serverTimestamp() });
  });
  return { bonus };
}
