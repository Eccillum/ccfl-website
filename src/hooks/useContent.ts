import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { where } from 'firebase/firestore';
import { useAuth } from '../auth/AuthContext';
import { isFirebaseConfigured } from '../lib/firebase';
import {
  createContent,
  deleteContent,
  listDocs,
  markPublished,
  saveContent,
  type ContentCollection,
  type WithId,
} from '../lib/store/collections';

/**
 * Commissioner-managed content from Firestore (news, awards, champions, ...).
 *
 * `seed` is the design's sample data: it is returned while Firestore is unconfigured, unreachable
 * or empty, and `isSample` is true so pages can flag it (use <SampleNote />). Once the commissioner
 * adds real documents, those replace the seed entirely.
 */
export function useContent<T extends Record<string, unknown>>(name: ContentCollection, seed: Array<WithId<T>> = []) {
  const { ready, isCommissioner } = useAuth();
  // The database refuses a visitor any query that could include an unpublished headline.
  const publishedOnly = name === 'news' && !isCommissioner;
  const query = useQuery({
    queryKey: ['content', name, publishedOnly],
    queryFn: async () => {
      if (publishedOnly) return listDocs<T>(name, where('draft', '==', false));
      const docs = await listDocs<T>(name);
      if (name === 'news') await Promise.all(docs.filter(d => !('draft' in d)).map(d => markPublished(d.id).catch(() => {})));
      return docs;
    },
    enabled: isFirebaseConfigured && (name !== 'news' || ready),
    retry: false,
  });
  const live = query.data ?? [];
  const isSample = live.length === 0;
  return {
    items: isSample ? seed : live,
    isSample,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

/** Create / update / delete for a content collection (commissioner only, enforced by Firestore rules). */
export function useContentMutations<T extends Record<string, unknown>>(name: ContentCollection) {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['content', name] });
  return {
    create: useMutation({ mutationFn: (data: T) => createContent(name, data), onSuccess: invalidate }),
    save: useMutation({ mutationFn: ({ id, data }: { id: string; data: Partial<T> }) => saveContent(name, id, data), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id: string) => deleteContent(name, id), onSuccess: invalidate }),
  };
}
