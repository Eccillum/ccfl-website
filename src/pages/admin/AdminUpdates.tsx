import Box from '@mui/material/Box';
import { WEEK_12_ARTICLE, WEEK_12_META } from '../../features/articles/week12';
import { formatDate, type NewsItem } from '../../features/content';
import { useContent, useContentMutations } from '../../hooks/useContent';
import { color } from '../../theme/tokens';
import { AdminPageHeader, Card, DataRow, EmptyState, ErrorState, Loading, Pill, Tag } from '../../ui';

export default function AdminUpdates() {
  const { items, isSample, isLoading, error } = useContent<NewsItem & { blocksJson?: string }>('news');
  const { remove, create } = useContentMutations<Record<string, unknown>>('news');
  const sorted = [...items].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <AdminPageHeader title="UPDATES" sub="Write and publish league updates. They show on Home and the Updates page as soon as they are saved." />
      <Box sx={{ mb: 2.5, display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
        <Pill variant="primary" to="/admin/updates/new">Write a new update</Pill>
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
                  <Pill size="sm" to={`/admin/updates/${item.id}`}>Edit</Pill>
                  <Pill
                    size="sm"
                    variant="danger"
                    disabled={remove.isPending}
                    onClick={() => { if (window.confirm('Delete this update?')) remove.mutate(item.id); }}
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
