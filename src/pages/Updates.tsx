import { useState } from 'react';
import Box from '@mui/material/Box';
import { Link } from 'react-router-dom';
import { formatDate, NEWS_CATEGORIES, type NewsItem } from '../features/content';
import { useContent } from '../hooks/useContent';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, Loading, Pill, Tag } from '../ui';

type Filter = 'All' | (typeof NEWS_CATEGORIES)[number];

function Story({ item, open, onToggle, lead }: { item: NewsItem & { id: string }; open: boolean; onToggle: () => void; lead?: boolean }) {
  return (
    <Card component="article" sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      {item.imageUrl && <Box component="img" src={item.imageUrl} alt="" loading="lazy" sx={{ width: '100%', maxHeight: lead ? 320 : 180, objectFit: 'cover', borderRadius: '14px' }} />}
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <Tag tone={lead ? 'gold' : 'blue'}>{lead ? 'Featured' : item.category}</Tag>
        <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{formatDate(item.date)}</Box>
      </Box>
      <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: lead ? { xs: 28, md: 40 } : 22, lineHeight: 1.1 }}>
        <Box component={Link} to={`/updates/${item.id}`} sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>{item.title}</Box>
      </Box>
      <Box sx={{ color: color.muted, lineHeight: 1.5 }}>{item.summary}</Box>
      {open && item.body && <Box sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{item.body}</Box>}
      {item.blocksJson ? <Box><Pill size="sm" to={`/updates/${item.id}`}>Read update</Pill></Box> : item.body && <Box><Pill size="sm" onClick={onToggle} aria-expanded={open}>{open ? 'Close story' : 'Read story'}</Pill></Box>}
    </Card>
  );
}

export default function Updates() {
  const { items, isLoading } = useContent<NewsItem>('news');
  const [filter, setFilter] = useState<Filter>('All');
  const [openId, setOpenId] = useState<string>();
  if (isLoading) return <Loading />;

  const sorted = items.filter(n => !n.draft).sort((a, b) => b.date.localeCompare(a.date));
  const visible = sorted.filter(n => filter === 'All' || n.category === filter);
  const featured = visible.find(n => n.featured) ?? visible[0];
  const rest = visible.filter(n => n !== featured);
  const toggle = (id: string) => setOpenId(cur => (cur === id ? undefined : id));

  return (
    <>
      <DisplayTitle>UPDATES</DisplayTitle>
      <Box role="group" aria-label="Filter stories" sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center', my: 3 }}>
        {(['All', ...NEWS_CATEGORIES] as const).map(f => (
          <Pill key={f} size="sm" active={filter === f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</Pill>
        ))}
      </Box>
      {!featured ? <EmptyState>{items.length ? 'No stories in this category yet.' : 'No updates yet. Check back soon.'}</EmptyState> : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Story item={featured} lead open={openId === featured.id} onToggle={() => toggle(featured.id)} />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2, alignItems: 'start' }}>
            {rest.map(n => <Story key={n.id} item={n} open={openId === n.id} onToggle={() => toggle(n.id)} />)}
          </Box>
        </Box>
      )}
    </>
  );
}
