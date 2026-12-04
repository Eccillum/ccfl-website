import type { Team } from '../../lib/league';
import type { SleeperMatchup, SleeperPlayer, SleeperRoster } from '../../lib/sleeper/types';
import { color } from '../../theme/tokens';

export const MEDAL_POSITIONS = ['QB', 'RB', 'WR', 'TE'] as const;
export type MedalPosition = (typeof MEDAL_POSITIONS)[number];
export const MEDAL_COLOR: Record<MedalPosition, string> = { QB: color.red, RB: color.blue, WR: color.green, TE: '#FF9F43' };

export type Medal = {
  season: string;
  position: MedalPosition;
  player: string;
  points: number;
  /** Franchise that owns the player at the end of the season (or now, for a season in progress). */
  team?: Team;
  /** Season still being played: this is the current leader, not a final result. */
  provisional: boolean;
};

export type MedalSeason = { season: string; teams: Team[]; rosters: SleeperRoster[]; weeks: Array<SleeperMatchup[] | undefined>; provisional: boolean };

/** Top fantasy scorer at each skill position, owned by a manager when the season ends. */
export function buildMedals(seasons: MedalSeason[], players: Record<string, SleeperPlayer>): Medal[] {
  const out: Medal[] = [];
  for (const { season, teams, rosters, weeks, provisional } of seasons) {
    const total = new Map<string, number>();
    for (const matchups of weeks) for (const m of matchups ?? []) for (const [pid, pts] of Object.entries(m.players_points ?? {})) total.set(pid, (total.get(pid) ?? 0) + pts);
    if (total.size === 0) continue;
    const ownerOf = new Map<string, number>();
    for (const r of rosters) for (const pid of r.players ?? []) ownerOf.set(pid, r.roster_id);
    const byRoster = new Map(teams.map(t => [t.rosterId, t]));
    for (const position of MEDAL_POSITIONS) {
      const best = [...total]
        .filter(([pid]) => players[pid]?.position === position && ownerOf.has(pid))
        .sort((a, b) => b[1] - a[1])[0];
      if (!best) continue;
      const p = players[best[0]];
      out.push({ season, position, player: p.full_name || `${p.first_name} ${p.last_name}`.trim(), points: best[1], team: byRoster.get(ownerOf.get(best[0])!), provisional });
    }
  }
  return out;
}
