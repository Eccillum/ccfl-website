import { useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { Puck, type Data } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { useNavigate, useParams } from 'react-router-dom';
import { buildConfig, parseArticle } from '../../features/articles/blocks';
import { NEWS_CATEGORIES, type NewsItem } from '../../features/content';
import { useContent, useContentMutations } from '../../hooks/useContent';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { isFirebaseConfigured } from '../../lib/firebase';
import { Card, ErrorState, Loading, Pill, AdminPageHeader } from '../../ui';

type Meta = Pick<NewsItem, 'title' | 'category' | 'date' | 'summary' | 'imageUrl' | 'featured' | 'discord'>;

const today = () => new Date().toISOString().slice(0, 10);

/** Block editor for one update. `/admin/updates/new` starts a fresh one. */
export default function AdminUpdateEditor() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { leagueId } = useCurrentLeague();
  const teamsQuery = useLeagueTeams(leagueId);
  const { items, isLoading } = useContent<NewsItem>('news');
  const { create, save } = useContentMutations<Record<string, unknown>>('news');

  const existing = isNew ? undefined : items.find(n => n.id === id);
  const [meta, setMeta] = useState<Meta>({ title: '', category: 'Recaps', date: today(), summary: '', imageUrl: '', featured: false, discord: true });
  const [loaded, setLoaded] = useState(isNew);
  const [saved, setSaved] = useState<'' | 'draft' | 'published'>('');
  const [isDraft, setIsDraft] = useState(false);
  const latest = useRef<Data | null>(null);

  useEffect(() => {
    if (existing && !loaded) {
      setMeta({ title: existing.title, category: existing.category, date: existing.date, summary: existing.summary, imageUrl: existing.imageUrl ?? '', featured: Boolean(existing.featured), discord: existing.discord !== false });
      setIsDraft(Boolean(existing.draft));
      setLoaded(true);
    }
  }, [existing, loaded]);

  const config = useMemo(() => buildConfig(teamsQuery.data?.teams ?? [], { editor: true }), [teamsQuery.data]);
  const initialData = useMemo(() => parseArticle((existing as { blocksJson?: string } | undefined)?.blocksJson), [existing]);

  if (isLoading || (!isNew && !loaded && !existing) || teamsQuery.isLoading) return <Loading />;
  if (!isNew && !existing) return <ErrorState title="Update not found" error="It may have been deleted." />;

  const set = <K extends keyof Meta>(key: K, value: Meta[K]) => { setSaved(''); setMeta(m => ({ ...m, [key]: value })); };
  const failure = create.error ?? save.error;

  const write = async (data: Data, draft: boolean) => {
    const doc = { ...meta, imageUrl: meta.imageUrl || '', blocksJson: JSON.stringify(data), draft };
    if (isNew) {
      const newId = await create.mutateAsync(doc);
      navigate(`/admin/updates/${newId}`, { replace: true });
    } else {
      await save.mutateAsync({ id: id!, data: doc });
    }
    setIsDraft(draft);
    setSaved(draft ? 'draft' : 'published');
  };
  const busy = create.isPending || save.isPending;

  return (
    <>
      <AdminPageHeader title={isNew ? 'NEW UPDATE' : 'EDIT UPDATE'} sub="Fill in the details, then build the article from blocks. Publish saves it to the site." />
      {!isFirebaseConfigured && <ErrorState title="Firebase is not configured" error="Add the VITE_FIREBASE_* values to .env.local to save." />}
      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' }, gap: 1.75, mb: 2.5 }}>
        <TextField label="Headline" size="small" required value={meta.title} onChange={e => set('title', e.target.value)} />
        <TextField label="Category" size="small" select value={meta.category} onChange={e => set('category', e.target.value as Meta['category'])}>
          {NEWS_CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField label="Date" size="small" type="date" value={meta.date} onChange={e => set('date', e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField label="Standfirst (shows on the card)" size="small" multiline minRows={2} value={meta.summary} onChange={e => set('summary', e.target.value)} sx={{ gridColumn: { md: '1 / span 2' } }} />
        <TextField label="Cover photo URL (optional)" size="small" type="url" value={meta.imageUrl ?? ''} onChange={e => set('imageUrl', e.target.value)} />
        <Box component="label" sx={{ display: 'flex', gap: 1, alignItems: 'center', fontWeight: 700 }}>
          <input type="checkbox" checked={Boolean(meta.featured)} onChange={e => set('featured', e.target.checked)} />
          Feature this update
        </Box>
        <Box component="label" sx={{ display: 'flex', gap: 1, alignItems: 'center', fontWeight: 700 }}>
          <input type="checkbox" checked={meta.discord !== false} onChange={e => set('discord', e.target.checked)} />
          Post to Discord
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', gridColumn: '1 / -1' }}>
          <Pill disabled={busy} onClick={() => write(latest.current ?? initialData, true)}>{isNew || isDraft ? 'Save draft' : 'Unpublish & save as draft'}</Pill>
          <Box sx={{ fontSize: 13, color: 'text.secondary' }}>
            {isDraft ? 'Currently a draft: only commissioners can see it.' : isNew ? 'Not saved yet.' : 'Currently published.'} Use the Publish button in the editor to make it public.
          </Box>
          {saved === 'draft' && <Box sx={{ fontWeight: 800 }}>Draft saved.</Box>}
          {saved === 'published' && <Box sx={{ fontWeight: 800 }}>Published. <Pill size="sm" to="/headlines">View updates</Pill></Box>}
        </Box>
        {failure && <ErrorState error={failure} title="Could not save" />}
      </Card>

      {/* Puck brings its own light UI; it sits in a white frame so it reads as the "paper" being edited. */}
      {/* The editor breaks out of the admin page's narrow column to use the full browser width, and is tall
          enough that its own panels scroll instead of the page fighting them. */}
      <Box
        sx={{
          position: 'relative',
          left: '50%',
          width: '100vw',
          ml: '-50vw',
          px: { xs: 0, md: 1.5 },
          boxSizing: 'border-box',
        }}
      >
        <Box sx={{ borderRadius: { xs: 0, md: '16px' }, overflow: 'hidden', border: '2.5px solid', borderColor: 'divider', height: 'calc(100vh - 16px)', minHeight: 640, background: '#fff', color: '#000' }}>
        <Puck
          config={config}
          data={initialData}
          iframe={{ enabled: false }}
          onChange={d => { latest.current = d; }}
          onPublish={d => write(d, false)}
        />
        </Box>
      </Box>
    </>
  );
}
