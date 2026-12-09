// CCFL cap rules engine. Pure functions only: no React, Firebase or network, so it can be unit tested and
// moved into a standalone package later. Money is whole dollars. Every rule takes the config as an argument.

export type Position = 'QB' | 'RB' | 'WR' | 'TE' | 'K' | 'DEF';

export type CapConfig = {
  /** Bumped when a default changes in a way saved settings must pick up (see useCapConfig). */
  version: number;
  season: string;
  cap: number;
  minSalary: number;
  taxiCapHit: number;
  /** Every computed salary is rounded to a multiple of this (default $100K). */
  salaryStep: number;
  /** Share of the cap hit that still counts for a player in a Sleeper IR slot. */
  irShare: number;
  suspensionSeasonEndingShare: number;
  suspensionFullSeasonShare: number;
  /** Draft slot salary by round (index 0 = round 1). */
  slotSalaries: number[];
  maxYears: number;
  maxCounters: number;
  /** An offer under this share of the ask is insulting. */
  insultRatio: number;
  /** Per-position salary scale used to price opening contracts. */
  salaryScale: Record<Position, { top: number; floor: number }>;
  /** Opening-salary pricing. Weights run most recent season first. */
  opening: {
    weights: number[];
    /** How many players at each position are priced above the floor; everyone below is paid the floor. */
    depth: Record<Position, number>;
    /** Steepness of the scale: 1 is a straight line from top to floor, higher pays the top few much more. */
    curve: number;
    /** A season this many times the average of the player's other seasons counts as a spike. */
    spikeRatio: number;
    /** How much of a spike is discounted (0 keeps it, 1 treats it like his other seasons). */
    spikeDiscount: number;
    /** A season counts in full once he has played this many games; fewer games count in proportion. */
    fullWeightGames: number;
    years: number;
    /** First season the opening contracts count against the cap. Before it, they cost nothing. */
    startSeason: number;
    guaranteedShare: number;
  };
  /** Which Claude model voices the players, and how much it may be used. Replies fall back to built-in wording when off, over the limit or failing. */
  ai: { model: string; enabled: boolean; maxCallsPerDay: number };
  negotiation: {
    /** Who can negotiate right now. 'commissioner' lets only commissioners try it. */
    window: 'closed' | 'commissioner' | 'all';
    /** Willingness weights; they sum to 1. */
    weights: { production: number; situation: number; role: number; ageInjury: number; capLoyalty: number };
    /** offerValue = yearly salary x (1 + guaranteeBonus x guaranteed / total). */
    guaranteeBonus: number;
    /** An offer is accepted at ratio >= 1 - maxDiscount x willingness / 100. */
    maxDiscount: number;
    /** An offer at or above this share of his ask is "close" and raises willingness a little. */
    closeRatio: number;
    closeBump: number;
    /** Patience is a 0 to 100 number. He starts between min and max by willingness; an insulting offer costs `insult`, any counter round costs `counter`. */
    patience: { min: number; max: number; insult: number; counter: number };
    /** On a counter, the share of the gap he gives back: base + perWillingness x willingness / 100. */
    counterBase: number;
    counterPerWillingness: number;
    /** Value lost per year his preferred contract length is missed by (0.04 = 4%). */
    lengthPenalty: number;
    /** How much he values guaranteed money, as a bonus on yearly salary. Personalised between these. */
    guaranteeBonusRange: { min: number; max: number };
  };
  /** Rookie wage scale, set by draft round and pick like the NFL's. */
  rookie: {
    /** Per round: salary of the first pick of the round and of the last. Picks in between step down evenly. */
    slotScale: Array<{ first: number; last: number }>;
    years: number;
    /** Share of the contract guaranteed, per round. */
    guaranteedShare: number[];
    /** The fifth-year option costs the average of the salaries ranked from this place to `optionToRank` at his position (3 to 12). */
    optionFromRank: number;
    optionToRank: number;
    teams: number;
  };
};

export const M = 1_000_000;

