import { findFranchise, franchiseAvatar, type Conference, type Franchise } from '../data/franchises';
import { sleeperAvatarUrl } from './sleeper/client';
import type { SleeperRoster, SleeperUser } from './sleeper/types';

export type Team = {
  /** Stable URL id: franchise slug, or `roster-<id>` for teams outside the registry. */
  id: string;
  rosterId: number;
  ownerId: string | null;
  name: string;
  short: string;
  avatarUrl?: string;
  franchise?: Franchise;
  user?: SleeperUser;
  conference: Conference | 'Other';
  division: string;
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
};

const DIVISIONS: Record<number, { name: string; conference: Conference }> = {
  1: { name: 'AFC East', conference: 'AFC' },
  2: { name: 'AFC West', conference: 'AFC' },
  3: { name: 'NFC East', conference: 'NFC' },
  4: { name: 'NFC West', conference: 'NFC' },
};

export const DIVISION_ORDER = ['AFC East', 'AFC West', 'NFC East', 'NFC West'];

/** Manager-chosen team name, falling back to the Sleeper username when none is set. */
export function teamNameFor(user?: SleeperUser): string {
  if (!user) return 'Open Team';
  const custom = user.metadata?.team_name?.trim();
  if (custom && custom.toLowerCase() !== (user.username ?? '').toLowerCase()) return custom;
  return user.display_name || user.username || 'Unknown';
}

const points = (whole = 0, decimal = 0) => whole + decimal / 100;

export function buildTeams(users: SleeperUser[], rosters: SleeperRoster[]): Team[] {
  const usersById = new Map(users.map(u => [u.user_id, u]));
  // 2023 had only two Sleeper divisions, and those were the two conferences: "West" was the NFC and "East" the AFC.
  const conferenceDivisions = rosters.some(r => (r.settings.division ?? 0) > 2);
  const twoConferences: Record<number, Conference> = { 1: 'NFC', 2: 'AFC' };
  return rosters.map(r => {
    const user = r.owner_id ? usersById.get(r.owner_id) : undefined;
    const name = teamNameFor(user);
    const franchise = findFranchise(r.owner_id, name);
    const div = conferenceDivisions && r.settings.division ? DIVISIONS[r.settings.division] : undefined;
    const conference = div?.conference ?? (!conferenceDivisions && r.settings.division ? twoConferences[r.settings.division] : undefined) ?? franchise?.conference ?? 'Other';
    return {
      id: franchise?.id ?? `roster-${r.roster_id}`,
      rosterId: r.roster_id,
      ownerId: r.owner_id,
      name: franchise?.name ?? name,
      short: franchise?.short ?? name,
      avatarUrl:
        (franchise && franchiseAvatar(franchise.id)) ?? sleeperAvatarUrl(user?.metadata?.team_avatar ?? user?.avatar),
      franchise,
      user,
      conference,
      division: div?.name ?? (conference === 'Other' ? 'All Teams' : `${conference} Division`),
      wins: r.settings.wins ?? 0,
      losses: r.settings.losses ?? 0,
      ties: r.settings.ties ?? 0,
      pointsFor: points(r.settings.fpts, r.settings.fpts_decimal),
      pointsAgainst: points(r.settings.fpts_against, r.settings.fpts_against_decimal),
    };
  });
}

export const record = (t: Pick<Team, 'wins' | 'losses' | 'ties'>) =>
  t.ties ? `${t.wins}-${t.losses}-${t.ties}` : `${t.wins}-${t.losses}`;

export const winPct = (t: Pick<Team, 'wins' | 'losses' | 'ties'>) => {
  const games = t.wins + t.losses + t.ties;
  return games ? (t.wins + t.ties / 2) / games : 0;
};

/** Best record first; points for breaks ties. */
export const byStanding = (a: Team, b: Team) => winPct(b) - winPct(a) || b.pointsFor - a.pointsFor;

export function sortedStandings(teams: Team[]): Team[] {
  return [...teams].sort(byStanding);
}

export type DivisionGroup = { name: string; conference: string; teams: Team[] };

export function groupByDivision(teams: Team[]): DivisionGroup[] {
  const groups = new Map<string, DivisionGroup>();
  for (const t of sortedStandings(teams)) {
    const g = groups.get(t.division) ?? { name: t.division, conference: t.conference, teams: [] };
    g.teams.push(t);
    groups.set(t.division, g);
  }
  return [...groups.values()].sort((a, b) => {
    const ia = DIVISION_ORDER.indexOf(a.name);
    const ib = DIVISION_ORDER.indexOf(b.name);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.name.localeCompare(b.name);
  });
}

/** Power score: 60% win percentage, 40% scoring relative to the league's top scorer. */
export function powerRankings(teams: Team[]): Array<Team & { power: number }> {
  const maxPf = Math.max(1, ...teams.map(t => t.pointsFor));
  return teams
    .map(t => ({ ...t, power: Math.round((winPct(t) * 0.6 + (t.pointsFor / maxPf) * 0.4) * 1000) / 10 }))
    .sort((a, b) => b.power - a.power);
}
