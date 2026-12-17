import Box from '@mui/material/Box';
import { WEEK_12_ARTICLE, WEEK_12_META } from '../../features/articles/week12';
import { WEEK_14_ARTICLE, WEEK_14_META } from '../../features/articles/week14';
import { WEEK_13_ARTICLE, WEEK_13_META } from '../../features/articles/week13';
import { CAP_FEATURE_ARTICLE, CAP_FEATURE_META } from '../../features/articles/capFeature';
import { ELO_FEATURE_ARTICLE, ELO_FEATURE_META } from '../../features/articles/eloFeature';
import { formatDate, type NewsItem } from '../../features/content';
import { useContent, useContentMutations } from '../../hooks/useContent';
import { color } from '../../theme/tokens';
import { AdminPageHeader, Card, DataRow, EmptyState, ErrorState, Loading, Pill, Tag, useConfirm } from '../../ui';

export default function AdminUpdates() {
  const confirm = useConfirm();
  const { items, isSample, isLoading, error } = useContent<NewsItem & { blocksJson?: string }>('news');
  const { remove, create } = useContentMutations<Record<string, unknown>>('news');
  const sorted = [...items].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <AdminPageHeader title="HEADLINES" sub="Saved headlines appear on the site right away." />
      <Box sx={{ mb: 2.5, display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
        <Pill variant="primary" to="/admin/updates/new">Write a new headline</Pill>
        {!isSample && !items.some(i => i.title === CAP_FEATURE_META.title) && (
          <Pill disabled={create.isPending} onClick={() => create.mutate({ ...CAP_FEATURE_META, blocksJson: JSON.stringify(CAP_FEATURE_ARTICLE) })}>
            {create.isPending ? 'Saving…' : 'Add the Caps & Contracts article (draft)'}
          </Pill>
        )}
        {!items.some(i => i.title === ELO_FEATURE_META.title) && (
          <Pill variant="primary" disabled={create.isPending} onClick={() => create.mutate({ ...ELO_FEATURE_META, blocksJson: JSON.stringify(ELO_FEATURE_ARTICLE) })}>
            {create.isPending ? 'Saving…' : 'Add the Power Ratings article (draft)'}
          </Pill>
        )}
        {!items.some(i => i.title === WEEK_14_META.title) && (
          <Pill variant="primary" disabled={create.isPending} onClick={() => create.mutate({ ...WEEK_14_META, blocksJson: JSON.stringify(WEEK_14_ARTICLE) })}>
            {create.isPending ? 'Saving…' : 'Add the Week 14 recap (draft)'}
          </Pill>
        )}
        {!items.some(i => i.title === WEEK_13_META.title) && (
          <Pill variant="primary" disabled={create.isPending} onClick={() => create.mutate({ ...WEEK_13_META, blocksJson: JSON.stringify(WEEK_13_ARTICLE) })}>
            {create.isPending ? 'Posting…' : 'Post the Week 13 recap'}
          </Pill>
        )}
        {isSample && (
          <Pill disabled={create.isPending} onClick={() => create.mutate({ ...WEEK_12_META, blocksJson: JSON.stringify(WEEK_12_ARTICLE) })}>
            {create.isPending ? 'Posting…' : 'Post the Week 12 example'}
          </Pill>
        )}
      </Box>
      {create.error && <ErrorState error={create.error} title="Could not post" />}
      <Card>
        {isLoading ? <Loading /> : error ? <ErrorState error={error} /> : isSample ? <EmptyState>Nothing published yet.</EmptyState> : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {sorted.map(item => (
              <DataRow key={item.id} cols="minmax(0,1fr) auto">
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</Box>
                  <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700, display: 'flex', gap: 1, alignItems: 'center' }}>
                    {item.category} · {formatDate(item.date)}{item.featured ? ' · featured' : ''}
                    {item.draft && <Tag tone="gold">Draft</Tag>}
                    {!item.blocksJson && <Tag tone="cream">Plain text</Tag>}
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.75 }}>
                  <Pill size="sm" to={`/headlines/${item.id}`}>View</Pill>
                  <Pill size="sm" to={`/admin/updates/${item.id}`}>Edit</Pill>
                  <Pill
                    size="sm"
                    variant="danger"
                    disabled={remove.isPending}
                    onClick={() => { void confirm({ message: 'Delete this headline?', confirmLabel: 'Delete', danger: true }).then(ok => { if (ok) remove.mutate(item.id); }); }}
                  >
                    Delete
                  </Pill>
                </Box>
              </DataRow>
            ))}
          </Box>
        )}
        {remove.error && <ErrorState error={remove.error} title="Could not delete" />}
      </Card>
    </>
  );
}
