// One place that turns a player's numbers into willingness factors, plain-language reasons and an expected contract.
// The negotiation page and the player overview modal both use it, so they can never disagree.
import type { TeamHistory } from '../../lib/cap/market';
import {
  ageInjuryFactor,
  usageLabel,
  willingnessScore,
  type CapConfig,
  type WillingnessFactors,
} from '../../lib/cap/engine';

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** How the manager compares with the league, and who else he competes with for touches. */
export type TeamContext = {
  pointsRank: number; leagueSize: number;
  divisionRank: number; divisionSize: number; division: string;
  /** Roster moves this season, and the league average. */
  moves: number; avgMoves: number;
};

export type AssessmentInput = {
  position: string;
  age: number | null;
  injury: string | null;
  positionRank: number | null;
  overallRank: number | null;
  /** Yearly market price from the league-wide pricing. */
  ask: number;
  /** Starts divided by games played and started or benched, 0 to 1. */
  usage: number | null;
  team: { name: string; wins: number; losses: number; ties: number };
  capRoom: number;
  /** The franchise's record across every season, when known. */
  history?: TeamHistory | null;
  context?: TeamContext;
  /** Other healthy players at his position on the same roster (not on IR or taxi). */
  positionMates?: number;
};

export type Assessment = {
  factors: WillingnessFactors;
  willingness: number;
  mood: 'Eager' | 'Warm' | 'Cold';
  likes: string[];
  dislikes: string[];
};

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** How he sees the franchise: this season's record, its all-time record, and its championships. */
function situation(winPct: number, games: number, h?: TeamHistory | null): number {
  const now = games ? clamp01(winPct) : 0.5;
  if (!h || h.seasons === 0) return now;
  const g = h.wins + h.losses + h.ties;
  const allTime = g ? clamp01(h.wins / g) : 0.5;
  return clamp01(now * 0.5 + allTime * 0.3 + Math.min(1, h.titles / 3) * 0.2);
}

/** How he is used: how often he starts, blended with how well his manager sets lineups (under 80% of the best lineup scores 0, 90% and up scores 1). */
function role(usage: number | null, accuracy?: number): number {
  const u = usage ?? 0.5;
  return accuracy === undefined ? u : clamp01(u * 0.7 + clamp01((accuracy - 0.8) / 0.1) * 0.3);
}

export function assessPlayer(i: AssessmentInput, cfg: CapConfig): Assessment {
  const depth = cfg.opening.depth[i.position as keyof typeof cfg.opening.depth] ?? 24;
  const games = i.team.wins + i.team.losses + i.team.ties;
  const winPct = games ? i.team.wins / games : 0.5;
  const factors: WillingnessFactors = {
    production: i.positionRank ? clamp01(1 - (i.positionRank - 1) / depth) : 0.2,
    situation: situation(winPct, games, i.history),
    role: role(i.usage, i.history?.accuracy),
    ageInjury: ageInjuryFactor(i.age, i.injury),
    capLoyalty: 0.5 * clamp01(Math.max(0, i.capRoom) / (cfg.cap * 0.15)) + 0.25,
  };
  const willingness = willingnessScore(factors, cfg);

  const likes: string[] = [];
  const dislikes: string[] = [];
  const record = `${i.team.wins}-${i.team.losses}${i.team.ties ? `-${i.team.ties}` : ''}`;

  // Reasons are about the manager and the franchise, never about fantasy production he cannot influence.
  const h = i.history;
  const c = i.context;
  const add = (good: boolean, text: string) => (good ? likes : dislikes).push(text);
  if (games) add(winPct >= 0.5, `${winPct >= 0.5 ? 'A winning' : 'A losing'} season so far for ${i.team.name} (${record})`);
  if (c) {
    const third = Math.ceil(c.leagueSize / 3);
    if (c.pointsRank <= third) likes.push(`Your offense scores: #${c.pointsRank} of ${c.leagueSize} in points`);
    else if (c.pointsRank > c.leagueSize - third) dislikes.push(`Your offense struggles to score: #${c.pointsRank} of ${c.leagueSize} in points`);
    if (c.divisionRank === 1) likes.push(`You lead the ${c.division}`);
    else if (c.divisionRank === c.divisionSize) dislikes.push(`You are last in the ${c.division}`);
    if (c.avgMoves > 0 && c.moves >= c.avgMoves * 1.4) dislikes.push(`Your roster churns: ${c.moves} moves this season against a league average of ${Math.round(c.avgMoves)}. He worries about his spot`);
    else if (c.avgMoves > 0 && c.moves <= c.avgMoves * 0.7) likes.push('Your roster is stable, so he feels secure');
  }
  if (h && h.seasons >= 2) {
    const g = h.wins + h.losses + h.ties;
    const all = g ? h.wins / g : 0;
    const allRecord = `${h.wins}-${h.losses}${h.ties ? `-${h.ties}` : ''}`;
    add(all >= 0.5, `${all >= 0.5 ? 'A winning franchise over time' : 'A franchise that has lost more than it has won'} (${allRecord}, ${pct(all)} all-time)`);
    if (h.playoffs !== undefined) add(h.playoffs / h.seasons >= 0.5, `${h.playoffs / h.seasons >= 0.5 ? 'Makes the playoffs' : 'Rarely makes the playoffs'}: ${h.playoffs} of ${h.seasons} seasons`);
  }
  if (h?.titles) likes.push(h.titles === 1 ? 'A league champion' : `${h.titles}-time league champion`);
  else if (h && h.seasons >= 3) dislikes.push('No championship yet');
  if (h?.runnerUps) likes.push(h.runnerUps === 1 ? 'Has played in a title game' : `${h.runnerUps} title-game appearances without the trophy, so close`);
  if (i.positionMates !== undefined) {
    const room = ({ QB: 1, RB: 2, WR: 3, TE: 1 } as Record<string, number>)[i.position] ?? 1;
    if (i.positionMates < room) likes.push(`Clear path to starting: you have few ${i.position}s`);
    else if (i.positionMates > room) dislikes.push(`A crowded ${i.position} room: ${i.positionMates} others compete with him`);
  }
  if (h?.accuracy !== undefined) {
    const a = h.accuracy;
    // Benchmarks: 90%+ elite, 85-89% good, 80-84% average, under 80% needs improvement.
    if (a >= 0.9) likes.push(`Elite lineups: you score ${pct(a)} of the best possible, and rarely leave big points on the bench`);
    else if (a >= 0.85) likes.push(`Strong lineups: you score ${pct(a)} of the best possible`);
    else if (a >= 0.8) dislikes.push(`Average lineups: you score ${pct(a)} of the best possible, so points are left on the bench`);
    else dislikes.push(`Sloppy lineups: you score only ${pct(a)} of the best possible, which looks like starting hurt or bye-week players`);
  }
  const label = usageLabel(i.usage);
  if (i.usage !== null) {
    if (label === 'Starter') likes.push(`You start him ${pct(i.usage)} of the weeks he plays`);
    else dislikes.push(label === 'Stashed' ? `You leave him on the bench: he starts only ${pct(i.usage)} of the weeks he plays` : `You start him only ${pct(i.usage)} of the weeks he plays`);
  }
  if (factors.capLoyalty >= 0.5) likes.push('You have cap room to pay him');
  else if (i.capRoom < 0) dislikes.push('Your team is over the cap');
  else dislikes.push('Your cap room is tight');

  return {
    factors,
    willingness,
    mood: willingness >= 70 ? 'Eager' : willingness >= 40 ? 'Warm' : 'Cold',
    likes,
    dislikes,
  };
}