export const DEFAULT_CAP_CONFIG: CapConfig = {
  version: 4,
  season: '2026',
  cap: 200 * M,
  minSalary: 1 * M,
  taxiCapHit: 500_000,
  salaryStep: 100_000,
  irShare: 0.75,
  suspensionSeasonEndingShare: 0.5,
  suspensionFullSeasonShare: 0.5,
  slotSalaries: [9 * M, 5.5 * M, 4 * M, 2.5 * M],
  maxYears: 5,
  maxCounters: 3,
  insultRatio: 0.7,
  // Placeholders until the commissioner sets the real scale (Admin > Cap > Settings).
  salaryScale: {
    QB: { top: 40 * M, floor: 1 * M },
    RB: { top: 30 * M, floor: 1 * M },
    WR: { top: 30 * M, floor: 1 * M },
    TE: { top: 20 * M, floor: 1 * M },
    K: { top: 3 * M, floor: 1 * M },
    DEF: { top: 5 * M, floor: 1 * M },
  },
  opening: {
    weights: [0.5, 0.3, 0.2],
    depth: { QB: 24, RB: 36, WR: 48, TE: 18, K: 12, DEF: 12 },
    curve: 2,
    spikeRatio: 1.5,
    spikeDiscount: 0.5,
    fullWeightGames: 8,
    years: 1,
    startSeason: 2027,
    guaranteedShare: 0.5,
  },
  ai: { model: 'claude-haiku-5-5', enabled: false, maxCallsPerDay: 200 },
  negotiation: {
    window: 'commissioner',
    weights: { production: 0.4, situation: 0.2, role: 0.15, ageInjury: 0.15, capLoyalty: 0.1 },
    guaranteeBonus: 0.1,
    maxDiscount: 0.1,
    closeRatio: 0.9,
    closeBump: 3,
    patience: { min: 25, max: 90, insult: 35, counter: 10 },
    counterBase: 0.3,
    counterPerWillingness: 0.5,
    lengthPenalty: 0.04,
    guaranteeBonusRange: { min: 0.05, max: 0.25 },
  },
  rookie: {
    // Averages match the rulebook's round salaries (R1 $9M, R2 $5.5M, R3 $4M, R4 $2.5M).
    slotScale: [
      { first: 12 * M, last: 6 * M },
      { first: 6 * M, last: 5 * M },
      { first: 4.8 * M, last: 3.2 * M },
      { first: 3 * M, last: 2 * M },
    ],
    years: 4,
    guaranteedShare: [1, 0.75, 0.5, 0.25],
    optionFromRank: 3,
    optionToRank: 12,
    teams: 12,
  },
};

export type RookieInfo = {
  /** Season of the league's rookie draft that picked him. */
  draftSeason: number;
  round: number;
  /** Pick within the round (1 to teams). */
  pick: number;
  overall: number;
  /** First-round picks only: the owner's decision on the fifth year. */
  option?: 'pending' | 'exercised' | 'declined';
};

export type Contract = {
  playerId: string;
  rosterId: number;
  /** First season of the contract. */
  startSeason: number;
  years: number;
  /** Total salary over all years. */
  total: number;
  /** Total guaranteed money. */
  guaranteed: number;
  /** Present on rookie-scale contracts. */
  rookie?: RookieInfo;
  /** Restructures already done: `bonus` dollars of that season's salary were turned into a bonus spread over the seasons left. */
  restructures?: Array<{ season: number; bonus: number }>;
  /** 'opening' = set by the opening-salary calculator (safe to re-price); anything else was entered by hand. */
  source?: 'opening' | 'manual';
};

/** What the player's roster slot or news does to his cap hit. */
export type PlayerStatus = 'active' | 'ir' | 'taxi' | 'suspended-season' | 'suspended-full' | 'retired';

export type RosterSlot = 'starter' | 'bench' | 'ir' | 'taxi';

export const yearsLeft = (c: Contract, season: number) => Math.max(0, c.startSeason + c.years - season);

/** Years he still has on the deal, as shown to people: a contract that starts later shows its full length, not the wait. */
export const yearsToGo = (c: Contract, season: number) => Math.min(c.years, yearsLeft(c, season));

/** True when the deal exists but starts in a later season, so it costs nothing yet. */
export const notStarted = (c: Contract, season: number) => season < c.startSeason;

/** Flat yearly salary before any restructure. */
export const annualSalary = (c: Contract) => (c.years > 0 ? Math.round(c.total / c.years) : 0);

