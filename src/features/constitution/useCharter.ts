import { useContent } from '../../hooks/useContent';
import { CHARTER, CHARTER_COMMISSIONERS, CHARTER_STATUS, type Article } from './charter';

export type CharterDoc = { status: string; commissioners: string; articles: Article[] };

/** Firestore stores the articles as one JSON string (tables are arrays of arrays, which Firestore does not allow). */
type Stored = { status?: string; commissioners?: string; json?: string; updatedBy?: string };

export const CHARTER_DOC_ID = 'current';
export const SEED_CHARTER: CharterDoc = { status: CHARTER_STATUS, commissioners: CHARTER_COMMISSIONERS, articles: CHARTER };

/** The live charter: the commissioner's saved edit, or the built-in text until the first save. */
export function useCharter(): { charter: CharterDoc; saved: boolean; isLoading: boolean } {
  const { items, isSample, isLoading } = useContent<Stored>('charter');
  const doc = isSample ? undefined : items.find(i => i.id === CHARTER_DOC_ID);
  if (doc?.json) {
    try {
      const articles = JSON.parse(doc.json) as Article[];
      if (Array.isArray(articles) && articles.length) {
        return { charter: { status: doc.status ?? SEED_CHARTER.status, commissioners: doc.commissioners ?? SEED_CHARTER.commissioners, articles }, saved: true, isLoading };
      }
    } catch { /* fall back to the built-in text */ }
  }
  return { charter: SEED_CHARTER, saved: false, isLoading };
}
