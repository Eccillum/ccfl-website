import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';

type Question = { id: string; type: 'text' | 'choice' | 'rating' | 'yesno'; prompt: string; required: boolean; options?: string[]; scale?: number };
type Questionnaire = { title: string; questions: Question[]; published: boolean; deadline?: Timestamp; closedAt?: Timestamp };
type Answer = string | number | boolean;

/** One submission per member, validated here so required questions can't be skipped from the browser. */
export async function submitQuestionnaire(req: CallableRequest<{ questionnaireId?: string; answers?: Record<string, Answer> }>) {
  const email = req.auth?.token.email?.toLowerCase();
  if (!email) throw new HttpsError('unauthenticated', 'Sign in first.');
  const db = getFirestore();
  const user = (await db.collection('approvedUsers').doc(email).get()).data();
  if (!user || typeof user.rosterId !== 'number' || user.rosterId < 0) throw new HttpsError('permission-denied', 'Only team managers can respond.');

  const id = req.data?.questionnaireId;
  if (typeof id !== 'string' || !id) throw new HttpsError('invalid-argument', 'Missing questionnaire.');
  const snap = await db.collection('questionnaires').doc(id).get();
  if (!snap.exists) throw new HttpsError('not-found', 'That questionnaire does not exist.');
  const q = snap.data() as Questionnaire;
  if (!q.published) throw new HttpsError('not-found', 'That questionnaire does not exist.');
  if (q.closedAt || (q.deadline && q.deadline.toMillis() <= Date.now())) throw new HttpsError('failed-precondition', 'This questionnaire is closed.');

  const given = req.data?.answers ?? {};
  const answers: Record<string, Answer> = {};
  for (const question of q.questions) {
    const v = given[question.id];
    const empty = v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
    if (empty) {
      if (question.required) throw new HttpsError('invalid-argument', `Please answer: ${question.prompt}`);
      continue;
    }
    switch (question.type) {
      case 'text':
        if (typeof v !== 'string' || v.length > 2000) throw new HttpsError('invalid-argument', `Answer too long: ${question.prompt}`);
        answers[question.id] = v.trim();
        break;
      case 'choice':
        if (typeof v !== 'string' || !question.options?.includes(v)) throw new HttpsError('invalid-argument', `Pick one of the options: ${question.prompt}`);
        answers[question.id] = v;
        break;
      case 'rating':
        if (typeof v !== 'number' || !Number.isInteger(v) || v < 1 || v > (question.scale ?? 5)) throw new HttpsError('invalid-argument', `Pick a rating: ${question.prompt}`);
        answers[question.id] = v;
        break;
      case 'yesno':
        if (typeof v !== 'boolean') throw new HttpsError('invalid-argument', `Choose yes or no: ${question.prompt}`);
        answers[question.id] = v;
        break;
    }
  }

  const ref = db.collection('questionnaireResponses').doc(`${id}__${email}`);
  try {
    await ref.create({
      questionnaireId: id,
      email,
      ...(user.displayName ? { displayName: user.displayName } : {}),
      ...(typeof user.rosterId === 'number' ? { rosterId: user.rosterId } : {}),
      answers,
      submittedAt: Timestamp.now(),
    });
  } catch {
    throw new HttpsError('already-exists', 'You have already submitted this questionnaire.');
  }
  return { ok: true };
}
