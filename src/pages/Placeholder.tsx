import { DisplayTitle, EmptyState } from '../ui';

/** Temporary body for a page that has not been ported from its board yet. */
export default function Placeholder({ title }: { title: string }) {
  return (
    <>
      <DisplayTitle>{title}</DisplayTitle>
      <EmptyState>This page is being rebuilt.</EmptyState>
    </>
  );
}
