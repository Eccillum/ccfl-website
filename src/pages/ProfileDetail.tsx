import Box from '@mui/material/Box';
import { useParams } from 'react-router-dom';
import {
  BankCard, FeatureCard, Panel, ProfileHeader, Schedule, SeasonHistory, StatTile, TeamStrip, Trophies, Versus, type HistoryRow,
} from '../features/profile/ProfileSections';
import { fmt, grid, ordinal } from '../features/profile/format';
import { seasonBank, sumBanks } from '../features/profile/bank';
import { avg, best, played, rankOf } from '../features/profile/stats';
import { useLeagueGames } from '../features/profile/useLeagueGames';
import { singleWeeks } from '../features/profile/teamGames';
import { useAllSeasonTeams, useCurrentLeague, useLeagueTeams } from '../hooks/useSleeper';
import { record, sortedStandings, winPct, type Team } from '../lib/league';
import { playoffPicture } from '../lib/playoffs';
import { color, font } from '../theme/tokens';
import { ErrorState, Loading, Pill, SectionTitle } from '../ui';
import { useAuth } from '../auth/AuthContext';
import LinkDiscord from '../features/discord/LinkDiscord';
import NotFound from './NotFound';

const inner = { display: 'flex', flexDirection: 'column', gap: 1.5 } as const;