/** Most of a season's salary that can be turned into bonus in one restructure. */
export const RESTRUCTURE_MAX_SHARE = 0.5;

const seasonsFrom = (c: Contract, from: number) => c.startSeason + c.years - from;

/** Salary-plus-bonus-share a contract carries in a season, with its restructures applied. */
export function salaryInSeason(c: Contract, season: number): number {
  let v = annualSalary(c);
  for (const r of c.restructures ?? []) {
    const n = seasonsFrom(c, r.season);
    const share = n > 0 ? Math.round(r.bonus / n) : 0;
    if (season === r.season) v += share - r.bonus;
    else if (season > r.season && season < r.season + n) v += share;
  }
  return v;
}

/** Bonus money not yet charged to the cap after `season` has been paid for. Stays on the books if he is cut or traded. */
export function unamortizedBonus(c: Contract, season: number): number {
  let total = 0;
  for (const r of c.restructures ?? []) {
    const n = seasonsFrom(c, r.season);
    const left = r.season + n - season;
    if (n > 0 && season >= r.season && left > 0) total += Math.round((r.bonus * left) / n);
  }
  return total;
}

/** One restructure per player per season, and only with two or more seasons left. */
export const canRestructure = (c: Contract, season: number) =>
  yearsLeft(c, season) >= 2 && !(c.restructures ?? []).some(r => r.season === season);

export const maxRestructureBonus = (c: Contract, season: number) => Math.floor(salaryInSeason(c, season) * RESTRUCTURE_MAX_SHARE);

/** Apply a restructure: this season's cap hit falls by bonus x (1 - 1/seasons left); later seasons rise by bonus / seasons left. */
export const restructured = (c: Contract, season: number, bonus: number): Contract => ({ ...c, restructures: [...(c.restructures ?? []), { season, bonus }] });

export function capHit(c: Contract, status: PlayerStatus, cfg: CapConfig): number {
  // A contract that hasn't started yet costs nothing this season.
  if (Number(cfg.season) < c.startSeason) return 0;
  const base = salaryInSeason(c, Number(cfg.season));
  switch (status) {
    case 'retired': return 0;
    case 'taxi': return cfg.taxiCapHit;
    case 'ir': return Math.round(base * cfg.irShare);
    case 'suspended-season': return Math.round(base * cfg.suspensionSeasonEndingShare);
    case 'suspended-full': return Math.round(base * cfg.suspensionFullSeasonShare);
    default: return base;
  }
}

/** The status a Sleeper roster slot implies. Relief follows the Sleeper slot, never an NFL designation. */
export const statusForSlot = (slot: RosterSlot): PlayerStatus => (slot === 'ir' ? 'ir' : slot === 'taxi' ? 'taxi' : 'active');

export type DeadMoney = { rosterId: number; season: number; amount: number; sourcePlayerId: string };

/** Team cap used = contract cap hits plus dead money for the season. */
export const capUsed = (hits: number[], dead: DeadMoney[], season: number) =>
  hits.reduce((a, b) => a + b, 0) + dead.filter(d => d.season === season).reduce((a, d) => a + d.amount, 0);

export const capRoom = (used: number, cfg: CapConfig) => cfg.cap - used;

/** Guaranteed money still owed after `season - startSeason` years have been paid. */
export function guaranteedRemaining(c: Contract, season: number): number {
  if (c.years <= 0) return 0;
  return Math.round(c.guaranteed * (Math.min(c.years, yearsLeft(c, season)) / c.years));
}

/** Cutting a player: all remaining guaranteed money hits this season's cap at once. The rest disappears. */
export const cutPlayer = (c: Contract, season: number): DeadMoney => ({
  rosterId: c.rosterId,
  season,
  amount: guaranteedRemaining(c, season) + unamortizedBonus(c, season),
  sourcePlayerId: c.playerId,
});

export const slotSalary = (round: number, cfg: CapConfig) => cfg.slotSalaries[round - 1] ?? cfg.minSalary;

export type OfferCheck = { ok: true } | { ok: false; reasons: string[] };

