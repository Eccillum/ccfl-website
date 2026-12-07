import { useMemo } from 'react';
import { useAllSeasonTeams } from '../../hooks/useSleeper';
import { record, sortedStandings, type Team } from '../../lib/league';
import { useLeagueGames } from '../profile/useLeagueGames';
import { singleWeeks, type Game } from '../profile/teamGames';

export type Moment = { team: Team; opp: Team; week: number; pts: number; oppPts: number; margin: number };
export type PlayoffGame = { week: number; winner: Team; loser: Team; pts: number; oppPts: number; final: boolean; thirdPlace: boolean };
export type Luck = { team: Team; wins: number; expected: number; diff: number };

export type SeasonRecap = {
  season: string;
  teams: Team[];
  standings: Team[];
  champion?: Team;
  second?: Team;
  third?: Team;
  /** Title-game score from the champion's side. */
  final?: string;
  topScore?: Moment;
  blowout?: Moment;
  closest?: Moment;
  pointsLeader?: Team;
  allPlayLeader?: { team: Team; w: number; l: number };
  luckiest?: Luck;
  unluckiest?: Luck;
  playoffs: PlayoffGame[];
  gamesPlayed: number;
};

/** One season's story, built from the Sleeper results the rest of the site already loads. */
export function useSeasonRecap(season: string): { data?: SeasonRecap; isLoading: boolean } {
  const all = useAllSeasonTeams();
  const league = useLeagueGames();
  const isLoading = all.isLoading || league.isLoading;
  const data = useMemo<SeasonRecap | undefined>(() => {
    const lg = league.data;
    const teams = all.seasons.find(s => s.season === season)?.teams ?? [];
    if (!lg || !teams.length) return undefined;
    const byId = new Map(teams.map(t => [t.id, t]));
    const place = lg.finishes.get(season);
    const at = (n: number) => teams.find(t => place?.get(t.id) === n);
    const champion = at(1);

    // every game of the season once (the two-week final counts as one game on the combined score)
    const mine = (g: Game) => g.season === season;
    const weekGames = teams.flatMap(t => singleWeeks((lg.byTeam.get(t.id) ?? []).filter(mine)).map(g => ({ team: t, g })));
    const moment = (x: { team: Team; g: Game }): Moment | undefined => {
      const opp = byId.get(x.g.opp);
      return opp ? { team: x.team, opp, week: x.g.week, pts: x.g.pts, oppPts: x.g.oppPts, margin: x.g.pts - x.g.oppPts } : undefined;
    };
    const wins = weekGames.filter(x => x.g.pts > x.g.oppPts);
    const best = <T,>(list: T[], score: (x: T) => number, dir: 1 | -1 = 1) => list.reduce<T | undefined>((a, x) => (a === undefined || dir * (score(x) - score(a)) > 0 ? x : a), undefined);
    const topScore = best(weekGames.filter(x => x.g.pts > 0), x => x.g.pts);
    const blowout = best(wins, x => x.g.pts - x.g.oppPts);
    const closest = best(wins.filter(x => x.g.pts > 0), x => x.g.pts - x.g.oppPts, -1);

    // playoff games, each once, from the winner's side
    const seen = new Set<string>();
    const playoffs: PlayoffGame[] = [];
    const finalWeek = Math.max(0, ...teams.flatMap(t => (lg.byTeam.get(t.id) ?? []).filter(g => mine(g) && g.playoff && g.twoWeek).map(g => g.week)));
    for (const t of teams) {
      for (const g of (lg.byTeam.get(t.id) ?? []).filter(x => mine(x) && x.playoff && x.pts > x.oppPts)) {
        const opp = byId.get(g.opp);
        const key = `${g.week}:${[t.id, g.opp].sort().join('|')}`;
        if (!opp || seen.has(key)) continue;
        seen.add(key);
        const isFinal = !!g.twoWeek && g.week === finalWeek && t.id === champion?.id;
        playoffs.push({ week: g.week, winner: t, loser: opp, pts: g.pts, oppPts: g.oppPts, final: isFinal, thirdPlace: !!g.twoWeek && !isFinal });
      }
    }
    playoffs.sort((a, b) => a.week - b.week || b.pts - a.pts);
    const title = playoffs.find(p => p.final && p.winner.id === champion?.id);

    const ap = lg.allPlay.get(season);
    const n = teams.length;
    const apRows = teams.filter(t => ap?.has(t.id)).map(t => ({ team: t, w: ap!.get(t.id)!.w, l: ap!.get(t.id)!.l }));
    const luck: Luck[] = apRows.map(r => {
      const games = r.w + r.l;
      const expected = games ? (r.w / games) * (r.team.wins + r.team.losses + r.team.ties) : 0;
      return { team: r.team, wins: r.team.wins, expected, diff: r.team.wins - expected };
    });

    return {
      season,
      teams,
      standings: sortedStandings(teams),
      champion,
      second: at(2),
      third: at(3),
      final: title ? `${title.pts.toFixed(2)} – ${title.oppPts.toFixed(2)}` : undefined,
      topScore: topScore && moment(topScore),
      blowout: blowout && moment(blowout),
      closest: closest && moment(closest),
      pointsLeader: [...teams].sort((a, b) => b.pointsFor - a.pointsFor)[0],
      allPlayLeader: best(apRows, r => r.w),
      luckiest: best(luck, l => l.diff),
      unluckiest: best(luck, l => l.diff, -1),
      playoffs,
      gamesPlayed: Math.max(0, ...teams.map(t => t.wins + t.losses + t.ties)) || n * 0,
    };
  }, [all.seasons, league.data, season]);
  return { data, isLoading };
}

export { record };
