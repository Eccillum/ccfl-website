import { winPct, type Team } from './league';
import { playoffPicture } from './playoffs';

/**
 * NFL-style standings markers.
 *  z  clinched the bye (conference No. 1 seed)
 *  *  clinched the best record in the whole league (always shown together with z)
 *  y  clinched the division
 *  x  clinched a playoff spot (a wild card, or any team already sure of a place)
 *  e  eliminated from playoff contention
 *
 * Only wins and games left are used (not the schedule), and a marker appears only when it holds no matter
 * how tiebreakers fall: a tie on wins counts as "could go either way". So a marker can show a little later
 * than it mathematically might, but it never shows wrongly. Finished seasons use the real final bracket.
 */
export type Clinch = '*' | 'z' | 'y' | 'x' | 'e';

export const CLINCH_GLOSSARY: Array<{ mark: Clinch; text: string }> = [
  { mark: '*', text: 'Clinched No. 1 seed' },
  { mark: 'z', text: 'Clinched bye' },
  { mark: 'y', text: 'Clinched division' },
  { mark: 'x', text: 'Clinched a playoff spot' },
  { mark: 'e', text: 'Eliminated from playoff contention' },
];

const played = (t: Team) => t.wins + t.losses + t.ties;
const wins = (t: Team) => t.wins + t.ties / 2;

/** A team can carry two markers: the bye (z) and, on top of it, the league's best record (*). */
export function clinchMarkers(teams: Team[], regularSeasonGames: number): Map<string, Clinch[]> {
  const out = new Map<string, Clinch[]>();
  if (!regularSeasonGames || teams.length < 4) return out;
  const left = (t: Team) => Math.max(0, regularSeasonGames - played(t));
  const seasonOver = teams.every(t => left(t) === 0);

  if (seasonOver) {
    const pic = playoffPicture(teams);
    for (const c of pic.conferences) {
      const winners = new Set<string>();
      const seen = new Set<string>();
      for (const t of c.ordered.slice(0, c.playoffCount)) if (!seen.has(t.division)) { seen.add(t.division); winners.add(t.id); }
      c.ordered.forEach((t, i) => {
        if (i >= c.playoffCount) out.set(t.id, ['e']);
        else if (i === 0) out.set(t.id, ['z']);
        else if (winners.has(t.id)) out.set(t.id, ['y']);
        else out.set(t.id, ['x']);
      });
    }
    const top = [...teams].sort((a, b) => winPct(b) - winPct(a) || b.pointsFor - a.pointsFor)[0];
    if (top && out.get(top.id)?.[0] === 'z') out.set(top.id, ['z', '*']);
    return out;
  }

  for (const t of teams) {
    const min = wins(t);
    const max = min + left(t);
    const conf = teams.filter(o => o.conference === t.conference && o.id !== t.id);
    const rivals = conf.filter(o => o.division === t.division);
    const clinchedDivision = rivals.length > 0 && rivals.every(r => min > wins(r) + left(r));
    const clinchedBye = conf.length > 0 && conf.every(o => min > wins(o) + left(o));
    const clinchedTop = clinchedBye && teams.filter(o => o.id !== t.id).every(o => min > wins(o) + left(o));
    const canWinDivision = !rivals.some(r => wins(r) > max);
    const strictlyAhead = conf.filter(o => wins(o) > max).length;
    // Sure of a seat: at most one other team in the conference can still finish level with or ahead of him.
    const clinchedSpot = conf.filter(o => wins(o) + left(o) >= min).length <= 1;
    const eliminated = !canWinDivision && strictlyAhead >= 3;
    if (clinchedTop) out.set(t.id, ['z', '*']);
    else if (clinchedBye) out.set(t.id, ['z']);
    else if (clinchedDivision) out.set(t.id, ['y']);
    else if (clinchedSpot) out.set(t.id, ['x']);
    else if (eliminated) out.set(t.id, ['e']);
  }
  return out;
}
