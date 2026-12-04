import { QueryClient } from '@tanstack/react-query';
import { SleeperError } from './sleeper/client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 10 * 60_000,
      // Retry transient failures once, but never retry a definite "not found" or client error.
      retry: (failureCount, error) => !(error instanceof SleeperError && error.status && error.status < 500 && error.status !== 429) && failureCount < 1,
      refetchOnWindowFocus: false,
    },
  },
});
