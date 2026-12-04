// Contract negotiations. The decision is made by a Cloud Function (the browser sends only numbers), so these hooks
// call it and read the results back from Firestore.
//   capNegotiations/{playerId}   the live state of one negotiation (written by the function)
//   capOffers/{auto}             append-only log of every offer and reply (written by the function)
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { db, fns } from '../../lib/firebase';
import type { Decision, NegotiationState, Offer } from '../../lib/cap/engine';

function requireDb() {
  if (!db) throw new Error('Firebase is not configured.');
  return db;
}

export type NegotiationDoc = NegotiationState & {
  playerId: string;
  rosterId: number;
  season: number;
  status: 'open' | 'signed' | 'ended';
  ask: number;
  startPatience: number;
  /** His latest counter, which the owner can accept. */
  lastCounter?: Offer;
};

export type OfferDoc = {
  id: string;
  playerId: string;
  rosterId: number;
  side: 'owner' | 'player';
  offer: Offer;
  result: Decision['result'] | 'accepted-counter';
  line?: string;
  createdAt?: { seconds: number };
};

/** What the negotiation function sends back after an offer. */
export type OfferReply = {
  result: Decision['result'];
  line: string;
  by: 'model' | 'template';
  counter?: Offer;
  lever?: Decision['lever'];
  hints: Decision['hints'];
  state: NegotiationState;
  status: 'open' | 'signed' | 'ended';
};

export function useNegotiation(playerId: string) {
  return useQuery({
    queryKey: ['cap', 'negotiation', playerId],
    queryFn: async () => {
      const snap = await getDoc(doc(requireDb(), 'capNegotiations', playerId));
      return snap.exists() ? (snap.data() as NegotiationDoc) : null;
    },
  });
}

export function useOffers(playerId: string, rosterId: number) {
  return useQuery({
    queryKey: ['cap', 'offers', playerId, rosterId],
    queryFn: async () => {
      // Both equalities are needed so the rules can tell the query only touches this manager's team.
      const snap = await getDocs(query(collection(requireDb(), 'capOffers'), where('playerId', '==', playerId), where('rosterId', '==', rosterId)));
      return snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<OfferDoc, 'id'>) })).sort((a, b) => (a.createdAt?.seconds ?? 0) - (b.createdAt?.seconds ?? 0));
    },
  });
}

function call<I, O>(name: string) {
  return async (data: I): Promise<O> => {
    if (!fns) throw new Error('Firebase is not configured.');
    return (await httpsCallable<I, O>(fns, name)(data)).data;
  };
}

export function useNegotiationActions(playerId: string) {
  const qc = useQueryClient();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['cap', 'negotiation', playerId] });
    qc.invalidateQueries({ queryKey: ['cap', 'offers', playerId] });
    qc.invalidateQueries({ queryKey: ['cap', 'contracts'] });
  };
  return {
    /** Send an offer. The server decides and records everything. */
    submit: useMutation({ mutationFn: (offer: Offer) => call<Offer & { playerId: string }, OfferReply>('negotiateOffer')({ playerId, ...offer }), onSuccess: refresh }),
    /** Take the player's last counter. Always accepted. */
    acceptCounter: useMutation({ mutationFn: () => call<{ playerId: string }, { status: 'signed' }>('acceptPlayerCounter')({ playerId }), onSuccess: refresh }),
    /** Commissioner only (enforced by the rules): reset a negotiation to try again. */
    start: useMutation({
      mutationFn: async (n: NegotiationDoc) => { await setDoc(doc(requireDb(), 'capNegotiations', playerId), { ...n, updatedAt: serverTimestamp() }); },
      onSuccess: refresh,
    }),
  };
}

export type OptionQuote = { price: number; due: boolean; option?: string };

/** The fifth-year option for a first-round rookie in the final year of his deal: price, and exercise or decline. */
export function useFifthYearOption(playerId: string, enabled: boolean) {
  const qc = useQueryClient();
  const callOpt = (action: 'quote' | 'exercise' | 'decline') => call<{ playerId: string; action: string }, OptionQuote>('decideFifthYearOption')({ playerId, action });
  const quote = useQuery({ queryKey: ['cap', 'option', playerId], enabled, staleTime: 60_000, queryFn: () => callOpt('quote') });
  const done = () => { void qc.invalidateQueries({ queryKey: ['cap'] }); };
  return {
    quote,
    exercise: useMutation({ mutationFn: () => callOpt('exercise'), onSuccess: done }),
    decline: useMutation({ mutationFn: () => callOpt('decline'), onSuccess: done }),
  };
}

/** Commissioner button: rebuild the player pricing snapshot now. */
export function useRefreshMarket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => call<Record<string, never>, { updatedAt: number; players: number }>('refreshMarketNow')({}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cap', 'market'] }),
  });
}
