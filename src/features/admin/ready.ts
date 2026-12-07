import type { NewsItem } from '../content';
import { YEAR5 } from '../questionnaires/year5';
import type { NewPoll } from '../polls/store';
import type { QuestionnaireDraft } from '../questionnaires/store';

/** Things Claude has built for the commissioner. Each one loads into the site as an unpublished draft on the Loader. */
export type ReadyItem =
  | { id: string; kind: 'questionnaire'; title: string; note: string; draft: QuestionnaireDraft }
  | { id: string; kind: 'poll'; title: string; note: string; poll: NewPoll }
  | { id: string; kind: 'feature'; title: string; note: string; action: () => Promise<void>; to?: string }
  | { id: string; kind: 'article'; title: string; note: string; doc: Omit<NewsItem, 'id'> & { blocksJson?: string } };

/** The shelves on the Loader page, in order. */
export const READY_GROUPS: { kind: ReadyItem['kind']; label: string; empty: string }[] = [
  { kind: 'questionnaire', label: 'Questionnaires', empty: 'No questionnaires waiting.' },
  { kind: 'poll', label: 'Polls', empty: 'No polls waiting.' },
  { kind: 'article', label: 'Headlines', empty: 'No headlines waiting.' },
  { kind: 'feature', label: 'Features', empty: 'No features waiting.' },
];

export const READY_ITEMS: ReadyItem[] = [
  { id: 'year5', kind: 'questionnaire', title: YEAR5.title, note: 'The Google Form, all 8 parts. Loads as a draft questionnaire. Look it over, then publish it from Questionnaires.', draft: YEAR5 },
];
