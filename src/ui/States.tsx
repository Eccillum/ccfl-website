import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { color } from '../theme/tokens';
import { Card } from './primitives';

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <Box role="status" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, py: 6, color: color.muted, fontWeight: 700 }}>
      <CircularProgress size={20} color="inherit" />
      {label}
    </Box>
  );
}

export function ErrorState({ error, title = 'Something went wrong' }: { error?: unknown; title?: string }) {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : undefined;
  return (
    <Card accent="red" tone="card2" flat role="alert" sx={{ textAlign: 'center' }}>
      <Box sx={{ fontWeight: 800, mb: 0.5 }}>{title}</Box>
      {message && <Box sx={{ color: color.muted, fontSize: 13 }}>{message}</Box>}
    </Card>
  );
}

export function EmptyState({ children = 'Nothing here yet.' }: { children?: ReactNode }) {
  return <Box sx={{ textAlign: 'center', color: color.muted, py: 4, fontWeight: 600 }}>{children}</Box>;
}

/** Shows Loading / ErrorState until `data` is available. */
export function QueryBoundary<T>({
  query,
  children,
}: {
  query: { data?: T; isLoading: boolean; error: unknown };
  children: (data: T) => ReactNode;
}) {
  if (query.isLoading) return <Loading />;
  if (query.error) return <ErrorState error={query.error} />;
  if (query.data === undefined) return <EmptyState />;
  return <>{children(query.data)}</>;
}
