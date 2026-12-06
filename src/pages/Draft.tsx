import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import { useSearchParams } from 'react-router-dom';
import { SEASONS } from '../data/leagues';
import DraftFolders from '../features/draft/DraftFolders';
import DraftHome from '../features/draft/DraftHome';
import DraftList from '../features/draft/DraftList';
import DraftYear from '../features/draft/DraftYear';
import { useAllDrafts } from '../features/draft/useAllDrafts';
import { useAllSeasonTeams } from '../hooks/useSleeper';
import { color, font } from '../theme/tokens';
import { Card, DisplayTitle, ErrorState, Loading, Pill, TeamAvatar } from '../ui';

/** The Draft: Draft Home plus one folder per season. A team's own picks open from Draft Home. */
export default function Draft() {
  const [view, setView] = useState('home');
  const [params] = useSearchParams();
  // /draft?team=<id> opens that team's picks straight away (the profile's Draft button).
  const [teamId, setTeamId] = useState<string | null>(() => params.get('team'));
  const all = useAllSeasonTeams();
  const drafts = useAllDrafts();

  const data = useMemo(() => SEASONS.map((season, i) => ({ season, teams: all.seasons[i]?.teams ?? [], drafts: drafts.seasons[i]?.drafts ?? [] })), [all.seasons, drafts.seasons]);
  const folder = teamId ? '' : view;
  const open = (v: string) => { setTeamId(null); setView(v); };
  const team = teamId ? data.flatMap(s => s.teams).find(t => t.id === teamId) : undefined;
  const current = data.find(s => s.season === view);

  return (
    <>
      <DisplayTitle>THE WAR ROOM</DisplayTitle>
      <Box sx={{ mt: 2, mb: 2, borderTop: `3px dashed ${color.line}`, borderBottom: `3px dashed ${color.line}`, py: 0.5 }}>
        <DraftFolders value={folder} seasons={SEASONS} onChange={open} />
      </Box>

      {all.error || drafts.error ? <ErrorState error={all.error ?? drafts.error} /> : all.isLoading || drafts.isLoading ? <Loading label="Loading drafts" /> : team ? (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2, flexWrap: 'wrap' }}>
            <TeamAvatar team={team} size={52} radius="50%" />
            <Box component="h2" sx={{ m: 0, fontFamily: font.display, fontWeight: 400, fontSize: 32, textTransform: 'uppercase' }}>{team.short} · every pick</Box>
            <Pill size="sm" onClick={() => open('home')}>Back to Draft Home</Pill>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {[...data].reverse().map(s => {
              const mine = s.teams.find(t => t.id === team.id);
              const picks = s.drafts.flatMap(d => d.picks).filter(p => mine && p.roster_id === mine.rosterId);
              if (picks.length === 0) return null;
              return (
                <Card key={s.season}>
                  <Box sx={{ fontFamily: font.display, fontSize: 24, mb: 1 }}>{s.season}</Box>
                  <DraftList picks={picks} teams={s.teams} position="All" />
                </Card>
              );
            })}
          </Box>
        </>
      ) : view === 'home' ? (
        <DraftHome data={data} onTeam={setTeamId} />
      ) : current ? (
        <DraftYear season={current.season} drafts={current.drafts} teams={current.teams} />
      ) : null}
    </>
  );
}
