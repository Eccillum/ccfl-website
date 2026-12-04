import { useContent } from '../../hooks/useContent';
import { useAllSeasonTeams } from '../../hooks/useSleeper';
import { record, sortedStandings, type Team } from '../../lib/league';
import { type ChampionRow } from '../content';
import { useLeagueGames } from '../profile/useLeagueGames';

export type ChampionEntry = ChampionRow & {
  id: string;
  /** Franchise record objects, for avatars and links. Absent when the commissioner typed the row by hand. */
  championTeam?: Team;
  secondTeam?: Team;
  thirdTeam?: Team;
  record?: string;
  avgPts?: string;
  /** Title game score from the champion's point of view, e.g. "141.20 – 120.02". */
  final?: string;
};

const clean = (v?: string) => (v && v.trim() && v.trim().toUpperCase() !== 'TBD' ? v.trim() : undefined);

/**
 * Season champions built from each year's Sleeper winners bracket (champion, 2nd, 3rd) plus
 * in-season, points and all-play leaders. A commissioner row for a year overrides any field.
 * Seasons without a decided champion are left out. Newest first.
 */
export function useChampions() {
  const all = useAllSeasonTeams();
  const games = useLeagueGames();
  const content = useContent<ChampionRow>('champions', []);
  const league = games.data;
  const isLoading = all.isLoading || games.isLoading || content.isLoading;

  const items: ChampionEntry[] = [];
  if (league) {
    for (const { season, teams } of [...all.seasons].reverse()) {
      const place = league.finishes.get(season);
      const byPlace = (n: number) => teams.find(t => place?.get(t.id) === n);
      const champ = byPlace(1);
      const override = content.items.find(c => c.year === season);
      const champName = clean(override?.champion) ?? champ?.name;
      if (!champName) continue;

      const second = byPlace(2);
      const third = byPlace(3);
      const standings = sortedStandings(teams);
      const pfLeader = [...teams].sort((a, b) => b.pointsFor - a.pointsFor)[0];
      const ap = league.allPlay.get(season);
      const apLeader = ap && [...teams].filter(t => ap.has(t.id)).sort((a, b) => ap.get(b.id)!.w - ap.get(a.id)!.w)[0];
      const games_ = champ ? (league.byTeam.get(champ.id) ?? []).filter(g => g.season === season && g.playoff) : [];
      const title = games_.sort((a, b) => b.week - a.week)[0];
      const g = champ ? champ.wins + champ.losses + champ.ties : 0;

      items.push({
        id: `league-${season}`,
        year: season,
        champion: champName,
        second: clean(override?.second) ?? second?.name ?? '—',
        third: clean(override?.third) ?? third?.name ?? '—',
        inSeason: clean(override?.inSeason) ?? standings[0]?.name ?? '—',
        points: clean(override?.points) ?? pfLeader?.name ?? '—',
        allPlay: clean(override?.allPlay) ?? apLeader?.name ?? '—',
        championTeam: champ,
        secondTeam: second,
        thirdTeam: third,
        record: champ ? record(champ) : undefined,
        avgPts: champ && g ? (champ.pointsFor / g).toFixed(2) : undefined,
        final: title ? `${title.pts.toFixed(2)} – ${title.oppPts.toFixed(2)}` : undefined,
      });
    }
  }
  return { items, isLoading, latest: items[0] };
}