/** One franchise's profile. `/managers` shows the top team; `/managers/:teamId` a specific one. */
export default function ProfileDetail() {
  const { teamId } = useParams();
  const { leagueId, season, week } = useCurrentLeague();
  const query = useLeagueTeams(leagueId);
  const all = useAllSeasonTeams();
  const games = useLeagueGames();
  const { team: myTeam } = useAuth();

  if (query.isLoading) return <Loading />;
  if (query.error) return <ErrorState error={query.error} />;
  const teams = query.data?.teams ?? [];
  const ranked = sortedStandings(teams);
  const team = teamId ? teams.find(t => t.id === teamId) : ranked[0];
  if (!team) return <NotFound />;

  const teamsById = new Map(teams.map(t => [t.id, t]));
  const league = games.data;
  const mine = played(league?.byTeam.get(team.id) ?? []);
  // Regular season only for season/career stats; bracket games feed Playoff stats.
  const allOf = (id: string) => played(league?.byTeam.get(id) ?? []);
  const gamesOf = (id: string) => allOf(id).filter(g => !g.playoff);
  const curGamesOf = (id: string) => gamesOf(id).filter(g => g.season === season);
  const cur = curGamesOf(team.id);

  const everyone = teams.map(t => t.id);
  const metric = (f: (id: string) => number | undefined) => new Map(everyone.map(id => [id, f(id)]));
  const rank = ranked.findIndex(t => t.id === team.id) + 1;

  // Season
  const curAvg = metric(id => avg(curGamesOf(id), g => g.pts));
  const curAg = metric(id => avg(curGamesOf(id), g => g.oppPts));
  const curHigh = best(cur, g => g.pts);
  const curLow = best(cur, g => g.pts, false);
  const curHighRank = rankOf(team.id, metric(id => best(curGamesOf(id), g => g.pts)?.pts));
  const curLowRank = rankOf(team.id, metric(id => best(curGamesOf(id), g => g.pts, false)?.pts), false);

  // Career
  const car = gamesOf(team.id);
  const po = allOf(team.id).filter(g => g.playoff);
  const seasonsFor = all.seasons.flatMap(s => { const t = s.teams.find(x => x.id === team.id); return t ? [{ season: s.season, team: t, teams: s.teams }] : []; });
  const careerTotals = (t: Team[]) => ({ wins: t.reduce((a, x) => a + x.wins, 0), losses: t.reduce((a, x) => a + x.losses, 0), ties: t.reduce((a, x) => a + x.ties, 0) });
  const career = careerTotals(seasonsFor.map(s => s.team));
  const careerOf = (id: string) => careerTotals(all.seasons.flatMap(s => s.teams.filter(x => x.id === id)));
  const careerPct = metric(id => (winPct(careerOf(id)) || undefined));
  const careerWins = metric(id => careerOf(id).wins);
  const carAvg = metric(id => avg(gamesOf(id), g => g.pts));
  const carAg = metric(id => avg(gamesOf(id), g => g.oppPts));
  const carHigh = best(car, g => g.pts);
  const carLow = best(car, g => g.pts, false);
  const blowout = best(car, g => g.pts - g.oppPts);
  const combined = best(car, g => g.pts + g.oppPts);
  const topWeeks = car.filter(g => g.topScore).length;
  const vsName = (id?: string) => (id ? teamsById.get(id)?.short ?? id : '—');
  const ready = !!league;

  // Trophies, finishes and playoff appearances come from each season's winners bracket.
  const place = (y: string) => league?.finishes.get(y)?.get(team.id);
  const trophies: [number, number, number] = [1, 2, 3].map(n => seasonsFor.filter(x => place(x.season) === n).length) as [number, number, number];
  const history: HistoryRow[] = [...seasonsFor].reverse().map(x => {
    const made = po.some(g => g.season === x.season) || (x.season === season && (playoffPicture(x.teams).info.get(team.id)?.playoff ?? false));
    let p = place(x.season);
    // Finished seasons: anyone the bracket didn't place is ranked after the placed teams by regular-season standing.
    const placed = league?.finishes.get(x.season);
    if (!p && x.season !== season && placed && placed.size > 0) {
      const rest = sortedStandings(x.teams).filter(t => !placed.has(t.id));
      const at = rest.findIndex(t => t.id === team.id);
      if (at >= 0) p = Math.max(...placed.values()) + at + 1;
    }
    return { season: x.season, team: x.team, playoffs: made, undecided: !made && x.season === season && week < 14, finish: p ? ordinal(p) : x.season === season ? 'TBD' : made ? 'Playoffs' : null };
  });
  // Bank: placement prizes + weekly high-score money - entry fees, per season.
  const bankOf = (id: string, seasonsIn: string[]) =>
    sumBanks(seasonsIn.map(y => seasonBank(y, allOf(id), league?.finishes.get(y)?.get(id), y === season ? week : undefined)));
  const seasonsOf = (id: string) => all.seasons.filter(x => x.teams.some(t => t.id === id)).map(x => x.season);
  const nets = (list: (id: string) => string[]) => metric(id => bankOf(id, list(id)).net);
  const curBank = bankOf(team.id, [season]);
  const careerBank = bankOf(team.id, seasonsOf(team.id));
  const poWins = po.filter(g => g.pts > g.oppPts).length;
  const poAvg = po.length ? po.reduce((a, g) => a + g.pts, 0) / po.length : undefined;
  const poHigh = best(singleWeeks(po), g => g.pts);
  const poLow = best(singleWeeks(po), g => g.pts, false);

  return (
    <>
      <TeamStrip teams={ranked} activeId={team.id} />

      <Panel>
        <ProfileHeader team={team} />
        {myTeam?.rosterId === team.rosterId && <LinkDiscord />}

        <SectionTitle bg={color.card2} sx={{ mt: '10px' }}>{season} season</SectionTitle>
        <Box sx={grid(4)}>
          <StatTile label="Standings" value={ordinal(rank)} />
          <StatTile label="Record" value={record(team).replace('-', '–')} />
          <StatTile label="Avg score" value={ready && curAvg.get(team.id) !== undefined ? fmt(curAvg.get(team.id)!) : null} rank={rankOf(team.id, curAvg)} />
          <StatTile label="Avg pts ag" value={ready && curAg.get(team.id) !== undefined ? fmt(curAg.get(team.id)!) : null} rank={rankOf(team.id, curAg, false)} />
        </Box>

        <Box id="schedule" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0,1.15fr) minmax(0,1fr)' }, gap: 1.5, mt: 1.5, alignItems: 'start', scrollMarginTop: 80 }}>
          {games.isLoading ? <Loading /> : <Schedule team={team} teamsById={teamsById} games={mine} leagueId={leagueId} week={week} season={season} />}
          <Box sx={inner}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
              <FeatureCard title="High score" sub={curHigh ? `WK ${curHigh.week} · VS ${vsName(curHigh.opp)}` : 'WK — · VS —'} value={curHigh ? fmt(curHigh.pts) : null} rank={curHighRank} />
              <FeatureCard title="Low score" sub={curLow ? `WK ${curLow.week} · VS ${vsName(curLow.opp)}` : 'WK — · VS —'} value={curLow ? fmt(curLow.pts) : null} rank={curLowRank} />
            </Box>
            <BankCard bars title="Bank" sub="Cash in hand" bank={ready ? curBank : undefined} rank={ready ? rankOf(team.id, nets(() => [season])) : undefined} />
          </Box>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5, mt: 1.5 }}>
          <Box sx={{ background: color.card, borderRadius: '24px', p: 2.25 }}>
            <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', color: color.muted }}>POINTS FOR</Box>
            <Box sx={{ fontFamily: font.display, fontSize: 36, color: color.green }}>{fmt(team.pointsFor)}</Box>
          </Box>
          <Box sx={{ background: color.card, borderRadius: '24px', p: 2.25 }}>
            <Box sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', color: color.muted }}>POINTS AGAINST</Box>
            <Box sx={{ fontFamily: font.display, fontSize: 36, color: color.redText }}>{fmt(team.pointsAgainst)}</Box>
          </Box>
        </Box>
      </Panel>

      <Panel sx={{ mt: 2.5 }}>
        <SectionTitle bg={color.card2}>Career stats</SectionTitle>
        <Box sx={grid(4)}>
          <StatTile label="Record" value={`${career.wins}–${career.losses}${career.ties ? `–${career.ties}` : ''}`} rank={rankOf(team.id, careerWins)} />
          <StatTile label="Winning %" value={winPct(career).toFixed(3).replace(/^0/, '')} rank={rankOf(team.id, careerPct)} />
          <StatTile label="High scores" value={ready ? topWeeks : null} />
          <StatTile label="Weeks #1" value={ready ? league.weeksNo1.get(team.id) ?? 0 : null} />
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5, mt: 1.5, alignItems: 'start' }}>
          <Box sx={inner}>
            <FeatureCard title="Biggest blowout" sub={blowout ? `${blowout.season} VS ${vsName(blowout.opp)}` : 'YEAR VS —'} value={blowout ? `+${fmt(blowout.pts - blowout.oppPts)}` : null} rank={rankOf(team.id, metric(id => { const b = best(gamesOf(id), g => g.pts - g.oppPts); return b ? b.pts - b.oppPts : undefined; }))} />
            <FeatureCard title="Highest combined score" sub={combined ? `${combined.season} VS ${vsName(combined.opp)}` : 'YEAR VS —'} value={combined ? fmt(combined.pts + combined.oppPts) : null} rank={rankOf(team.id, metric(id => { const b = best(gamesOf(id), g => g.pts + g.oppPts); return b ? b.pts + b.oppPts : undefined; }))} />
          </Box>
          <BankCard bars rows title="Career bank" sub="Profit since 2023" bank={ready ? careerBank : undefined} rank={ready ? rankOf(team.id, nets(seasonsOf)) : undefined} />
        </Box>
        <Box sx={{ ...grid(4), mt: 1.5 }}>
          <FeatureCard title="Avg score" value={ready && carAvg.get(team.id) !== undefined ? fmt(carAvg.get(team.id)!) : null} rank={rankOf(team.id, carAvg)} />
          <FeatureCard title="Avg pts ag" value={ready && carAg.get(team.id) !== undefined ? fmt(carAg.get(team.id)!) : null} rank={rankOf(team.id, carAg, false)} />
          <FeatureCard title="High score" sub={carHigh ? `${carHigh.season} VS ${vsName(carHigh.opp)}` : 'YEAR VS —'} value={carHigh ? fmt(carHigh.pts) : null} rank={rankOf(team.id, metric(id => best(gamesOf(id), g => g.pts)?.pts))} />
          <FeatureCard title="Low score" sub={carLow ? `${carLow.season} VS ${vsName(carLow.opp)}` : 'YEAR VS —'} value={carLow ? fmt(carLow.pts) : null} rank={rankOf(team.id, metric(id => best(gamesOf(id), g => g.pts, false)?.pts), false)} />
        </Box>

        <SectionTitle bg={color.card2}>Playoff stats</SectionTitle>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '200px minmax(0,1fr)' }, gap: 1.5 }}>
          <Trophies counts={trophies} />
          <Box sx={inner}>
            <Box sx={grid(3)}>
              <StatTile label="Appearances" value={ready ? history.filter(h => h.playoffs).length || null : null} />
              <StatTile label="Record" value={po.length ? `${poWins}–${po.length - poWins}` : null} />
              <StatTile label="Average score" value={poAvg !== undefined ? fmt(poAvg) : null} />
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
              <FeatureCard title="High score" sub={poHigh ? `${poHigh.season} VS ${vsName(poHigh.opp)}` : 'YEAR VS —'} value={poHigh ? fmt(poHigh.pts) : null} rank={rankOf(team.id, metric(id => best(singleWeeks(allOf(id).filter(g => g.playoff)), g => g.pts)?.pts))} sx={{ minHeight: 170 }} />
              <FeatureCard title="Low score" sub={poLow ? `${poLow.season} VS ${vsName(poLow.opp)}` : 'YEAR VS —'} value={poLow ? fmt(poLow.pts) : null} rank={rankOf(team.id, metric(id => best(singleWeeks(allOf(id).filter(g => g.playoff)), g => g.pts, false)?.pts), false)} sx={{ minHeight: 170 }} />
            </Box>
          </Box>
        </Box>

        <Box id="season-history" sx={{ scrollMarginTop: 80 }} />
        <SectionTitle bg={color.card2}>Season history</SectionTitle>
        <SeasonHistory rows={history} />
      </Panel>

      <Box id="versus" sx={{ scrollMarginTop: '80px' }} />
      <Panel sx={{ mt: 2.5 }}>
        <SectionTitle bg={color.card2}>Versus</SectionTitle>
        {games.isLoading ? <Loading label="Loading every meeting" /> : <Versus key={team.id} team={team} others={ranked.filter(t => t.id !== team.id)} games={mine} />}
      </Panel>

      <SectionTitle>Jump to profile</SectionTitle>
      <Box sx={{ display: { xs: 'grid', sm: 'flex' }, gridTemplateColumns: '1fr 1fr', flexWrap: 'wrap', gap: 1.25, justifyContent: 'center' }}>
        {ranked.map(t => <Pill key={t.id} size="sm" to={`/managers/${t.id}`} active={t.id === team.id}>{t.short}</Pill>)}
      </Box>
    </>
  );
}
