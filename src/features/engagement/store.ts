// Read-only lookups for the commissioner's Engagement page. All of these collections are commissioner-only in the Firestore rules.
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { QuestionnaireResponse } from '../questionnaires/store';

const need = () => { if (!db) throw new Error('Firebase is not configured.'); return db; };

export type Ballot = { pollId: string; email: string };

/** Who has voted in which poll (never what they voted for). */
export async function listBallots(): Promise<Ballot[]> {
  const snap = await getDocs(collection(need(), 'pollBallots'));
  return snap.docs.map(d => d.data() as Ballot);
}

/** Emails that have linked a Discord account. */
export async function listDiscordLinked(): Promise<Set<string>> {
  const snap = await getDocs(collection(need(), 'discordLinks'));
  return new Set(snap.docs.map(d => String((d.data() as { email?: string }).email ?? '').toLowerCase()).filter(Boolean));
}

export async function listAllResponses(): Promise<Array<Pick<QuestionnaireResponse, 'questionnaireId' | 'email'>>> {
  const snap = await getDocs(collection(need(), 'questionnaireResponses'));
  return snap.docs.map(d => { const x = d.data() as QuestionnaireResponse; return { questionnaireId: x.questionnaireId, email: x.email }; });
}
