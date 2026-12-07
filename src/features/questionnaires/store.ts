// Questionnaires. Definitions are Firestore documents; submissions go through a Cloud Function that validates
// required answers and allows one per member (functions/src/questionnaires.ts).
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, Timestamp, updateDoc, where } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { db, fns, storage } from '../../lib/firebase';

export type QuestionType = 'text' | 'choice' | 'multi' | 'rating' | 'yesno' | 'photo';
export type Question = {
  id: string;
  type: QuestionType;
  prompt: string;
  required: boolean;
  options?: string[];
  scale?: number;
  /** Small help text under the question. */
  note?: string;
  /** When set, a new page starts at this question with this title. */
  section?: string;
  /** Choice and pick-all questions: also offer an "Other" box. */
  other?: boolean;
  /** Pick-all questions: the most a person may tick (for "pick your top three"). */
  maxPick?: number;
  /** Rating questions: what the lowest and highest numbers mean. */
  lowLabel?: string;
  highLabel?: string;
};
export type Questionnaire = {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  /** Members only see it once it is published. */
  published: boolean;
  deadline?: Timestamp;
  closedAt?: Timestamp;
  createdAt?: Timestamp;
};
export type Answer = string | number | boolean | string[];
export type QuestionnaireResponse = {
  questionnaireId: string;
  email: string;
  displayName?: string;
  rosterId?: number;
  answers: Record<string, Answer>;
  submittedAt?: Timestamp;
};
export type QuestionnaireDraft = { title: string; description: string; questions: Question[]; deadline?: Date };

export const QUESTION_TYPES: Array<{ value: QuestionType; label: string }> = [
  { value: 'text', label: 'Written answer' },
  { value: 'choice', label: 'Pick one' },
  { value: 'multi', label: 'Pick all that apply' },
  { value: 'rating', label: 'Rating' },
  { value: 'yesno', label: 'Yes / No' },
  { value: 'photo', label: 'Photo upload' },
];

const requireDb = () => { if (!db) throw new Error('Firebase is not configured.'); return db; };

export const isQuestionnaireClosed = (q: Questionnaire, now = Date.now()) => !!q.closedAt || (!!q.deadline && q.deadline.toMillis() <= now);

/** The commissioner sees every questionnaire; members only ask for published ones (the rules require the query to say so). Sorted here so no index is needed. */
export async function listQuestionnaires(all: boolean): Promise<Questionnaire[]> {
  const col = collection(requireDb(), 'questionnaires');
  const snap = await getDocs(all ? col : query(col, where('published', '==', true)));
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Questionnaire, 'id'>) })).sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
}

/** Firestore rejects undefined, so optional fields are only included when they have a value. */
const clean = (d: QuestionnaireDraft) => ({
  title: d.title.trim(),
  description: d.description.trim(),
  questions: d.questions.map(q => ({
    id: q.id,
    type: q.type,
    prompt: q.prompt.trim(),
    required: q.required,
    ...(q.note?.trim() ? { note: q.note.trim() } : {}),
    ...(q.section?.trim() ? { section: q.section.trim() } : {}),
    ...(q.type === 'choice' || q.type === 'multi' ? { options: (q.options ?? []).map(o => o.trim()).filter(Boolean), ...(q.other ? { other: true } : {}), ...(q.type === 'multi' && q.maxPick ? { maxPick: q.maxPick } : {}) } : {}),
    ...(q.type === 'rating' ? { scale: q.scale === 10 ? 10 : 5, ...(q.lowLabel?.trim() ? { lowLabel: q.lowLabel.trim() } : {}), ...(q.highLabel?.trim() ? { highLabel: q.highLabel.trim() } : {}) } : {}),
  })),
});

export async function createQuestionnaire(d: QuestionnaireDraft) {
  await addDoc(collection(requireDb(), 'questionnaires'), {
    ...clean(d),
    ...(d.deadline ? { deadline: Timestamp.fromDate(d.deadline) } : {}),
    published: false,
    createdAt: serverTimestamp(),
  });
}

