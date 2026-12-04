import type { Team } from '../../lib/league';
import { powerHistory } from '../../lib/powerHistory';
import type { SleeperBracketMatch, SleeperMatchup } from '../../lib/sleeper/types';

export type Game = {
  season: string;
  week: number;
  pts: number;
  oppPts: number;
  /** Opponent franchise id (Team.id). */
  opp: string;
  /** Scored the most points of any team that week. */
  topScore: boolean;
  /** Winners-bracket game (week >= playoff_week_start); false for regular season. */
  playoff: boolean;
};

export type SeasonInput = {
  season: string;
  teams: Team[];
  weeks: Array<SleeperMatchup[] | undefined>;
  playoffStart: number;
  winners: SleeperBracketMatch[];
};

export type LeagueGames = {
  byTeam: Map<string, Game[]>;
  /** Weeks each team sat at #1 in the power rankings, all seasons. */
  weeksNo1: Map<string, number>;
  /** season -> teamId -> final placement (1, 2 or 3) from the winners bracket. */
  finishes: Map<string, Map<string, number>>;
  /** season -> teamId -> regular-season all-play record (vs every other team, every week). */
  allPlay: Map<string, Map<string, { w: number; l: number }>>;
};

/** Every played game for every team, derived from Sleeper weekly matchups. */
export function buildLeagueGames(seasons: SeasonInput[]): LeagueGames {
  const byTeam = new Map<string, Game[]>();
  const weeksNo1 = new Map<string, number>();
  const finishes = new Map<string, Map<string, number>>();
  const allPlay = new Map<string, Map<string, { w: number; l: number }>>();
  for (const { season, teams, weeks, playoffStart, winners } of seasons) {
    const idOf = new Map(teams.map(t => [t.rosterId, t.id]));
    const place = new Map<string, number>();
    for (const m of winners) {
      if (m.w == null || m.l == null) continue;
      const w = idOf.get(m.w);
      const l = idOf.get(m.l);
      if (m.p === 1) { if (w) place.set(w, 1); if (l) place.set(l, 2); }
      if (m.p === 3 && w) place.set(w, 3);
    }
    finishes.set(season, place);
    const ap = new Map<string, { w: number; l: number }>();
    allPlay.set(season, ap);
    const bracketPairs = new Set(
      winners.flatMap(m => (typeof m.t1 === 'number' && typeof m.t2 === 'number' ? [`${playoffStart + m.r - 1}:${Math.min(m.t1, m.t2)}:${Math.max(m.t1, m.t2)}`] : [])),
    );
    weeks.forEach((matchups, i) => {
      if (!matchups?.some(m => m.points > 0)) return;
      const top = Math.max(...matchups.map(m => m.points));
      if (i + 1 < playoffStart && matchups.every(m => m.points > 0)) {
        for (const a of matchups) {
          const id = idOf.get(a.roster_id);
          if (!id) continue;
          const rec = ap.get(id) ?? { w: 0, l: 0 };
          rec.w += matchups.filter(b => b.points < a.points).length;
          rec.l += matchups.filter(b => b.points > a.points).length;
          ap.set(id, rec);
        }
      }
      const pairs = new Map<number, SleeperMatchup[]>();
      for (const m of matchups) if (m.matchup_id != null) pairs.set(m.matchup_id, [...(pairs.get(m.matchup_id) ?? []), m]);
      for (const pair of pairs.values()) {
        if (pair.length !== 2) continue;
        const week = i + 1;
        const isPlayoffWeek = week >= playoffStart;
        const key = `${week}:${Math.min(pair[0].roster_id, pair[1].roster_id)}:${Math.max(pair[0].roster_id, pair[1].roster_id)}`;
        if (isPlayoffWeek && !bracketPairs.has(key)) continue; // consolation / toilet bowl
        for (const [me, other] of [[pair[0], pair[1]], [pair[1], pair[0]]] as const) {
          const id = idOf.get(me.roster_id);
          const opp = idOf.get(other.roster_id);
          if (!id || !opp) continue;
          byTeam.set(id, [...(byTeam.get(id) ?? []), { season, week, pts: me.points, oppPts: other.points, opp, topScore: me.points === top, playoff: isPlayoffWeek }]);
        }
      }
    });
    for (const h of powerHistory(teams, weeks.slice(0, playoffStart - 1))) {
      for (const [rosterId, rank] of h.ranks) {
        const id = idOf.get(rosterId);
        if (id && rank === 1) weeksNo1.set(id, (weeksNo1.get(id) ?? 0) + 1);
      }
    }
  }
  return { byTeam, weeksNo1, finishes, allPlay };
}
