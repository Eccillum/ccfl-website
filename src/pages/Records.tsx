import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { buildRecords, GROUPS, type Group } from '../features/records/derive';
import { useLeagueGames } from '../features/profile/useLeagueGames';
import ScheduleLuckSection from '../features/records/ScheduleLuckSection';
import { useAllSeasonTeams, useCurrentLeague } from '../hooks/useSleeper';
import type { Team } from '../lib/league';
import { color, font, outline } from '../theme/tokens';
import { Card, DataHead, DataRow, DisplayTitle, EmptyState, ErrorState, Loading, SectionTitle, TeamAvatar, TeamName } from '../ui';

const COLS = '28px minmax(0,1.7fr) 58px 34px 34px 66px 34px 34px 34px 34px 34px';
// On a phone the table keeps record and titles and drops the playoff columns so it fits without scrolling.
const COLS_NARROW = '18px minmax(0,1fr) 36px 46px 14px';
const dot = (n: number) => (n ? String(n) : '—');

function Bars() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" style={{ flex: 'none' }}>
      <g fill="none" stroke={color.muted} strokeWidth="3" strokeLinejoin="round">
        <rect x="4" y="22" width="10" height="22" rx="3" /><rect x="19" y="6" width="10" height="38" rx="3" /><rect x="34" y="16" width="10" height="28" rx="3" />
      </g>
    </svg>
  );
}

