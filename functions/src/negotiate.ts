// The authoritative negotiation. The browser sends only numbers; everything else (the ask, willingness, patience, the
// decision) is computed here from data the browser cannot change, and the result is written with admin rights.
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import { assessPlayer } from '../../src/features/cap/assessment';
import {
  capHit, decideOffer, negotiationPrefs, startingPatience, statusForSlot, usageRate, validateOffer,
  type CapConfig, type Contract, type Decision, type NegotiationState, type Offer, type RosterSlot,
} from '../../src/lib/cap/engine';
import type { MarketDoc } from '../../src/lib/cap/market';
import type { SleeperRoster } from '../../src/lib/sleeper/types';
import { voiceLine } from './ai';
import { loadConfig, sget } from './sleeper';

export type Caller = { email: string; role: 'member' | 'commissioner'; rosterId: number };

/** Who is calling, from the signed-in token and their approved-user record. */
export async function requireCaller(req: CallableRequest): Promise<Caller> {
  const email = req.auth?.token.email?.toLowerCase();
  if (!email) throw new HttpsError('unauthenticated', 'Sign in first.');
  const snap = await getFirestore().collection('approvedUsers').doc(email).get();
  if (!snap.exists) throw new HttpsError('permission-denied', 'Your account is not approved.');
  const d = snap.data() as { role?: 'member' | 'commissioner'; rosterId?: number; flags?: Record<string, boolean> };
  // Cap & Contracts is still in testing: only the commissioner and accounts switched on under Admin > Testers.
  if (d.role !== 'commissioner' && d.flags?.cap !== true) throw new HttpsError('permission-denied', 'Contracts are not open to your account yet.');
  if (d.rosterId === undefined) throw new HttpsError('failed-precondition', 'Your account is not linked to a team.');
  return { email, role: d.role === 'commissioner' ? 'commissioner' : 'member', rosterId: d.rosterId };
}

function requireWindow(cfg: CapConfig, caller: Caller) {
  const w = cfg.negotiation.window;
  if (w === 'closed' || (w === 'commissioner' && caller.role !== 'commissioner')) throw new HttpsError('permission-denied', 'The negotiation window is not open to you.');
}

const whole = (n: unknown, lo: number, hi: number) => typeof n === 'number' && Number.isFinite(n) && Number.isInteger(n) && n >= lo && n <= hi;

export type NegotiationResult = {
  result: Decision['result'];
  line: string;
  by: 'model' | 'template';
  counter?: Offer;
  lever?: Decision['lever'];
  hints: Decision['hints'];
  state: NegotiationState;
  status: 'open' | 'signed' | 'ended';
};