export async function updateQuestionnaire(id: string, d: QuestionnaireDraft) {
  await updateDoc(doc(requireDb(), 'questionnaires', id), { ...clean(d), deadline: d.deadline ? Timestamp.fromDate(d.deadline) : null });
}

export const publishQuestionnaire = (id: string) => updateDoc(doc(requireDb(), 'questionnaires', id), { published: true });
export const closeQuestionnaire = (id: string) => updateDoc(doc(requireDb(), 'questionnaires', id), { closedAt: serverTimestamp() });
export const deleteQuestionnaire = (id: string) => deleteDoc(doc(requireDb(), 'questionnaires', id));

export async function listResponses(questionnaireId: string): Promise<QuestionnaireResponse[]> {
  const snap = await getDocs(query(collection(requireDb(), 'questionnaireResponses'), where('questionnaireId', '==', questionnaireId)));
  return snap.docs.map(d => d.data() as QuestionnaireResponse);
}

export async function getMyResponse(questionnaireId: string, email: string): Promise<QuestionnaireResponse | null> {
  const snap = await getDoc(doc(requireDb(), 'questionnaireResponses', `${questionnaireId}__${email.toLowerCase()}`));
  return snap.exists() ? (snap.data() as QuestionnaireResponse) : null;
}

export async function submitResponse(questionnaireId: string, answers: Record<string, Answer>) {
  if (!fns) throw new Error('Firebase is not configured.');
  await httpsCallable(fns, 'submitQuestionnaireResponse')({ questionnaireId, answers });
}

const PHOTO_EDGE = 2400;

/** Uploads a manager's photo for a questionnaire (shrunk to at most 2400px, still plenty for artwork) and returns its link. */
export async function uploadAnswerPhoto(questionnaireId: string, email: string, file: File): Promise<string> {
  if (!storage) throw new Error('Storage is not configured.');
  if (!file.type.startsWith('image/')) throw new Error('Please choose a photo (JPG, PNG or similar).');
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error('That photo could not be read. Try a JPG or PNG.'); }
  const scale = Math.min(1, PHOTO_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Could not prepare the photo.'))), 'image/jpeg', 0.92));
  const safe = email.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const r = storageRef(storage, `questionnaire-photos/${questionnaireId}/${safe}-${Date.now()}.jpg`);
  await uploadBytes(r, blob, { contentType: 'image/jpeg' });
  return getDownloadURL(r);
}

/** Answer as readable text, for tables and CSV. */
export function answerText(q: Question, a: Answer | undefined): string {
  if (a === undefined) return '';
  if (q.type === 'yesno') return a ? 'Yes' : 'No';
  if (q.type === 'photo') return String(a);
  if (Array.isArray(a)) return a.join(', ');
  if (q.type === 'rating') return `${a}/${q.scale ?? 5}`;
  return String(a);
}

const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;
/** One row per submission, one column per question. */
export function toCsv(q: Questionnaire, rows: Array<{ team: string; email: string; response: QuestionnaireResponse }>): string {
  const head = ['Team', 'Email', 'Submitted', ...q.questions.map(x => x.prompt)];
  const lines = rows.map(r => [r.team, r.email, r.response.submittedAt?.toDate().toISOString() ?? '', ...q.questions.map(x => answerText(x, r.response.answers[x.id]))]);
  return [head, ...lines].map(l => l.map(cell).join(',')).join('\r\n');
}

export const newQuestion = (type: QuestionType = 'text'): Question => ({
  id: `q${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
  type,
  prompt: '',
  required: true,
  ...(type === 'choice' || type === 'multi' ? { options: ['', ''] } : {}),
  ...(type === 'rating' ? { scale: 5 } : {}),
});

/** Questions grouped into pages: a new page starts at each question that has a section title. */
export function pagesOf(questions: Question[]): Array<{ title?: string; questions: Question[] }> {
  const pages: Array<{ title?: string; questions: Question[] }> = [];
  for (const q of questions) {
    if (q.section || pages.length === 0) pages.push({ title: q.section, questions: [q] });
    else pages[pages.length - 1].questions.push(q);
  }
  return pages;
}
