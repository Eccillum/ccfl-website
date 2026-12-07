import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import { useQuery } from '@tanstack/react-query';
import { listApprovedUsers } from '../../lib/store/collections';
import { useCurrentLeague, useLeagueTeams } from '../../hooks/useSleeper';
import { color, font } from '../../theme/tokens';
import { Card, ErrorState, Label, Loading, Pill } from '../../ui';
import { answerText, listResponses, toCsv, type Question, type Questionnaire } from './store';

function Bars({ rows }: { rows: Array<{ label: string; n: number }> }) {
  const total = rows.reduce((a, r) => a + r.n, 0);
  const top = Math.max(0, ...rows.map(r => r.n));
  return (
    <Box sx={{ display: 'grid', gap: 0.75 }}>
      {rows.map(r => (
        <Box key={r.label}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}><span>{r.label}</span><span style={{ color: color.muted }}>{r.n} · {total ? Math.round((r.n / total) * 100) : 0}%</span></Box>
          <Box sx={{ height: 8, borderRadius: 4, background: color.card2, overflow: 'hidden', mt: 0.4 }}><Box sx={{ height: '100%', width: `${total ? (r.n / total) * 100 : 0}%`, background: r.n > 0 && r.n === top ? color.gold : color.muted }} /></Box>
        </Box>
      ))}
    </Box>
  );
}

/** An uploaded photo with the team name; click to open the full-size original in a new tab (right-click to save). */
function PhotoThumb({ team, url }: { team: string; url: string }) {
  return (
    <Box component="a" href={url} target="_blank" rel="noreferrer" sx={{ display: 'grid', gap: 0.5, textDecoration: 'none', color: 'inherit', width: 150 }}>
      <Box component="img" src={url} alt={`${team} photo`} loading="lazy" sx={{ width: 150, height: 150, objectFit: 'cover', borderRadius: '12px', border: `2px solid ${color.line}` }} />
      <Box sx={{ color: color.gold, fontWeight: 800, fontSize: 13 }}>{team}</Box>
    </Box>
  );
}

type Row = { team: string; email: string; response: Awaited<ReturnType<typeof listResponses>>[number] };

function Summary({ q, rows }: { q: Question; rows: Row[] }) {
  const answers = rows.map(r => ({ team: r.team, a: r.response.answers[q.id] })).filter(x => x.a !== undefined);
  if (q.type === 'photo') {
    return answers.length === 0 ? <Box sx={{ color: color.muted, fontSize: 13 }}>No photos yet.</Box> : (
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
        {answers.map((x, i) => <PhotoThumb key={i} team={x.team} url={String(x.a)} />)}
      </Box>
    );
  }
  if (q.type === 'text') {
    return answers.length === 0 ? <Box sx={{ color: color.muted, fontSize: 13 }}>No written answers.</Box> : (
      <Box sx={{ display: 'grid', gap: 1 }}>{answers.map((x, i) => <Box key={i} sx={{ fontSize: 14, lineHeight: 1.5 }}><Box component="span" sx={{ color: color.gold, fontWeight: 800, mr: 1 }}>{x.team}</Box>{String(x.a)}</Box>)}</Box>
    );
  }
  if (q.type === 'rating') {
    const scale = q.scale ?? 5;
    const nums = answers.map(x => Number(x.a));
    const avg = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
    return (
      <Box sx={{ display: 'grid', gap: 1 }}>
        <Box sx={{ fontFamily: font.display, fontSize: 28 }}>{nums.length ? avg.toFixed(1) : '–'}<Box component="span" sx={{ fontSize: 13, color: color.muted }}> / {scale} average</Box></Box>
        <Bars rows={Array.from({ length: scale }, (_, i) => ({ label: String(i + 1), n: nums.filter(n => n === i + 1).length }))} />
      </Box>
    );
  }
  const labels = q.type === 'yesno' ? ['Yes', 'No'] : q.options ?? [];
  const given = (a: unknown) => (Array.isArray(a) ? (a as string[]) : [answerText(q, a as never)]);
  const others = answers.flatMap(x => given(x.a).filter(v => v && !labels.includes(v)).map(v => ({ team: x.team, v })));
  return (
    <Box sx={{ display: 'grid', gap: 1.25 }}>
      <Bars rows={labels.map(l => ({ label: l, n: answers.filter(x => given(x.a).includes(l)).length }))} />
      {others.length > 0 && <Box sx={{ fontSize: 14, lineHeight: 1.5 }}><Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: color.muted }}>OTHER</Box>{others.map((o, i) => <Box key={i}><Box component="span" sx={{ color: color.gold, fontWeight: 800, mr: 1 }}>{o.team}</Box>{o.v}</Box>)}</Box>}
    </Box>
  );
}