export function validateOffer(offer: { years: number; total: number; guaranteed: number }, room: number, floor: number, ceiling: number, cfg: CapConfig): OfferCheck {
  const reasons: string[] = [];
  if (!Number.isInteger(offer.years) || offer.years < 1 || offer.years > cfg.maxYears) reasons.push(`Contracts run 1 to ${cfg.maxYears} years.`);
  if (offer.guaranteed > offer.total) reasons.push('Guaranteed money cannot exceed total salary.');
  const yearly = offer.years > 0 ? offer.total / offer.years : 0;
  if (yearly < floor) reasons.push('Below the player’s salary floor.');
  if (yearly > ceiling) reasons.push('Above the player’s salary ceiling.');
  if (yearly > room) reasons.push('Does not fit the team’s cap room.');
  return reasons.length ? { ok: false, reasons } : { ok: true };
}

export const formatMoney = (dollars: number) => `$${(dollars / M).toFixed(1)}M`;

// ---- opening salaries ----

export type PriceInput = {
  playerId: string;
  position: Position;
  /** Fantasy points per season, most recent first (index 0 = last season). `null` = not in the league that year. */
  seasonPoints: Array<number | null>;
  /** Games played in each of those seasons. When missing, the season totals are used as they are. */
  seasonGames?: Array<number | null>;
};

export type Priced = {
  playerId: string;
  position: Position;
  /** Weighted score after the spike discount. `null` when the player has no history. */
  score: number | null;
  rank: number | null;
  salary: number;
  /** True when the player has fewer seasons of history than the weights expect (rookies, new arrivals). */
  shortHistory: boolean;
};

/**
 * Weighted blend of a player's seasons, in points per game, renormalised over the seasons he has, with a single-season
 * spike pulled back. A season counts in proportion to games played up to `fullWeightGames`, so a season in progress or
 * cut short by injury counts for what it shows without being swamped by full seasons.
 */
export function blendedScore(points: Array<number | null>, cfg: CapConfig, games?: Array<number | null>): number | null {
  const o = cfg.opening;
  const have = points
    .map((p, i) => {
      const g = games?.[i] ?? null;
      const reliability = games ? Math.min(1, (g ?? 0) / Math.max(1, o.fullWeightGames)) : 1;
      return { p: p !== null && p > 0 ? (games && g ? p / g : p) : null, w: (o.weights[i] ?? 0) * reliability };
    })
    .filter((x): x is { p: number; w: number } => x.p !== null && x.w > 0);
  if (!have.length) return null;
  let vals = have.map(h => h.p);
  if (have.length >= 2) {
    const best = Math.max(...vals);
    const others = vals.filter((_, i) => i !== vals.indexOf(best));
    const avgOthers = others.reduce((a, b) => a + b, 0) / others.length;
    if (best > o.spikeRatio * avgOthers) {
      const pulled = best - (best - avgOthers) * o.spikeDiscount;
      vals = vals.map(v => (v === best ? pulled : v));
    }
  }
  const wsum = have.reduce((a, h) => a + h.w, 0);
  return vals.reduce((a, v, i) => a + v * have[i].w, 0) / wsum;
}

/** Rounds a dollar amount to the league's salary increment. */
export const roundToStep = (x: number, cfg: Pick<CapConfig, 'salaryStep'>) => Math.round(x / Math.max(1, cfg.salaryStep)) * Math.max(1, cfg.salaryStep);

/** Salary for a rank (1 = best) within a position, on that position's scale. */
export function salaryForRank(rank: number, position: Position, cfg: CapConfig): number {
  const { top, floor } = cfg.salaryScale[position];
  const depth = cfg.opening.depth[position];
  if (rank > depth) return floor;
  const pct = depth <= 1 ? 1 : 1 - (rank - 1) / (depth - 1);
  return roundToStep(floor + (top - floor) * Math.pow(pct, cfg.opening.curve), cfg);
}

/**
 * Prices every player: blend the seasons in points per game, pull a small sample toward replacement level, rank within
 * position, map the rank onto the scale. A player with fewer than `fullWeightGames` games across all seasons is
 * treated as partly unknown: his score is mixed with the score of the last player priced above the floor at his
 * position, in proportion to the games he is short. One big week can't make a star.
 */
