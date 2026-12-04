import type { ComponentProps } from 'react';
import { useMatch, useResolvedPath } from 'react-router-dom';
import { Pill } from './primitives';

type Props = { to: string; end?: boolean } & Pick<ComponentProps<typeof Pill>, 'size' | 'children'>;

/** Pill link that highlights when its route (or a child route) is active. */
export function NavPill({ to, end, size, children }: Props) {
  const resolved = useResolvedPath(to);
  const active = useMatch({ path: resolved.pathname, end: end ?? false }) !== null;
  return (
    <Pill to={to} active={active} size={size} aria-current={active ? 'page' : undefined}>
      {children}
    </Pill>
  );
}
