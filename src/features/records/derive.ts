import type { Team } from '../../lib/league';
import { played } from '../profile/stats';
import { singleWeeks, type Game, type LeagueGames } from '../profile/teamGames';

export const GROUPS = ['Single game', 'Season', 'Career', 'Playoffs', 'Streaks & droughts'] as const;
export type Group = (typeof GROUPS)[number];
export type RecordRow = { teamId: string; detail: string; value: string; when: string };
export type RecordList = { group: Group; title: string; rows: RecordRow[] };
export type StandingRow = { team: Team; w: number; l: number; pct: number; playoffs: number; pw: number; pl: number; first: number; second: number; third: number };

const TOP = 10;
const f2 = (n: number) => n.toFixed(2);
const when = (g: Pick<Game, 'week' | 'season'>) => `Wk ${g.week}, ${g.season}`;
const order = (a: Game, b: Game) => Number(a.season) - Number(b.season) || a.week - b.week;

type Entry = { id: string; g: Game };

/** Real record books, derived from every played Sleeper matchup. Franchise teams only. */
export function buildRecords(source: LeagueGames, teams: Map<string, Team>, labels: Map<string, string> = new Map(), official: Map<string, { w: number; l: number }> = new Map(), current?: { season: string; week: number }): { standings: StandingRow[]; lists: RecordList[] } {
  // Only completed weeks count: drop the active week and anything after it.
  const byTeam = new Map([...source.byTeam].map(([id, games]) => [id, current ? games.filter(g => !(g.season === current.season && g.week >= current.week)) : games]));
  const data: LeagueGames = { ...source, byTeam };
  const name = (id: string) => teams.get(id)?.short ?? labels.get(id) ?? id;
  const entries: Entry[] = [];
  for (const [id, games] of data.byTeam) if (teams.has(id)) for (const g of played(games)) entries.push({ id, g });
  const decided = new Set([...data.finishes].filter(([, m]) => m.size > 0).map(([s]) => s));

  const pick = (list: Entry[], score: (e: Entry) => number, high: boolean, detail: (e: Entry) => string, value: (e: Entry) => string, whenOf: (e: Entry) => string): RecordRow[] =>
    [...list].sort((a, b) => (high ? score(b) - score(a) : score(a) - score(b))).slice(0, TOP).map(e => ({ teamId: e.id, detail: detail(e), value: value(e), when: whenOf(e) }));

  // The two-week championship counts here as two separate weeks, not as the two added together.
  const oneWeek = entries.flatMap(e => singleWeeks([e.g]).map(g => ({ id: e.id, g })));
  const wins = oneWeek.filter(e => e.g.pts > e.g.oppPts);
  const vs = (e: Entry) => `${e.g.pts > e.g.oppPts ? 'Won' : 'Lost'} vs ${name(e.g.opp)}, ${f2(e.g.oppPts)}`;
  const wonVs = (e: Entry) => `Won vs ${name(e.g.opp)}, ${f2(e.g.oppPts)}`;
  const wk = (e: Entry) => when(e.g);

  const lists: RecordList[] = [
    { group: 'Single game', title: 'Most points', rows: pick(oneWeek, e => e.g.pts, true, vs, e => f2(e.g.pts), wk) },
    { group: 'Single game', title: 'Fewest points', rows: pick(oneWeek, e => e.g.pts, false, vs, e => f2(e.g.pts), wk) },
    { group: 'Single game', title: 'Highest combined', rows: pick(wins, e => e.g.pts + e.g.oppPts, true, wonVs, e => f2(e.g.pts + e.g.oppPts), wk) },
    { group: 'Single game', title: 'Lowest combined', rows: pick(wins, e => e.g.pts + e.g.oppPts, false, wonVs, e => f2(e.g.pts + e.g.oppPts), wk) },
    { group: 'Single game', title: 'Biggest blowout', rows: pick(wins, e => e.g.pts - e.g.oppPts, true, e => `${f2(e.g.pts)} to ${f2(e.g.oppPts)} vs ${name(e.g.opp)}`, e => f2(e.g.pts - e.g.oppPts), wk) },
    { group: 'Single game', title: 'Narrowest win', rows: pick(wins, e => e.g.pts - e.g.oppPts, false, e => `${f2(e.g.pts)} to ${f2(e.g.oppPts)} vs ${name(e.g.opp)}`, e => f2(e.g.pts - e.g.oppPts), wk) },
  ];

  // Season and career totals (regular season only; seasons still in progress are left out of season records).
  const seasonTotals: Array<{ id: string; season: string; w: number; pts: number }> = [];
  const career = new Map<string, { w: number; pts: number; seasons: Set<string> }>();
  for (const { id, g } of entries) {
    if (g.playoff) continue;
    const c = career.get(id) ?? { w: 0, pts: 0, seasons: new Set<string>() };
    c.pts += g.pts;
    if (g.pts > g.oppPts) c.w += 1;
    c.seasons.add(g.season);
    career.set(id, c);
    if (!decided.has(g.season)) continue;
    let s = seasonTotals.find(x => x.id === id && x.season === g.season);
    if (!s) seasonTotals.push((s = { id, season: g.season, w: 0, pts: 0 }));
    s.pts += g.pts;
    if (g.pts > g.oppPts) s.w += 1;
  }
  const top = <T,>(list: T[], score: (t: T) => number) => [...list].sort((a, b) => score(b) - score(a)).slice(0, TOP);
  lists.push(
    { group: 'Season', title: 'Most points in a season', rows: top(seasonTotals, s => s.pts).map(s => ({ teamId: s.id, detail: `${s.w} wins that season`, value: f2(s.pts), when: s.season })) },
    { group: 'Season', title: 'Most wins in a season', rows: top(seasonTotals, s => s.w * 10000 + s.pts).map(s => ({ teamId: s.id, detail: `${f2(s.pts)} points`, value: String(s.w), when: s.season })) },
  );
  const careers = [...career].map(([id, c]) => ({ id, ...c }));
  const span = (c: { seasons: Set<string> }) => `${c.seasons.size} season${c.seasons.size === 1 ? '' : 's'}`;
  lists.push(
    { group: 'Career', title: 'Most career wins', rows: top(careers, c => c.w * 100000 + c.pts).map(c => ({ teamId: c.id, detail: `${f2(c.pts)} points`, value: String(c.w), when: span(c) })) },
    { group: 'Career', title: 'Most career points', rows: top(careers, c => c.pts).map(c => ({ teamId: c.id, detail: `${c.w} wins`, value: f2(c.pts), when: span(c) })) },
  );

  // Playoffs
  const po = entries.filter(e => e.g.playoff);
  const poWins = new Map<string, number>();
  for (const e of po) if (e.g.pts > e.g.oppPts) poWins.set(e.id, (poWins.get(e.id) ?? 0) + 1);
  const titles = new Map<string, string[]>();
  for (const [season, m] of data.finishes) for (const [id, place] of m) if (place === 1 && teams.has(id)) titles.set(id, [...(titles.get(id) ?? []), season]);
  lists.push(
    { group: 'Playoffs', title: 'Most playoff wins', rows: top([...poWins], ([, n]) => n).map(([id, n]) => ({ teamId: id, detail: `${po.filter(e => e.id === id).length} playoff games`, value: String(n), when: 'All seasons' })) },
    { group: 'Playoffs', title: 'Most championships', rows: top([...titles], ([, s]) => s.length).map(([id, s]) => ({ teamId: id, detail: 'Winners bracket champion', value: String(s.length), when: [...s].sort().join(', ') })) },
    { group: 'Playoffs', title: 'Highest playoff score', rows: pick(oneWeek.filter(e => e.g.playoff), e => e.g.pts, true, vs, e => f2(e.g.pts), wk) },
  );

  // Streaks, running through playoffs and across seasons.
  const streaks = (win: boolean) => {
    const out: Array<{ id: string; n: number; from: Game; to: Game }> = [];
    for (const [id, games] of data.byTeam) {
      if (!teams.has(id)) continue;
      let run: Game[] = [];
      let best: Game[] = [];
      for (const g of played(games).sort(order)) {
        if (win ? g.pts > g.oppPts : g.pts < g.oppPts) { run.push(g); if (run.length > best.length) best = [...run]; } else run = [];
      }
      if (best.length) out.push({ id, n: best.length, from: best[0], to: best[best.length - 1] });
    }
    return top(out, s => s.n * 1000 - Number(s.to.season)).map(s => ({ teamId: s.id, detail: `${when(s.from)} to ${when(s.to)}`, value: String(s.n), when: `${s.n} games` }));
  };
  lists.push({ group: 'Streaks & droughts', title: 'Longest win streak', rows: streaks(true) }, { group: 'Streaks & droughts', title: 'Longest losing streak', rows: streaks(false) });

  // All-time standings
  const standings: StandingRow[] = [...teams.values()].map(team => {
    const games = played(data.byTeam.get(team.id) ?? []);
    const reg = games.filter(g => !g.playoff);
    const pg = games.filter(g => g.playoff);
    const place = (n: number) => [...data.finishes.values()].filter(m => m.get(team.id) === n).length;
    // Sleeper's official regular-season record when we have it; the weekly scores are the fallback.
    const off = official.get(team.id);
    const w = off ? off.w : reg.filter(g => g.pts > g.oppPts).length;
    const l = off ? off.l : reg.filter(g => g.pts < g.oppPts).length;
    return {
      team, w, l, pct: w + l ? w / (w + l) : 0,
      playoffs: new Set(pg.map(g => g.season)).size,
      pw: pg.filter(g => g.pts > g.oppPts).length, pl: pg.filter(g => g.pts < g.oppPts).length,
      first: place(1), second: place(2), third: place(3),
    };
  }).sort((a, b) => b.pct - a.pct || b.w - a.w);

  return { standings, lists: lists.filter(l => l.rows.length > 0) };
}