export function openingSalaries(players: PriceInput[], cfg: CapConfig): Priced[] {
  const need = Math.max(1, cfg.opening.fullWeightGames);
  const raw = players.map(p => ({
    p,
    score: blendedScore(p.seasonPoints, cfg, p.seasonGames),
    seasons: p.seasonPoints.filter(x => x !== null && x > 0).length,
    games: p.seasonGames ? p.seasonGames.reduce<number>((a, g) => a + (g ?? 0), 0) : need,
  }));
  // Replacement level per position: the score of the last player priced above the floor, among players with enough games.
  const baseline = new Map<Position, number>();
  for (const pos of Object.keys(cfg.salaryScale) as Position[]) {
    const reliable = raw.filter(r => r.p.position === pos && r.score !== null && r.games >= need).map(r => r.score!).sort((a, b) => b - a);
    const b = reliable[Math.min(cfg.opening.depth[pos], reliable.length) - 1];
    if (b !== undefined) baseline.set(pos, b);
  }
  const scored = raw.map(r => {
    if (r.score === null || r.games >= need) return r;
    const base = baseline.get(r.p.position);
    if (base === undefined) return r;
    const share = Math.max(0, r.games) / need;
    return { ...r, score: r.score * share + base * (1 - share) };
  });
  const ranks = new Map<string, number>();
  for (const pos of Object.keys(cfg.salaryScale) as Position[]) {
    scored
      .filter(s => s.p.position === pos && s.score !== null)
      .sort((a, b) => b.score! - a.score!)
      .forEach((s, i) => ranks.set(s.p.playerId, i + 1));
  }
  return scored.map(({ p, score, seasons }) => {
    const rank = ranks.get(p.playerId) ?? null;
    return {
      playerId: p.playerId,
      position: p.position,
      score,
      rank,
      // No history at all: minimum salary until the commissioner sets a slot or manual price.
      salary: rank === null ? cfg.minSalary : Math.max(cfg.minSalary, salaryForRank(rank, p.position, cfg)),
      shortHistory: seasons < cfg.opening.weights.length,
    };
  });
}

// ---- rookies ----

/** Slot salary for a rookie, stepping evenly from the first pick of the round to the last. */
export function rookieSlotSalary(round: number, pickInRound: number, cfg: CapConfig): number {
  // Round 4 and below are all paid the same as round 4 (the inaugural draft ran 25 rounds).
  const r = cfg.rookie.slotScale[Math.min(round, cfg.rookie.slotScale.length) - 1];
  if (!r) return cfg.minSalary;
  const n = cfg.rookie.teams;
  const t = n <= 1 ? 0 : (Math.min(Math.max(pickInRound, 1), n) - 1) / (n - 1);
  return roundToStep(r.first - (r.first - r.last) * t, cfg);
}

/** A full rookie contract: slot salary for the scale's length, guaranteed share by round. First-rounders get a pending fifth-year option. */
export function rookieContract(rosterId: number, playerId: string, info: Omit<RookieInfo, 'option' | 'overall'> & { overall: number }, cfg: CapConfig): Contract {
  const salary = rookieSlotSalary(info.round, info.pick, cfg);
  const total = salary * cfg.rookie.years;
  const share = cfg.rookie.guaranteedShare[Math.min(info.round, cfg.rookie.guaranteedShare.length) - 1] ?? 0;
  return {
    playerId,
    rosterId,
    startSeason: info.draftSeason,
    years: cfg.rookie.years,
    total,
    guaranteed: Math.round(total * share),
    rookie: { ...info, ...(info.round === 1 ? { option: 'pending' as const } : {}) },
    source: 'opening',
  };
}

/** Only first-round picks have the option, and it is decided in the final year of the rookie deal. */
export const optionDue = (c: Contract, season: number) =>
  c.rookie?.round === 1 && c.rookie.option === 'pending' && yearsLeft(c, season) === 1;

/** Option price: the average of the yearly salaries ranked `optionFromRank` to `optionToRank` at the player's position across the league. */
export function fifthYearPrice(yearlySalariesAtPosition: number[], cfg: CapConfig): number {
  const top = [...yearlySalariesAtPosition].sort((a, b) => b - a).slice(Math.max(0, cfg.rookie.optionFromRank - 1), cfg.rookie.optionToRank);
  return top.length ? Math.round(top.reduce((a, b) => a + b, 0) / top.length) : cfg.minSalary;
}

