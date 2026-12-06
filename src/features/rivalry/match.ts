import type { Team } from '../../lib/league';

export const norm = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** Find a franchise's team by short name, team name, id or Sleeper username. */
export function findTeam(teams: Team[], name: string) {
  const k = norm(name);
  return teams.find(t => norm(t.short) === k || norm(t.name) === k || norm(t.id) === k || (t.user?.display_name && norm(t.user.display_name) === k));
}

/** The artwork for a rivalry trophy, without its outer <svg> tag, so it can be nested in another svg. */
export const trophyInner = (svg: string) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
