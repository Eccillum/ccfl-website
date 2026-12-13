import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { formatDate, type NewsItem } from '../../features/content';
import { listNudges, listReads, NUDGE_COOLDOWN_MS, recordNudge, type ArticleRead } from '../../features/reads/store';
import { useContent } from '../../hooks/useContent';
import { isFirebaseConfigured } from '../../lib/firebase';
import { listApprovedUsers } from '../../lib/store/collections';
import { color, font } from '../../theme/tokens';
import { AdminPageHeader, Card, DataRow, EmptyState, ErrorState, Label, Loading, Pill, Tag } from '../../ui';

const H2 = { m: '0 0 14px', fontFamily: font.display, fontWeight: 400, fontSize: 28 } as const;
const ago = (ms: number) => {
  const m = Math.max(1, Math.round(ms / 60000));
  return m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`;
};

function RateBar({ value }: { value: number }) {
  return (
    <Box sx={{ height: 8, borderRadius: 4, background: color.card2, overflow: 'hidden', minWidth: 60 }}>
      <Box sx={{ height: '100%', width: `${Math.round(value * 100)}%`, background: value === 1 ? color.green : color.gold }} />
    </Box>
  );
}

/** Who has opened each update, who hasn't, and a reminder for the stragglers. */
export default function AdminReads() {
  const qc = useQueryClient();
  const news = useContent<NewsItem>('news', []);
  const reads = useQuery({ queryKey: ['admin', 'reads'], queryFn: listReads, enabled: isFirebaseConfigured, retry: false, staleTime: 0, refetchInterval: 30_000 });
  const nudges = useQuery({ queryKey: ['admin', 'nudges'], queryFn: listNudges, enabled: isFirebaseConfigured, retry: false, staleTime: 0, refetchInterval: 30_000 });
  const owners = useQuery({ queryKey: ['admin', 'approved'], queryFn: listApprovedUsers, enabled: isFirebaseConfigured, retry: false });
  const [picked, setPicked] = useState<string>();
  const [copied, setCopied] = useState(false);
  const stillLoading = news.isLoading || reads.isLoading || owners.isLoading;
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!stillLoading) { setSlow(false); return; }
    const t = window.setTimeout(() => setSlow(true), 10_000);
    return () => window.clearTimeout(t);
  }, [stillLoading]);
  const nudge = useMutation({ mutationFn: ({ id, count }: { id: string; count: number }) => recordNudge(id, count), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'nudges'] }) });

  const articles = useMemo(() => [...news.items].filter(n => !n.draft).sort((a, b) => b.date.localeCompare(a.date)), [news.items]);
  // Only owners are expected to read: members with no team linked (a second commissioner, a test account) would sit in Unread forever.
  const everyone = owners.data ?? [];
  const people = everyone.filter(u => typeof u.rosterId === 'number');
  const skipped = everyone.length - people.length;
  const byArticle = useMemo(() => {
    const m = new Map<string, Map<string, ArticleRead>>();
    for (const r of reads.data ?? []) {
      if (!m.has(r.articleId)) m.set(r.articleId, new Map());
      m.get(r.articleId)!.set(r.email.toLowerCase(), r);
    }
    return m;
  }, [reads.data]);

  if (!isFirebaseConfigured) return (<><AdminPageHeader title="READS" /><ErrorState title="Firebase is not configured" error="Add the VITE_FIREBASE_* values to .env to track reads." /></>);
  if (stillLoading) {
    const waiting = [news.isLoading && 'headlines', reads.isLoading && 'reads', owners.isLoading && 'members'].filter(Boolean).join(', ');
    return (
      <>
        <AdminPageHeader title="READS" sub="Who has opened each headline." />
        <Loading label={slow ? `Still waiting on: ${waiting}` : 'Loading reads'} />
        {slow && <Box sx={{ textAlign: 'center', mt: 2 }}><Pill size="sm" onClick={() => { void news.refetch(); void reads.refetch(); void owners.refetch(); }}>Try again</Pill></Box>}
      </>
    );
  }
  const loadError = reads.error ?? owners.error;

  const rateOf = (id: string) => (people.length ? people.filter(p => byArticle.get(id)?.has(p.email.toLowerCase())).length / people.length : 0);
  const current = articles.find(a => a.id === picked) ?? articles[0];
  const readMap = current ? byArticle.get(current.id) ?? new Map<string, ArticleRead>() : new Map<string, ArticleRead>();
  const readers = people.filter(p => readMap.has(p.email.toLowerCase())).sort((a, b) => (readMap.get(a.email.toLowerCase())!.firstReadAt?.toMillis() ?? 0) - (readMap.get(b.email.toLowerCase())!.firstReadAt?.toMillis() ?? 0));
  const unread = people.filter(p => !readMap.has(p.email.toLowerCase()));
  const nudgeDoc = current ? (nudges.data ?? []).find(n => n.articleId === current.id) : undefined;
  const sinceNudge = nudgeDoc?.lastNudgedAt ? Date.now() - nudgeDoc.lastNudgedAt.toMillis() : Infinity;
  const coolingDown = sinceNudge < NUDGE_COOLDOWN_MS;

  const link = current ? `${window.location.origin}/headlines/${current.id}` : '';
  const message = current ? `Reminder: please read "${current.title}" on the CCFL site: ${link}` : '';
  const finishNudge = () => { if (current) nudge.mutate({ id: current.id, count: nudgeDoc?.count ?? 0 }); };
  const sendEmail = () => {
    window.location.href = `mailto:?bcc=${encodeURIComponent(unread.map(u => u.email).join(','))}&subject=${encodeURIComponent(`CCFL: ${current?.title ?? 'headline'}`)}&body=${encodeURIComponent(message)}`;
    finishNudge();
  };
  const copyMessage = async () => {
    await navigator.clipboard.writeText(`${message}\nStill to read: ${unread.map(u => u.displayName || u.email).join(', ')}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    finishNudge();
  };

  return (
    <>
      <AdminPageHeader title="READS" sub="Who has opened each headline. A read is logged the first time a signed-in owner opens it." />
      {loadError && <Box sx={{ mb: 2 }}><ErrorState error={loadError} title="Couldn't load reads" /></Box>}
      {articles.length === 0 ? <Card><EmptyState>No published headlines yet.</EmptyState></Card> : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 5fr) minmax(0, 7fr)' }, gap: 2.5, alignItems: 'start' }}>
          <Card>
            <Box component="h2" sx={H2}>HEADLINES</Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {articles.map(a => {
                const rate = rateOf(a.id);
                const on = a.id === current?.id;
                return (
                  <DataRow key={a.id} cols="minmax(0,1fr) 70px 42px" onClick={() => setPicked(a.id)} sx={{ cursor: 'pointer', alignItems: 'center', outline: on ? `3px solid ${color.gold}` : 'none', outlineOffset: -3 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Box sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</Box>
                      <Box sx={{ fontSize: 11, color: color.muted }}>{formatDate(a.date)}</Box>
                    </Box>
                    <RateBar value={rate} />
                    <b style={{ textAlign: 'right' }}>{Math.round(rate * 100)}%</b>
                  </DataRow>
                );
              })}
            </Box>
          </Card>

          {current && (
            <Card>
              <Box component="h2" sx={{ ...H2, mb: 0.5 }}>{current.title}</Box>
              <Box sx={{ color: color.muted, fontSize: 12, fontWeight: 700, mb: 2 }}>
                {readers.length} of {people.length} read · {Math.round(rateOf(current.id) * 100)}%{skipped > 0 ? ` · ${skipped} member${skipped === 1 ? '' : 's'} without a team not counted` : ''}
                {nudgeDoc?.lastNudgedAt && ` · last reminder ${ago(sinceNudge)} ago`}
              </Box>

              <Label>Not read yet ({unread.length})</Label>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px', mt: 0.75, mb: 1.5 }}>
                {unread.length === 0 ? <EmptyState>Everyone has read this.</EmptyState> : unread.map(u => (
                  <DataRow key={u.email} cols="minmax(0,1fr) auto"><span>{u.displayName || u.email}</span><Tag tone="gold">Unread</Tag></DataRow>
                ))}
              </Box>
              {unread.length > 0 && (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mb: 2.5 }}>
                  <Pill size="sm" variant="primary" onClick={sendEmail} disabled={coolingDown || nudge.isPending}>Email unread owners</Pill>
                  <Pill size="sm" onClick={() => void copyMessage()} disabled={coolingDown || nudge.isPending}>{copied ? 'Copied' : 'Copy for Discord'}</Pill>
                  {coolingDown && <Box sx={{ fontSize: 12, color: color.muted }}>Reminded {ago(sinceNudge)} ago. Next one in {ago(NUDGE_COOLDOWN_MS - sinceNudge)}.</Box>}
                </Box>
              )}

              <Label>Read ({readers.length})</Label>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px', mt: 0.75 }}>
                {readers.length === 0 ? <EmptyState>No one yet.</EmptyState> : readers.map(u => {
                  const at = readMap.get(u.email.toLowerCase())?.firstReadAt?.toDate();
                  return (
                    <DataRow key={u.email} cols="minmax(0,1fr) auto"><span>{u.displayName || u.email}</span><Box sx={{ fontSize: 12, color: color.muted }}>{at ? at.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''}</Box></DataRow>
                  );
                })}
              </Box>
            </Card>
          )}
        </Box>
      )}
    </>
  );
}
