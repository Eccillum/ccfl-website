import { useState } from 'react';
import Box from '@mui/material/Box';
import { Link, useSearchParams } from 'react-router-dom';
import { isPollClosed, type Poll } from '../features/polls/store';
import { usePolls } from '../features/polls/usePolls';
import { formatDate, NEWS_CATEGORIES, type NewsItem } from '../features/content';
import { useRecordRead } from '../features/reads/useRecordRead';
import { useContent } from '../hooks/useContent';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, Loading, Pill, Tag } from '../ui';

type Filter = 'All' | (typeof NEWS_CATEGORIES)[number];

function Story({ item, open, onToggle, lead, poll }: { item: NewsItem & { id: string }; open: boolean; onToggle: () => void; lead?: boolean; poll?: Poll }) {
  const action = item.blocksJson
    ? <Pill size="sm" to={`/headlines/${item.id}`}>{item.pollId ? (poll && isPollClosed(poll) ? 'See results' : 'Vote') : item.questionnaireId ? 'Fill it out' : 'Read article'}</Pill>
    : item.body && <Pill size="sm" onClick={onToggle} aria-expanded={open}>{open ? 'Close story' : 'Read story'}</Pill>;
  // The featured story is a tall card; the rest are wide rows with the button at the end (stacked on phones).
  return (
    <Card component="article" sx={{ display: 'flex', flexDirection: lead ? 'column' : { xs: 'column', sm: 'row' }, alignItems: lead ? 'stretch' : { xs: 'stretch', sm: 'center' }, gap: lead ? 1.25 : { xs: 1.25, sm: 2.5 } }}>
      {item.imageUrl && <Box component="img" src={item.imageUrl} alt="" loading="lazy" sx={{ width: lead ? '100%' : { xs: '100%', sm: 180 }, height: lead ? 'auto' : { sm: 120 }, flex: 'none', maxHeight: lead ? 320 : 180, objectFit: 'cover', borderRadius: '12px' }} />}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Tag tone={lead ? 'gold' : 'blue'}>{lead ? 'Featured' : item.category}</Tag>
          {item.pollId && poll && <Tag tone={isPollClosed(poll) ? 'cream' : 'green'}>{isPollClosed(poll) ? 'Closed' : 'Open'}</Tag>}
          <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{formatDate(item.date)}</Box>
        </Box>
        <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: lead ? { xs: 28, md: 40 } : 22, lineHeight: 1.1 }}>
          <Box component={Link} to={`/headlines/${item.id}`} sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>{item.title}</Box>
        </Box>
        <Box sx={{ color: color.muted, lineHeight: 1.5 }}>{item.summary}</Box>
        {open && item.body && <Box sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{item.body}</Box>}
      </Box>
      {action && <Box sx={{ flex: 'none' }}>{action}</Box>}
    </Card>
  );
}

export default function Updates() {
  const { items, isLoading } = useContent<NewsItem>('news');
  const [params] = useSearchParams();
  const polls = usePolls();
  const pollOf = (n: NewsItem) => polls.data?.find(p => p.id === n.pollId);
  const wanted = params.get('category');
  const [filter, setFilter] = useState<Filter>((NEWS_CATEGORIES as readonly string[]).includes(wanted ?? '') ? (wanted as Filter) : 'All');
  const [openId, setOpenId] = useState<string>();
  // Plain-text stories open in place on this page, so reading one has to count here too.
  useRecordRead(openId, !!openId);
  if (isLoading) return <Loading />;

  const sorted = items.filter(n => !n.draft).sort((a, b) => b.date.localeCompare(a.date));
  const visible = sorted.filter(n => filter === 'All' || n.category === filter);
  const featured = visible.find(n => n.featured) ?? visible[0];
  const rest = visible.filter(n => n !== featured);
  const toggle = (id: string) => setOpenId(cur => (cur === id ? undefined : id));

  return (
    <>
      <DisplayTitle>HEADLINES</DisplayTitle>
      <Box role="group" aria-label="Filter stories" sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center', my: 3 }}>
        {(['All', ...NEWS_CATEGORIES] as const).map(f => (
          <Pill key={f} size="sm" active={filter === f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f === 'Polls' ? 'The Ballot Box' : f}</Pill>
        ))}
        {filter === 'Polls' && <Pill size="sm" to="/petitions">Petitions</Pill>}
      </Box>
      {!featured ? <EmptyState>{items.length ? 'No stories in this category yet.' : 'No headlines yet. Check back soon.'}</EmptyState> : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Story item={featured} poll={pollOf(featured)} lead open={openId === featured.id} onToggle={() => toggle(featured.id)} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {rest.map(n => <Story key={n.id} item={n} poll={pollOf(n)} open={openId === n.id} onToggle={() => toggle(n.id)} />)}
          </Box>
        </Box>
      )}
    </>
  );
}
