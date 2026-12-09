// The league-wide player pricing snapshot ("market"). The Cloud Function builds it from public Sleeper data and saves
// it to Firestore; every page and the negotiation engine read the same snapshot, so asks and willingness always agree.
import { openingSalaries, type CapConfig, type Position, type Usage } from './engine';

export type MarketPlayer = {
  name: string;
  position: Position;
  age: number | null;
  yearsExp: number | null;
  injury: string | null;
  nflTeam: string | null;
  /** Yearly market price, from the opening-salary pricing. */
  salary: number;
  rank: number | null;
  overall: number | null;
  score: number | null;
  shortHistory: boolean;
  /** Points per season, most recent first. */
  points: Array<number | null>;
  usage: Array<Usage | null>;
};

/** A franchise's record across every CCFL season, for how a player feels about the manager. */
export type TeamHistory = { wins: number; losses: number; ties: number; seasons: number; titles: number; runnerUps: number; playoffs?: number;
  /** Points started as a share of the best possible lineup, over the recent seasons (0 to 1). */
  accuracy?: number };

export type MarketDoc = {
  season: number;
  leagueId: string;
  /** Epoch milliseconds. */
  updatedAt: number;
  seasons: string[];
  players: Record<string, MarketPlayer>;
  /** By roster id. */
  teams?: Record<string, TeamHistory>;
};

export type RosteredPlayer = { id: string; name: string; position: Position; age: number | null; yearsExp: number | null; injury: string | null; nflTeam: string | null };

export function buildMarketPlayers(
  rostered: RosteredPlayer[],
  points: Map<string, Array<number | null>>,
  usage: Map<string, Array<Usage | null>>,
  games: Map<string, Array<number | null>>,
  seasonCount: number,
  cfg: CapConfig,
): Record<string, MarketPlayer> {
  const empty = Array.from({ length: seasonCount }, () => null);
  const priced = openingSalaries(rostered.map(p => ({ playerId: p.id, position: p.position, seasonPoints: points.get(p.id) ?? empty, seasonGames: games.get(p.id) })), cfg);
  const byId = new Map(priced.map(p => [p.playerId, p]));
  const overall = new Map([...priced].filter(p => p.score !== null).sort((a, b) => b.score! - a.score!).map((p, i) => [p.playerId, i + 1]));
  const out: Record<string, MarketPlayer> = {};
  for (const p of rostered) {
    const r = byId.get(p.id)!;
    out[p.id] = {
      name: p.name, position: p.position, age: p.age, yearsExp: p.yearsExp, injury: p.injury, nflTeam: p.nflTeam,
      salary: r.salary, rank: r.rank, overall: overall.get(p.id) ?? null, score: r.score, shortHistory: r.shortHistory,
      points: points.get(p.id) ?? empty,
      usage: usage.get(p.id) ?? empty.map(() => null),
    };
  }
  return out;
}