/** Exercising adds one year at the option price; the extra year is fully guaranteed. */
export function exerciseOption(c: Contract, price: number): Contract {
  return { ...c, years: c.years + 1, total: c.total + price, guaranteed: c.guaranteed + price, rookie: c.rookie && { ...c.rookie, option: 'exercised' } };
}

export const declineOption = (c: Contract): Contract => ({ ...c, rookie: c.rookie && { ...c.rookie, option: 'declined' } });

// ---- usage (starts vs bench) ----

export type Usage = { started: number; benched: number };

/**
 * How much his managers actually play him, 0 to 1. Per season it is starts divided by weeks he played and was
 * either started or left on the bench (weeks he scored nothing, such as a bye or injury, never count against a
 * manager). Seasons are blended with the same weights as the opening salary. `null` when he has no games.
 * This feeds the "projected role and usage" part of a player's willingness to re-sign, so a star stashed on a
 * bench is less willing to stay.
 */
export function usageRate(seasons: Array<Usage | null>, cfg: CapConfig): number | null {
  let num = 0;
  let wsum = 0;
  seasons.forEach((u, i) => {
    const w = cfg.opening.weights[i] ?? 0;
    const games = u ? u.started + u.benched : 0;
    if (!u || games === 0 || w <= 0) return;
    num += (u.started / games) * w;
    wsum += w;
  });
  return wsum > 0 ? num / wsum : null;
}

export type UsageLabel = 'Starter' | 'Rotation' | 'Stashed';

/** Plain-language read of a usage rate. */
export const usageLabel = (rate: number | null): UsageLabel | null =>
  rate === null ? null : rate >= 0.7 ? 'Starter' : rate >= 0.4 ? 'Rotation' : 'Stashed';

// ---- negotiation ----

export type Offer = { years: number; total: number; guaranteed: number };

/** Each factor scored 0 to 1. */
export type WillingnessFactors = { production: number; situation: number; role: number; ageInjury: number; capLoyalty: number };

export type NegotiationState = { patienceLeft: number; countersUsed: number; willingness: number };

/** Weighted sum of the factors, scaled to 0 to 100. */
export function willingnessScore(f: WillingnessFactors, cfg: CapConfig): number {
  const w = cfg.negotiation.weights;
  const sum = f.production * w.production + f.situation * w.situation + f.role * w.role + f.ageInjury * w.ageInjury + f.capLoyalty * w.capLoyalty;
  return Math.round(Math.min(1, Math.max(0, sum)) * 100);
}

/** Age curve for the age-and-injury factor: young is best, 31+ is weakest. A current Out/IR designation costs 0.2. */
export function ageInjuryFactor(age: number | null, injury: string | null): number {
  const base = age === null ? 0.6 : age <= 25 ? 1 : age <= 28 ? 0.8 : age <= 30 ? 0.55 : 0.3;
  const hurt = injury === 'Out' || injury === 'IR' || injury === 'PUP' ? 0.2 : 0;
  return Math.max(0, base - hurt);
}

/** Patience, 0 to 100: the more willing he is to stay, the more of it he starts with. */
export function startingPatience(willingness: number, cfg: CapConfig): number {
  const { min, max } = cfg.negotiation.patience;
  return Math.round(Math.min(100, Math.max(0, min + ((max - min) * Math.min(100, Math.max(0, willingness))) / 100)));
}

export const offerValue = (o: Offer, cfg: CapConfig) =>
  o.years > 0 && o.total > 0 ? (o.total / o.years) * (1 + (cfg.negotiation.guaranteeBonus * o.guaranteed) / o.total) : 0;

/** What a particular player wants out of a deal. Drives the trade-offs he will make. */
export type NegotiationPrefs = {
  /** The contract length he would like. Missing it costs him `lengthPenalty` a year. */
  preferredYears: number;
  /** His bonus on yearly salary per share of the deal guaranteed. High = he values security. */
  guaranteeWeight: number;
};

/**
 * Older or hurt players want length and guaranteed money (security); young players want a short deal to cash in
 * again and care more about the yearly number. These are starting points the league can tune.
 */