/** Commissioner results: response rate, summary per question, every team's answers, and a CSV download. */
export default function QuestionnaireResults({ q }: { q: Questionnaire }) {
  const { leagueId } = useCurrentLeague();
  const teams = useLeagueTeams(leagueId).data?.teams ?? [];
  const responses = useQuery({ queryKey: ['questionnaire', q.id, 'responses'], queryFn: () => listResponses(q.id), retry: false, refetchInterval: 30_000 });
  const owners = useQuery({ queryKey: ['admin', 'approved'], queryFn: listApprovedUsers, retry: false });
  const [view, setView] = useState<'summary' | 'teams'>('summary');

  const teamName = (rosterId?: number, fallback?: string) => teams.find(t => t.rosterId === rosterId)?.short ?? fallback ?? 'Unlinked';
  const rows: Row[] = useMemo(() => (responses.data ?? []).map(r => ({ team: teamName(r.rosterId, r.displayName ?? r.email.split('@')[0]), email: r.email, response: r })).sort((a, b) => a.team.localeCompare(b.team)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [responses.data, teams]);

  if (responses.isLoading || owners.isLoading) return <Loading />;
  if (responses.error) return <ErrorState error={responses.error} title="Could not load responses" />;

  const expected = (owners.data ?? []).filter(u => typeof u.rosterId === 'number');
  const done = new Set(rows.map(r => r.email));
  const waiting = expected.filter(u => !done.has(u.email.toLowerCase()));
  const rate = expected.length ? Math.round((expected.filter(u => done.has(u.email.toLowerCase())).length / expected.length) * 100) : 0;

  const download = () => {
    const blob = new Blob(['﻿' + toCsv(q, rows)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${q.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'questionnaire'}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Card tone="card2" flat sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
        <Box><Label>Response rate</Label><Box sx={{ fontFamily: font.display, fontSize: 36, lineHeight: 1.1 }}>{rate}%</Box><Box sx={{ fontSize: 12, color: color.muted }}>{rows.length} response{rows.length === 1 ? '' : 's'} · {expected.length} owners with a team</Box></Box>
        <Box sx={{ flex: 1, minWidth: 220 }}>
          <Label>Still waiting on</Label>
          <Box sx={{ fontSize: 13, color: waiting.length ? color.cream : color.green, lineHeight: 1.5 }}>{waiting.length ? waiting.map(u => teamName(u.rosterId, u.displayName ?? u.email)).join(', ') : 'Everyone has responded.'}</Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Pill size="sm" active={view === 'summary'} onClick={() => setView('summary')}>Summary</Pill>
          <Pill size="sm" active={view === 'teams'} onClick={() => setView('teams')}>By team</Pill>
          <Pill size="sm" disabled={rows.length === 0} onClick={download}>Download CSV</Pill>
        </Box>
      </Card>

      {rows.length === 0 ? <Box sx={{ color: color.muted }}>No responses yet.</Box> : view === 'summary' ? (
        q.questions.map((x, i) => (
          <Card key={x.id}>
            {x.section && <Box sx={{ fontFamily: font.display, fontSize: 20, color: color.gold, mb: 0.75 }}>{x.section}</Box>}
            <Box sx={{ fontWeight: 800, mb: 1 }}>{i + 1}. {x.prompt}</Box>
            <Summary q={x} rows={rows} />
          </Card>
        ))
      ) : (
        rows.map(r => (
          <Card key={r.email}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 1 }}>
              <Box sx={{ fontFamily: font.display, fontSize: 22 }}>{r.team}</Box>
              <Box sx={{ fontSize: 12, color: color.muted }}>{r.email}</Box>
            </Box>
            <Box sx={{ display: 'grid', gap: 1 }}>
              {q.questions.map(x => (
                <Box key={x.id}>
                  <Box sx={{ fontSize: 12, fontWeight: 800, color: color.muted }}>{x.prompt}</Box>
                  {x.type === 'photo' && r.response.answers[x.id] ? <PhotoThumb team={r.team} url={String(r.response.answers[x.id])} /> : <Box sx={{ whiteSpace: 'pre-wrap' }}>{answerText(x, r.response.answers[x.id]) || <span style={{ color: color.muted }}>No answer</span>}</Box>}
                </Box>
              ))}
            </Box>
          </Card>
        ))
      )}
    </Box>
  );
}