export default function Records() {
  const league = useLeagueGames();
  const all = useAllSeasonTeams();
  const { season: curSeason, week: curWeek, seasonType, isLoading: stateLoading } = useCurrentLeague();
  const narrow = useMediaQuery('(max-width:599.95px)');
  const [focus, setFocus] = useState<string>();
  const [group, setGroup] = useState<Group>('Single game');
  const [title, setTitle] = useState<string>();

  const teams = useMemo(() => {
    const m = new Map<string, Team>();
    for (const s of all.seasons) for (const t of s.teams) if (t.franchise) m.set(t.id, t);
    return m;
  }, [all.seasons]);
  const book = useMemo(() => {
    if (!league.data || stateLoading) return undefined;
    const labels = new Map<string, string>();
    for (const s of all.seasons) for (const t of s.teams) labels.set(t.id, t.short);
    // Win-loss in the all-time table is Sleeper's official season record (what the standings and Profile career stats use).
    const official = new Map<string, { w: number; l: number }>();
    for (const s of all.seasons) for (const t of s.teams) { const o = official.get(t.id) ?? { w: 0, l: 0 }; official.set(t.id, { w: o.w + t.wins, l: o.l + t.losses }); }
    return buildRecords(league.data, teams, labels, official, seasonType === 'regular' || seasonType === 'post' ? { season: curSeason, week: curWeek } : undefined);
  }, [league.data, teams, all.seasons, curSeason, curWeek, seasonType, stateLoading]);

  const lists = book?.lists.filter(l => l.group === group) ?? [];
  const active = lists.find(l => l.title === title) ?? lists[0];
  const openGroup = (g: Group) => { setGroup(g); setTitle(undefined); };
  const toggle = (id: string) => setFocus(f => (f === id ? undefined : id));

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: { xs: 1, md: 3 } }}>
        <Box sx={{ display: { xs: 'none', md: 'block' } }}><Bars /></Box>
        <DisplayTitle accent="red">THE RECORD BOOKS</DisplayTitle>
        <Box sx={{ display: { xs: 'none', md: 'block' } }}><Bars /></Box>
      </Box>

      {all.error ? <ErrorState error={all.error} /> : league.isLoading || !book ? <Loading label="Loading records" /> : (
        <>
          <SectionTitle>All-time standings</SectionTitle>
          <Card>
            {/* Eleven columns need about 660px, so wider screens scroll if they must; phones get the short version. */}
            <Box sx={{ overflowX: 'auto', pb: 0.5 }}>
              <Box sx={{ minWidth: narrow ? 0 : 660 }}>
            <DataHead cols={narrow ? COLS_NARROW : COLS} labels={narrow ? ['#', 'Team', 'Win', 'W-L', '1st'] : ['#', 'Team', 'Win %', 'W', 'L', 'Playoffs', 'PW', 'PL',  '1st', '2nd', '3rd']} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {book.standings.map((r, i) => (
                <DataRow
                  key={r.team.id}
                  cols={narrow ? COLS_NARROW : COLS}
                  onClick={() => toggle(r.team.id)}
                  sx={{ cursor: 'pointer', opacity: focus && focus !== r.team.id ? 0.4 : 1, outline: focus === r.team.id ? `2px solid ${color.gold}` : undefined, '&:hover': { opacity: 1 } }}
                >
                  <Box sx={{ fontFamily: font.display, color: color.gold, fontSize: 16 }}>{i + 1}</Box>
                  <TeamName team={r.team} size={28} short />
                  <Box sx={{ fontWeight: 800 }}>{r.pct.toFixed(3).replace(/^0/, '')}</Box>
                  {narrow ? <Box component="span" sx={{ whiteSpace: 'nowrap', fontSize: 13 }}>{r.w}-{r.l}</Box> : <><span>{r.w}</span><span>{r.l}</span></>}
                  {!narrow && <><span>{dot(r.playoffs)}</span><span>{dot(r.pw)}</span><span>{dot(r.pl)}</span></>}
                  <Box sx={{ color: r.first ? color.gold : undefined, fontWeight: r.first ? 800 : undefined }}>{dot(r.first)}</Box>
                  {!narrow && <><span>{dot(r.second)}</span><span>{dot(r.third)}</span></>}
                </DataRow>
              ))}
            </Box>
              </Box>
            </Box>
          </Card>

          <Box sx={{ mt: 3, background: color.card2, borderRadius: '24px', p: { xs: 2, md: 2.75 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '200px minmax(0,1fr)' }, gap: 2.5, alignItems: 'center' }}>
            <Box>
              <Box sx={{ fontFamily: font.display, fontSize: 28, lineHeight: 1.05 }}>PLAYER<br />SPOTLIGHT</Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(3, minmax(0,1fr))', md: 'repeat(6, minmax(0,1fr))' }, gap: 1.5 }}>
              {book.standings.map(r => (
                <Box key={r.team.id} component="button" type="button" onClick={() => toggle(r.team.id)} aria-pressed={focus === r.team.id} sx={{ background: 'none', border: 0, p: 0, cursor: 'pointer', color: 'inherit', font: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, opacity: focus && focus !== r.team.id ? 0.4 : 1 }}>
                  <Box sx={{ p: '3px', borderRadius: '50%', outline: focus === r.team.id ? `3px solid ${color.gold}` : 'none' }}><TeamAvatar team={r.team} size={64} radius={16} /></Box>
                  <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', maxWidth: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.team.short}</Box>
                </Box>
              ))}
            </Box>
          </Box>

          {league.seasons && (
            <>
              <SectionTitle>Schedule luck</SectionTitle>
              <ScheduleLuckSection seasons={league.seasons} teams={teams} spot={focus} onSpot={toggle} live={seasonType === 'regular' ? { season: curSeason, week: curWeek } : undefined} />
            </>
          )}

          <SectionTitle>Records</SectionTitle>
          {lists.length === 0 && !active && book.lists.length === 0 ? <EmptyState>No games have been played yet.</EmptyState> : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '210px minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
              <Box component="nav" aria-label="Record categories" sx={{ background: color.card2, borderRadius: '24px', p: 1.25, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                {GROUPS.filter(g => book.lists.some(l => l.group === g)).map(g => (
                  <Box key={g}>
                    <Box component="button" type="button" onClick={() => openGroup(g)} aria-expanded={g === group} sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: color.ground, border: 0, borderRadius: '12px', px: 1.75, py: 1.25, color: color.cream, cursor: 'pointer', fontFamily: font.display, fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'left' }}>
                      {g}<span aria-hidden>{g === group ? '⌄' : '›'}</span>
                    </Box>
                    {g === group && (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '3px', mt: 0.75 }}>
                        {lists.map(l => (
                          <Box key={l.title} component="button" type="button" onClick={() => setTitle(l.title)} aria-current={l === active ? 'true' : undefined} sx={{ textAlign: 'left', background: l === active ? color.green : 'none', border: 0, color: l === active ? color.ground : color.muted, fontWeight: 800, fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', px: 1.5, py: 1, borderRadius: '12px', cursor: 'pointer' }}>
                            {l.title}
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Box>
                ))}
              </Box>
              {active && (
                <Card>
                  <Box sx={{ fontFamily: font.display, fontSize: 24, textTransform: 'uppercase' }}>{active.title}</Box>
                  <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', color: color.muted, textTransform: 'uppercase', mb: 1.75 }}>{active.group}</Box>
                  <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {active.rows.map((r, i) => {
                      const t = teams.get(r.teamId);
                      const mine = focus === r.teamId;
                      const hot = focus ? mine : i === 0;
                      return (
                        <Box component="li" key={`${r.teamId}-${i}`} sx={{ opacity: focus && !mine ? 0.45 : 1 }}>
                          <DataRow cols="26px 40px minmax(0,1fr) auto" sx={{ border: hot ? outline : '3px solid transparent', borderRadius: '12px', py: 1.25 }}>
                            <Box sx={{ fontFamily: font.display, color: color.muted, fontSize: 16 }}>{i + 1}</Box>
                            {t ? <TeamAvatar team={t} size={36} /> : <span />}
                            <Box sx={{ minWidth: 0 }}>
                              <Box sx={{ fontFamily: font.display, textTransform: 'uppercase', fontSize: { xs: 14, sm: 16 }, whiteSpace: { xs: 'normal', sm: 'nowrap' }, overflowWrap: 'anywhere', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t?.short ?? r.teamId}</Box>
                              <Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.06em', textTransform: 'uppercase', whiteSpace: { xs: 'normal', sm: 'nowrap' }, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.detail}</Box>
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                              <Box sx={{ fontFamily: font.display, fontSize: 22, lineHeight: 1.1 }}>{r.value}</Box>
                              <Box sx={{ fontSize: 11, fontWeight: 800, color: color.muted, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{r.when}</Box>
                            </Box>
                          </DataRow>
                        </Box>
                      );
                    })}
                  </Box>
                </Card>
              )}
            </Box>
          )}
        </>
      )}
    </>
  );
}

