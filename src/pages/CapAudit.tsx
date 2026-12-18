import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import { useMutation } from '@tanstack/react-query';
import CapNav from '../features/cap/CapNav';
import { AUDIT_PAGE, changes, csvOf, KIND_LABEL, parsePayload, summarize, useAuditPage, useCheckpoints, verifyChain, type AuditDoc } from '../features/cap/audit';
import { useCurrentLeague, useLeagueTeams } from '../hooks/useSleeper';
import { formatMoney } from '../lib/cap/engine';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, EmptyState, ErrorState, Loading, Pill, SectionTitle, Tag } from '../ui';

const when = (ms: number) => new Date(ms).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const TONE: Record<string, 'green' | 'gold' | 'red' | 'blue' | 'cream'> = { 'contract-created': 'green', 'contract-changed': 'gold', 'contract-removed': 'red', 'config-changed': 'blue', 'market-refreshed': 'cream' };

function Entry({ d, teamName }: { d: AuditDoc; teamName: (r: number) => string }) {
  const [open, setOpen] = useState(false);
  const p = parsePayload(d);
  const diff = p.kind === 'contract-changed' || p.kind === 'config-changed' ? changes(p.before, p.after) : [];
  return (
    <Box sx={{ background: color.card2, borderRadius: '12px', px: 1.5, py: 1.1 }}>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ fontFamily: font.display, fontSize: 13, color: color.muted }}>#{d.seq}</Box>
        <Tag tone={TONE[p.kind] ?? 'cream'}>{KIND_LABEL[p.kind] ?? p.kind}</Tag>
        <Box sx={{ fontSize: 11, fontWeight: 700, color: color.muted, ml: 'auto' }}>{when(d.at)}</Box>
      </Box>
      <Box sx={{ mt: 0.5, fontWeight: 700, fontSize: 14, overflowWrap: 'anywhere' }}>{summarize(p, teamName)}</Box>
      <Box sx={{ fontSize: 11.5, fontWeight: 600, color: color.muted, mt: 0.25 }}>By {p.actor.label}</Box>
      {diff.length > 0 && (
        <Box sx={{ mt: 0.75, display: 'grid', gap: '2px' }}>
          {diff.slice(0, open ? 100 : 4).map(c => (
            <Box key={c.field} sx={{ fontSize: 12, fontWeight: 600, overflowWrap: 'anywhere' }}>
              <Box component="span" sx={{ color: color.muted }}>{c.field}: </Box>{c.from} <Box component="span" sx={{ color: color.muted }}>→</Box> <b>{c.to}</b>
            </Box>
          ))}
          {diff.length > 4 && <Box component="button" type="button" onClick={() => setOpen(o => !o)} sx={{ all: 'unset', cursor: 'pointer', fontSize: 11, fontWeight: 800, color: color.green, justifySelf: 'start' }}>{open ? 'Show less' : `Show all ${diff.length} changes`}</Box>}
        </Box>
      )}
      <Box sx={{ mt: 0.75, fontSize: 11, color: color.muted, fontFamily: 'monospace', overflowWrap: 'anywhere' }}>hash {d.hash.slice(0, 16)}… ← {d.prevHash.slice(0, 16)}…</Box>
    </Box>
  );
}