export async function negotiate(req: CallableRequest, apiKey: string | undefined): Promise<NegotiationResult> {
  const caller = await requireCaller(req);
  const db = getFirestore();
  const cfg = await loadConfig();
  requireWindow(cfg, caller);

  const { playerId, years, total, guaranteed } = (req.data ?? {}) as Record<string, unknown>;
  if (typeof playerId !== 'string' || !/^[A-Za-z0-9]{1,12}$/.test(playerId)) throw new HttpsError('invalid-argument', 'Bad player.');
  if (!whole(years, 1, cfg.maxYears) || !whole(total, 1, 500_000_000) || !whole(guaranteed, 0, 500_000_000)) throw new HttpsError('invalid-argument', 'Offers are whole numbers: years, total and guaranteed dollars.');
  const offer: Offer = { years: years as number, total: total as number, guaranteed: guaranteed as number };

  const [marketSnap, contractSnap, negSnap] = await Promise.all([
    db.collection('capMarket').doc('current').get(),
    db.collection('capContracts').doc(playerId).get(),
    db.collection('capNegotiations').doc(playerId).get(),
  ]);
  if (!marketSnap.exists) throw new HttpsError('failed-precondition', 'Player pricing has not been generated yet. Ask the commissioner to refresh it.');
  const market = marketSnap.data() as MarketDoc;
  const contract = contractSnap.data() as Contract | undefined;
  if (!contract || contract.rosterId !== caller.rosterId) throw new HttpsError('permission-denied', 'That player is not on your roster.');
  const mp = market.players[playerId];
  if (!mp) throw new HttpsError('failed-precondition', 'That player is not in the market data.');

  // The team's record and roster slots, live from Sleeper, and its other contracts for cap room.
  const rosters = await sget<SleeperRoster[]>(`/league/${market.leagueId}/rosters`);
  const roster = rosters.find(r => r.roster_id === caller.rosterId);
  if (!roster) throw new HttpsError('failed-precondition', 'Your team was not found in the league.');
  const slotOf = (id: string): RosterSlot => ((roster.reserve ?? []).includes(id) ? 'ir' : (roster.taxi ?? []).includes(id) ? 'taxi' : (roster.starters ?? []).includes(id) ? 'starter' : 'bench');
  const teamContracts = (await db.collection('capContracts').where('rosterId', '==', caller.rosterId).get()).docs.map(d => d.data() as Contract);
  const used = teamContracts.reduce((a, c) => a + capHit(c, statusForSlot(slotOf(c.playerId)), cfg), 0);
  const room = cfg.cap - used;
  const ownHit = capHit(contract, statusForSlot(slotOf(playerId)), cfg);

  const rate = usageRate(mp.usage, cfg);
  const assessment = assessPlayer({
    position: mp.position, age: mp.age, injury: mp.injury, positionRank: mp.rank, overallRank: mp.overall,
    ask: mp.salary, usage: rate,
    team: { name: 'your team', wins: roster.settings.wins, losses: roster.settings.losses, ties: roster.settings.ties },
    capRoom: room, history: market.teams?.[String(caller.rosterId)],
  }, cfg);
  const startP = startingPatience(assessment.willingness, cfg);

  const existing = negSnap.exists ? (negSnap.data() as { rosterId: number; status: 'open' | 'signed' | 'ended' } & NegotiationState) : null;
  if (existing && existing.rosterId === caller.rosterId && existing.status !== 'open') throw new HttpsError('failed-precondition', existing.status === 'signed' ? 'He has already signed.' : 'Talks have ended.');
  const state: NegotiationState = existing && existing.rosterId === caller.rosterId
    ? { patienceLeft: existing.patienceLeft, countersUsed: existing.countersUsed, willingness: existing.willingness }
    : { patienceLeft: startP, countersUsed: 0, willingness: assessment.willingness };

  const check = validateOffer(offer, room + ownHit, cfg.minSalary, cfg.salaryScale[mp.position].top, cfg);
  if (!check.ok) throw new HttpsError('invalid-argument', check.reasons.join(' '));

  const prefs = negotiationPrefs(mp.age, mp.injury, cfg);
  const decision = decideOffer(offer, mp.salary, state, cfg, prefs);
  const { line, by } = await voiceLine(decision, offer, prefs, mp.age, cfg, apiKey);
  const status = decision.result === 'accept' ? 'signed' : decision.result === 'ended' ? 'ended' : 'open';

  const batch = db.batch();
  batch.set(db.collection('capNegotiations').doc(playerId), {
    playerId, rosterId: caller.rosterId, season: market.season, status, ask: 0,
    startPatience: existing?.rosterId === caller.rosterId ? (existing as unknown as { startPatience: number }).startPatience ?? startP : startP,
    ...decision.state,
    // This write replaces the whole document, so leaving the field out clears any old counter.
    ...(decision.counter ? { lastCounter: decision.counter } : {}),
    updatedAt: FieldValue.serverTimestamp(),
  });
  const offers = db.collection('capOffers');
  batch.set(offers.doc(), { playerId, rosterId: caller.rosterId, side: 'owner', offer, result: decision.result, line, by, createdAt: FieldValue.serverTimestamp() });
  if (decision.counter) batch.set(offers.doc(), { playerId, rosterId: caller.rosterId, side: 'player', offer: decision.counter, result: 'counter', createdAt: FieldValue.serverTimestamp() });
  if (decision.result === 'accept') batch.set(db.collection('capContracts').doc(playerId), signed(playerId, caller.rosterId, market.season, offer));
  await batch.commit();

  return { result: decision.result, line, by, counter: decision.counter, lever: decision.lever, hints: decision.hints, state: decision.state, status };
}

const signed = (playerId: string, rosterId: number, season: number, o: Offer): Contract & { updatedAt: unknown } => ({
  playerId, rosterId, startSeason: season, years: o.years, total: o.total, guaranteed: o.guaranteed, source: 'manual', updatedAt: FieldValue.serverTimestamp(),
});

/** The owner takes the player's last counter. It is always accepted. */
export async function acceptCounter(req: CallableRequest) {
  const caller = await requireCaller(req);
  const db = getFirestore();
  const cfg = await loadConfig();
  requireWindow(cfg, caller);
  const playerId = (req.data as { playerId?: unknown } | undefined)?.playerId;
  if (typeof playerId !== 'string' || !/^[A-Za-z0-9]{1,12}$/.test(playerId)) throw new HttpsError('invalid-argument', 'Bad player.');
  const negRef = db.collection('capNegotiations').doc(playerId);
  const neg = (await negRef.get()).data() as ({ rosterId: number; status: string; season: number; lastCounter?: Offer }) | undefined;
  if (!neg || neg.rosterId !== caller.rosterId || neg.status !== 'open' || !neg.lastCounter) throw new HttpsError('failed-precondition', 'There is no counter to accept.');
  const batch = db.batch();
  batch.set(negRef, { status: 'signed', lastCounter: FieldValue.delete(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  batch.set(db.collection('capOffers').doc(), { playerId, rosterId: caller.rosterId, side: 'owner', offer: neg.lastCounter, result: 'accepted-counter', createdAt: FieldValue.serverTimestamp() });
  batch.set(db.collection('capContracts').doc(playerId), signed(playerId, caller.rosterId, neg.season, neg.lastCounter));
  await batch.commit();
  return { status: 'signed' as const };
}
