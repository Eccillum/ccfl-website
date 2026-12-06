import { byStanding, sortedStandings, type Team } from './league';

/** 1 -> 1st, 2 -> 2nd, 3 -> 3rd, 4 -> 4th, 11 -> 11th. */
function ordinal(n: number): string {
  const r = n % 100;
  if (r >= 11 && r <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}

export const PLAYOFF_SPOTS_PER_CONFERENCE = 3;

export type SeedInfo = {
  /** e.g. "AFC 1st Seed, bye", "AFC 3rd Seed", "Toilet Bowl 2nd Seed" */
  label: string;
  playoff: boolean;
  bye: boolean;
  seed: number;
};

export type ConferenceTable = {
  conference: string;
  /** Playoff teams in seed order, then the rest by standing. */
  ordered: Team[];
  playoffCount: number;
  /** Non-playoff teams, Toilet Bowl seed 1 first (worst record). */
  toilet: Team[];
};

export type PlayoffPicture = {
  conferences: ConferenceTable[];
  info: Map<string, SeedInfo>;
};

/**
 * Division winners plus a wild card per conference make the playoffs; seed 1 gets a bye.
 * Everyone else plays the Toilet Bowl, seeded worst record first.
 */
export function playoffPicture(teams: Team[]): PlayoffPicture {
  const info = new Map<string, SeedInfo>();
  const names = [...new Set(sortedStandings(teams).map(t => t.conference))].sort();
  const conferences = names.map<ConferenceTable>(conference => {
    const group = sortedStandings(teams.filter(t => t.conference === conference));
    const bestByDivision = new Map<string, Team>();
    for (const t of group) if (!bestByDivision.has(t.division)) bestByDivision.set(t.division, t);
    const winners = [...bestByDivision.values()].sort(byStanding).slice(0, PLAYOFF_SPOTS_PER_CONFERENCE - 1);
    const rest = group.filter(t => !winners.includes(t));
    const playoff = [...winners, ...rest.slice(0, PLAYOFF_SPOTS_PER_CONFERENCE - winners.length)].sort(byStanding);
    const out = group.filter(t => !playoff.includes(t));
    const toilet = [...out].reverse();
    playoff.forEach((t, i) =>
      info.set(t.id, { label: `${conference} ${ordinal(i + 1)} Seed${i === 0 ? ', bye' : ''}`, playoff: true, bye: i === 0, seed: i + 1 }),
    );
    toilet.forEach((t, i) => info.set(t.id, { label: `Toilet Bowl ${ordinal(i + 1)} Seed`, playoff: false, bye: false, seed: i + 1 }));
    return { conference, ordered: [...playoff, ...out], playoffCount: playoff.length, toilet };
  });
  return { conferences, info };
}
