import { useMemo } from 'react';
import Box from '@mui/material/Box';
import { Render } from '@puckeditor/core';
import { useParams } from 'react-router-dom';
import { ARTICLE_WIDTH, buildConfig, parseArticle } from '../features/articles/blocks';
import { formatDate, type NewsItem } from '../features/content';
import { useContent } from '../hooks/useContent';
import { useAuth } from '../auth/AuthContext';
import { useRecordRead } from '../features/reads/useRecordRead';
import { useCurrentLeague, useLeagueTeams } from '../hooks/useSleeper';
import { color, font } from '../theme/tokens';
import { DisplayTitle, EmptyState, Loading, Pill, Tag } from '../ui';

/** A single update, rendered from its blocks. Older plain-text updates fall back to their body text. */
export default function UpdateArticle() {
  const { id } = useParams();
  const { isCommissioner } = useAuth();
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId);
  const { items, isLoading } = useContent<NewsItem & { blocksJson?: string }>('news');
  const item = items.find(n => n.id === id);
  const config = useMemo(() => buildConfig(teams.data?.teams ?? []), [teams.data]);
  const data = useMemo(() => parseArticle(item?.blocksJson), [item]);
  useRecordRead(item?.id, !!item && !item.draft);

  if (isLoading || teams.isLoading) return <Loading />;
  if (!item || (item.draft && !isCommissioner)) return <EmptyState>That headline doesn&apos;t exist. <Pill size="sm" to="/headlines">Back to headlines</Pill></EmptyState>;

  return (
    <Box component="article" sx={{ maxWidth: ARTICLE_WIDTH, mx: 'auto' }}>
      <Box sx={{ mb: 2 }}><Pill size="sm" to="/headlines">&larr; All headlines</Pill></Box>
      {item.draft && <Box sx={{ mb: 2, textAlign: 'center' }}><Tag tone="gold">Draft: only commissioners can see this</Tag></Box>}
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', justifyContent: 'center', mb: 1.5 }}>
        <Tag tone="blue">{item.category}</Tag>
        <Box sx={{ fontSize: 11, color: color.muted, fontWeight: 700 }}>{formatDate(item.date)}</Box>
      </Box>
      <DisplayTitle component="h1" size={48}>{item.title}</DisplayTitle>
      {data.content.length > 0 ? (
        <Render config={config} data={data} />
      ) : (
        <Box sx={{ mt: 3, fontFamily: font.body, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{item.body ?? item.summary}</Box>
      )}
    </Box>
  );
}