export function negotiationPrefs(age: number | null, injury: string | null, cfg: CapConfig): NegotiationPrefs {
  const { min, max } = cfg.negotiation.guaranteeBonusRange;
  const a = age ?? 27;
  const preferredYears = Math.min(cfg.maxYears, a <= 24 ? 2 : a <= 27 ? 3 : a <= 30 ? 4 : 5);
  const hurt = injury === 'Out' || injury === 'IR' || injury === 'PUP' || injury === 'Doubtful';
  const weight = cfg.negotiation.guaranteeBonus + (a >= 29 ? 0.08 : a <= 25 ? -0.04 : 0) + (hurt ? 0.07 : 0);
  return { preferredYears, guaranteeWeight: Math.min(max, Math.max(min, weight)) };
}

const lengthFit = (years: number, prefs: NegotiationPrefs, cfg: CapConfig) =>
  Math.max(0.8, 1 - cfg.negotiation.lengthPenalty * Math.abs(years - prefs.preferredYears));

/**
 * What an offer is worth to him, as a yearly figure. Guaranteed money lifts it by his personal weight, and a contract
 * length away from his preference trims it. This one number lets different structures be compared fairly.
 */
export function offerUtility(o: Offer, prefs: NegotiationPrefs, cfg: CapConfig): number {
  if (!(o.years > 0 && o.total > 0)) return 0;
  const yearly = o.total / o.years;
  return yearly * (1 + (prefs.guaranteeWeight * o.guaranteed) / o.total) * lengthFit(o.years, prefs, cfg);
}

/** The yearly salary that makes a deal of this shape worth `utility` to him. */
const yearlyFor = (utility: number, guaranteedShare: number, years: number, prefs: NegotiationPrefs, cfg: CapConfig) =>
  utility / ((1 + prefs.guaranteeWeight * guaranteedShare) * lengthFit(years, prefs, cfg));

/** The range of yearly salaries he would sign for, depending on how the deal is built. */
export function acceptRange(ask: number, willingness: number, prefs: NegotiationPrefs, cfg: CapConfig) {
  const floor = ask * (1 - (cfg.negotiation.maxDiscount * willingness) / 100);
  return {
    /** Fully guaranteed, at his preferred length. */
    lowYearly: Math.round(yearlyFor(floor, 1, prefs.preferredYears, prefs, cfg)),
    /** Nothing guaranteed, at his preferred length. */
    highYearly: Math.round(yearlyFor(floor, 0, prefs.preferredYears, prefs, cfg)),
  };
}

export type Lever = 'guarantee' | 'years' | 'salary';

export type Decision = {
  result: 'accept' | 'reject' | 'counter' | 'ended';
  /** Present on a counter. */
  counter?: Offer;
  /** What the counter mainly moves, for the player to talk about. */
  lever?: Lever;
  /** Structured hints about how to get closer, for the player's voice to turn into words. */
  hints: Array<{ lever: Lever; to: number }>;
  state: NegotiationState;
  /** Everything the commissioner (and the player's explanation) needs to audit the call. */
  breakdown: {
    ask: number;
    /** What the offer is worth to him (yearly). Kept under the old name so saved offers still read. */
    offerValue: number;
    ratio: number;
    acceptRatio: number;
    insultRatio: number;
    willingness: number;
    preferredYears: number;
    guaranteeWeight: number;
  };
};

/**
 * The deterministic decision. `ask` is his yearly asking price and he judges offers by their utility, so a different
 * structure can make up for a lower salary. At or above the accept line he signs, so anything inside his range works.
 * Under the insult line he rejects and loses patience. In between he counters on the lever he cares about most:
 * more guaranteed money for a security-minded player, a closer contract length, or a higher salary. Talks end when
 * his patience runs out or the owner has used every counter.
 */
