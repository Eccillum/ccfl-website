// Fifth-year option for first-round rookies. The decision is made here because managers cannot write contracts.
// 'quote' returns the price; 'exercise' adds a fully guaranteed year at that price; 'decline' closes the option.
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import { annualSalary, declineOption, exerciseOption, fifthYearPrice, optionDue, type Contract } from '../../src/lib/cap/engine';
import type { MarketDoc } from '../../src/lib/cap/market';
import { requireCaller } from './negotiate';
import { loadConfig } from './sleeper';

export async function decideOption(req: CallableRequest): Promise<{ price: number; due: boolean; option?: string }> {
  const caller = await requireCaller(req);
  const cfg = await loadConfig();
  const w = cfg.negotiation.window;
  if (w === 'closed' || (w === 'commissioner' && caller.role !== 'commissioner')) throw new HttpsError('permission-denied', 'The contract window is not open to you.');

  const { playerId, action } = (req.data ?? {}) as Record<string, unknown>;
  if (typeof playerId !== 'string' || !/^[A-Za-z0-9]{1,12}$/.test(playerId)) throw new HttpsError('invalid-argument', 'Bad player.');
  if (action !== 'quote' && action !== 'exercise' && action !== 'decline') throw new HttpsError('invalid-argument', 'Bad action.');

  const db = getFirestore();
  const [marketSnap, contractSnap, all] = await Promise.all([
    db.collection('capMarket').doc('current').get(),
    db.collection('capContracts').doc(playerId).get(),
    db.collection('capContracts').get(),
  ]);
  if (!marketSnap.exists) throw new HttpsError('failed-precondition', 'Player pricing has not been generated yet.');
  const market = marketSnap.data() as MarketDoc;
  const contract = contractSnap.data() as Contract | undefined;
  if (!contract || contract.rosterId !== caller.rosterId) throw new HttpsError('permission-denied', 'That player is not on your roster.');
  const position = market.players[playerId]?.position;
  if (!position) throw new HttpsError('failed-precondition', 'That player is not in the market data.');

  // Price: the average of the 3rd to 12th highest salaries at his position across every contract in the league (see cap settings).
  const salaries = all.docs.map(d => d.data() as Contract).filter(c => market.players[c.playerId]?.position === position).map(annualSalary);
  const price = fifthYearPrice(salaries, cfg);
  const due = optionDue(contract, market.season);
  if (action === 'quote') return { price, due, option: contract.rookie?.option };
  if (!due) throw new HttpsError('failed-precondition', 'There is no fifth-year option to decide for him right now.');

  const next = action === 'exercise' ? exerciseOption(contract, price) : declineOption(contract);
  await db.collection('capContracts').doc(playerId).set({ ...next, updatedAt: FieldValue.serverTimestamp() });
  return { price, due: false, option: next.rookie?.option };
}
