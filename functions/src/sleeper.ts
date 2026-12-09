import { getFirestore } from 'firebase-admin/firestore';
import { LATEST_SEASON, SEASONS, leagueIdForSeason } from '../../src/data/leagues';
import { mergeConfig } from '../../src/lib/cap/config';
import type { CapConfig } from '../../src/lib/cap/engine';
import { accuracyRatio, seasonAccuracy, type Accuracy } from '../../src/lib/cap/lineup';
import { aggregateHistory } from '../../src/lib/cap/history';
import { buildMarketPlayers, type MarketDoc, type RosteredPlayer, type TeamHistory } from '../../src/lib/cap/market';
import type { SleeperMatchup, SleeperPlayer, SleeperRoster, SleeperState } from '../../src/lib/sleeper/types';

const BASE = 'https://api.sleeper.app/v1';
const POSITIONS = new Set(['QB', 'RB', 'WR', 'TE', 'K', 'DEF']);

export async function sget<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`Sleeper ${res.status}: ${path}`);
  return (await res.json()) as T;
}

export async function loadConfig(): Promise<CapConfig> {
  const snap = await getFirestore().collection('capConfig').doc('current').get();
  return mergeConfig(snap.exists ? (snap.data() as Partial<CapConfig>) : undefined);
}

export async function currentLeague() {
  const state = await sget<SleeperState>('/state/nfl');
  const season = leagueIdForSeason(state.season) ? state.season : LATEST_SEASON;
  return { season, leagueId: leagueIdForSeason(season)! };
}

/** Rebuilds the market snapshot from public Sleeper data and saves it. */
export async function refreshMarket(): Promise<MarketDoc> {
  const cfg = await loadConfig();
  const { season, leagueId } = await currentLeague();
  const [rosters, players] = await Promise.all([sget<SleeperRoster[]>(`/league/${leagueId}/rosters`), sget<Record<string, SleeperPlayer>>('/players/nfl')]);

  const ids = new Set(rosters.flatMap(r => [...(r.players ?? []), ...(r.reserve ?? []), ...(r.taxi ?? [])]));
  const rostered: RosteredPlayer[] = [...ids].flatMap(id => {
    const p = players[id];
    if (!p?.position || !POSITIONS.has(p.position)) return [];
    return [{ id, name: p.full_name ?? `${p.first_name} ${p.last_name}`, position: p.position as RosteredPlayer['position'], age: p.age, yearsExp: p.years_exp, injury: p.injury_status, nflTeam: p.team }];
  });

  // The last N seasons, most recent first, 17 weeks each. The season in progress counts, scaled by games played.
  const seasons = SEASONS.slice(-cfg.opening.weights.length).reverse();
  const weeks = await Promise.all(
    seasons.map(s => Promise.all(Array.from({ length: 17 }, (_, i) => sget<SleeperMatchup[]>(`/league/${leagueIdForSeason(s)}/matchups/${i + 1}`).catch(() => undefined)))),
  );
  const { points, usage, games } = aggregateHistory(weeks);

  // Each franchise's record and titles across every season, matched by Sleeper owner.
  const ownerToRoster = new Map(rosters.flatMap(r => (r.owner_id ? [[r.owner_id, r.roster_id] as [string, number]] : [])));
  const teams: Record<string, TeamHistory> = Object.fromEntries(rosters.map(r => [String(r.roster_id), { wins: 0, losses: 0, ties: 0, seasons: 0, titles: 0, runnerUps: 0, playoffs: 0 }]));
  const slots = (await sget<{ roster_positions?: string[] }>(`/league/${leagueId}`)).roster_positions ?? [];
  const positions: Record<string, string> = Object.fromEntries(Object.entries(players).flatMap(([id, p]) => (p.position ? [[id, p.position]] : [])));
  const acc = new Map<string, Accuracy>();
  await Promise.all(SEASONS.map(async s => {
    const id = leagueIdForSeason(s)!;
    const [rs, bracket] = await Promise.all([
      sget<SleeperRoster[]>(`/league/${id}/rosters`).catch(() => [] as SleeperRoster[]),
      sget<Array<{ p?: number; w?: number | null; l?: number | null }>>(`/league/${id}/winners_bracket`).catch(() => []),
    ]);
    const rosterOf = new Map(rs.map(r => [r.roster_id, r.owner_id]));
    const current = (seasonRoster?: number) => { const o = seasonRoster === undefined ? undefined : rosterOf.get(seasonRoster); return o ? teams[String(ownerToRoster.get(o))] : undefined; };
    for (const r of rs) {
      const t = current(r.roster_id);
      if (!t) continue;
      const st = r.settings as Record<string, number | undefined>;
      const si = seasons.indexOf(s);
      const a = si >= 0 ? seasonAccuracy(weeks[si], positions, slots).get(r.roster_id) : undefined;
      if (a) { const key = String(ownerToRoster.get(r.owner_id ?? '')); const sum = acc.get(key) ?? { actual: 0, optimal: 0 }; sum.actual += a.actual; sum.optimal += a.optimal; acc.set(key, sum); }
      t.wins += st.wins ?? 0; t.losses += st.losses ?? 0; t.ties += st.ties ?? 0; t.seasons += 1;
    }
    const inBracket = new Set<number>();
    for (const m of bracket) { if (typeof m.w === 'number') inBracket.add(m.w); if (typeof m.l === 'number') inBracket.add(m.l); }
    for (const rid of inBracket) { const t = current(rid); if (t) t.playoffs = (t.playoffs ?? 0) + 1; }
    const final = bracket.find(m => m.p === 1);
    if (final?.w != null) { const t = current(final.w); if (t) t.titles += 1; }
    if (final?.l != null) { const t = current(final.l); if (t) t.runnerUps += 1; }
  }));

  for (const [key, a] of acc) { const r = accuracyRatio(a); if (r !== null && teams[key]) teams[key].accuracy = Math.round(r * 1000) / 1000; }

  const doc: MarketDoc = { season: Number(season), leagueId, updatedAt: Date.now(), seasons, teams, players: buildMarketPlayers(rostered, points, usage, games, seasons.length, cfg) };
  const col = getFirestore().collection('capMarket');
  await col.doc('current').set(doc);
  // Managers read this copy: the same production data with every price removed.
  const publicPlayers = Object.fromEntries(Object.entries(doc.players).map(([id, p]) => [id, { ...p, salary: 0 }]));
  await col.doc('public').set({ ...doc, players: publicPlayers });
  return doc;
}