export function decideOffer(offer: Offer, ask: number, state: NegotiationState, cfg: CapConfig, prefs: NegotiationPrefs): Decision {
  const n = cfg.negotiation;
  const value = offerUtility(offer, prefs, cfg);
  const ratio = ask > 0 ? value / ask : 0;
  const acceptRatio = 1 - (n.maxDiscount * state.willingness) / 100;
  const breakdown = { ask, offerValue: Math.round(value), ratio, acceptRatio, insultRatio: cfg.insultRatio, willingness: state.willingness, preferredYears: prefs.preferredYears, guaranteeWeight: prefs.guaranteeWeight };

  if (ratio >= acceptRatio) return { result: 'accept', hints: [], state, breakdown };

  if (ratio < cfg.insultRatio) {
    // An insult costs more patience from a player who is less keen on staying.
    const patienceLeft = Math.max(0, state.patienceLeft - Math.round(n.patience.insult * (1.5 - state.willingness / 100)));
    return { result: patienceLeft <= 0 ? 'ended' : 'reject', hints: hintsFor(offer, ask, acceptRatio, prefs, cfg), state: { ...state, patienceLeft }, breakdown };
  }

  const countersUsed = state.countersUsed + 1;
  // A close offer costs half as much patience as a poor one.
  const patienceLeft = Math.max(0, state.patienceLeft - Math.round(ratio >= n.closeRatio ? n.patience.counter / 2 : n.patience.counter));
  const willingness = ratio >= n.closeRatio ? Math.min(100, state.willingness + n.closeBump) : state.willingness;
  const next: NegotiationState = { patienceLeft, countersUsed, willingness };
  const hints = hintsFor(offer, ask, acceptRatio, prefs, cfg);
  if (countersUsed > cfg.maxCounters || patienceLeft <= 0) return { result: 'ended', hints, state: next, breakdown };

  // He gives back part of the gap (more the more willing he is), but never settles below what he would accept.
  const movement = Math.min(1, n.counterBase + (n.counterPerWillingness * state.willingness) / 100);
  const target = Math.max(value + (ask - value) * movement, ask * acceptRatio);
  const { counter, lever } = buildCounter(offer, target, prefs, cfg);
  return { result: 'counter', counter, lever, hints, state: next, breakdown };
}

/** Moves the deal toward `target` utility on the lever this player cares about, then tops up salary if still short. */
function buildCounter(offer: Offer, target: number, prefs: NegotiationPrefs, cfg: CapConfig): { counter: Offer; lever: Lever } {
  const round = (x: number) => roundToStep(x, cfg);
  const yearly = offer.total / offer.years;
  let years = offer.years;
  let share = offer.guaranteed / offer.total;
  let lever: Lever = 'salary';

  if (prefs.guaranteeWeight >= 0.15 && share < 1) {
    // Security-minded: keep the salary, ask for more of it guaranteed.
    const needed = (target / (yearly * lengthFit(years, prefs, cfg)) - 1) / prefs.guaranteeWeight;
    if (needed > share) { share = Math.min(1, needed); lever = 'guarantee'; }
  } else if (Math.abs(years - prefs.preferredYears) >= 2) {
    years += Math.sign(prefs.preferredYears - years);
    lever = 'years';
  }
  // Top up salary for whatever the lever did not cover.
  const needYearly = yearlyFor(target, share, years, prefs, cfg);
  const finalYearly = Math.max(yearly, needYearly);
  const total = round(Math.max(finalYearly, cfg.minSalary) * years);
  return { counter: { years, total, guaranteed: Math.min(total, round(total * share)) }, lever };
}

/** The easiest single changes that would get this offer accepted. */
function hintsFor(offer: Offer, ask: number, acceptRatio: number, prefs: NegotiationPrefs, cfg: CapConfig): Array<{ lever: Lever; to: number }> {
  const target = ask * acceptRatio;
  const share = offer.guaranteed / offer.total;
  const lf = lengthFit(offer.years, prefs, cfg);
  const out: Array<{ lever: Lever; to: number }> = [];
  const yearly = offer.total / offer.years;
  const needShare = (target / (yearly * lf) - 1) / prefs.guaranteeWeight;
  if (needShare > share && needShare <= 1) out.push({ lever: 'guarantee', to: Math.round(needShare * offer.total) });
  if (offer.years !== prefs.preferredYears) out.push({ lever: 'years', to: prefs.preferredYears });
  out.push({ lever: 'salary', to: Math.round(yearlyFor(target, share, offer.years, prefs, cfg)) });
  return out;
}