/** The public cap audit: every change to a contract or a cap setting, in order, tamper-evident, and checkable by anyone with access. */
export default function CapAudit() {
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId).data?.teams ?? [];
  const teamName = (r: number) => teams.find(t => t.rosterId === r)?.short ?? `Team ${r}`;
  const [count, setCount] = useState(AUDIT_PAGE);
  const [team, setTeam] = useState<number | 'all'>('all');
  const [kind, setKind] = useState<string>('all');
  const log = useAuditPage(count);
  const checks = useCheckpoints();
  const verify = useMutation({ mutationFn: verifyChain });

  const rows = useMemo(() => (log.data ?? []).filter(d => (team === 'all' || d.rosterId === team) && (kind === 'all' || d.kind === kind)), [log.data, team, kind]);
  const latest = checks.data?.[0];
  const download = () => {
    const url = URL.createObjectURL(new Blob([csvOf([...(log.data ?? [])].reverse(), teamName)], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'ccfl-cap-audit.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <DisplayTitle accent="green" size={56}>Cap Audit</DisplayTitle>
      <CapNav />
      <Card sx={{ mb: 2.5 }}>
        <Box sx={{ fontFamily: font.display, fontSize: 20, mb: 0.5 }}>HOW THIS KEEPS EVERYONE HONEST</Box>
        <Box sx={{ color: color.muted, fontSize: 13.5, lineHeight: 1.55 }}>
          Every contract signed, changed or removed, and every edit to the cap rules, is recorded here automatically by the server, whoever makes it, the commissioner included. Nobody can add, edit or delete an entry from the website. Each entry carries a fingerprint (a hash) of the one before it, so changing or removing anything old breaks the chain, and the button below re-checks it in your own browser. Each morning the latest fingerprint is also posted to the league&apos;s Discord channel, so the record can&apos;t be quietly rewritten later.
        </Box>
        <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center', flexWrap: 'wrap', mt: 1.5 }}>
          <Pill size="sm" variant="primary" disabled={verify.isPending} onClick={() => verify.mutate()}>{verify.isPending ? 'Checking…' : 'Verify the chain'}</Pill>
          <Pill size="sm" onClick={download} disabled={!log.data?.length}>Download CSV</Pill>
          {verify.data && <Box sx={{ fontSize: 13, fontWeight: 800, color: verify.data.ok ? color.green : color.redText }}>{verify.data.ok ? '✓ ' : '✗ '}{verify.data.message}</Box>}
          {verify.error && <ErrorState error={verify.error} title="Could not check" />}
        </Box>
      </Card>

      {latest && (
        <>
          <SectionTitle>Daily checkpoint</SectionTitle>
          <Card sx={{ p: { xs: 1.5, md: 2.25 } }}>
            <Box sx={{ fontSize: 12.5, color: color.muted, fontWeight: 600, mb: 1 }}>
              {latest.date} · {latest.seq} entries · chain head <Box component="span" sx={{ fontFamily: 'monospace', overflowWrap: 'anywhere' }}>{latest.headHash.slice(0, 20)}…</Box> · salary committed this season against a {formatMoney(latest.cap)} cap (before IR and taxi relief)
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' }, gap: '6px' }}>
              {latest.teams.map(t => (
                <Box key={t.rosterId} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, background: color.card2, borderRadius: '12px', px: 1.25, py: 0.75, fontSize: 13, fontWeight: 700 }}>
                  <span>{teamName(t.rosterId)} <Box component="span" sx={{ color: color.muted, fontWeight: 600 }}>· {t.count} contracts</Box></span>
                  <span style={{ color: t.committed > latest.cap ? color.redText : undefined }}>{formatMoney(t.committed)}</span>
                </Box>
              ))}
            </Box>
          </Card>
        </>
      )}

      <SectionTitle>Every change</SectionTitle>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5, justifyContent: 'center' }}>
        <Box component="select" value={team} onChange={e => setTeam(e.target.value === 'all' ? 'all' : Number(e.target.value))} aria-label="Team" sx={{ background: color.card2, color: color.cream, border: `2px solid ${color.line}`, borderRadius: '999px', px: 1.5, py: 0.75, fontWeight: 700, font: 'inherit' }}>
          <option value="all">All teams</option>
          {teams.map(t => <option key={t.rosterId} value={t.rosterId}>{t.short}</option>)}
        </Box>
        <Box component="select" value={kind} onChange={e => setKind(e.target.value)} aria-label="Type" sx={{ background: color.card2, color: color.cream, border: `2px solid ${color.line}`, borderRadius: '999px', px: 1.5, py: 0.75, fontWeight: 700, font: 'inherit' }}>
          <option value="all">All changes</option>
          {Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Box>
      </Box>
      {log.isLoading ? <Loading label="Loading the audit log" /> : log.error ? <ErrorState error={log.error} /> : rows.length === 0 ? (
        <Card><EmptyState>{log.data?.length ? 'No entries match those filters.' : 'Nothing has been logged yet. The first contract or cap-setting change will appear here.'}</EmptyState></Card>
      ) : (
        <Box sx={{ display: 'grid', gap: '8px' }}>
          {rows.map(d => <Entry key={d.seq} d={d} teamName={teamName} />)}
          {(log.data?.length ?? 0) >= count && <Box sx={{ textAlign: 'center', mt: 1 }}><Pill size="sm" onClick={() => setCount(c => c + AUDIT_PAGE)}>Load older entries</Pill></Box>}
        </Box>
      )}
    </>
  );
}
