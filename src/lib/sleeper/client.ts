const BASE_URL = 'https://api.sleeper.app/v1';

export class SleeperError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'SleeperError';
    this.status = status;
  }
}

/**
 * Local preview only (stripped from the production build): open the site with ?preview=complete to see it as if the season is over
 * with a champion decided, or ?preview=off to go back to live data. The choice is remembered in this browser.
 */
type Match = { r: number; m: number; t1: unknown; t2: unknown; t1_from?: { w?: number; l?: number }; t2_from?: { w?: number; l?: number }; w: number | null; l: number | null; p?: number };
function previewOn(): boolean {
  if (!import.meta.env.DEV) return false;
  const q = new URLSearchParams(window.location.search).get('preview');
  if (q === 'complete') localStorage.setItem('ccfl-preview', 'complete');
  if (q === 'off') localStorage.removeItem('ccfl-preview');
  return localStorage.getItem('ccfl-preview') === 'complete';
}

/** Plays out every undecided bracket game, the higher listed team winning, so a champion exists. */
function finishBracket(bracket: Match[]): Match[] {
  const out = [...bracket].sort((a, b) => a.r - b.r || a.m - b.m).map(m => ({ ...m }));
  const result = new Map<number, { w: number; l: number }>();
  const side = (t: unknown, from?: { w?: number; l?: number }): number | undefined => {
    if (typeof t === 'number') return t;
    const ref = (t as { w?: number; l?: number } | null) ?? from;
    if (ref?.w !== undefined) return result.get(ref.w)?.w;
    if (ref?.l !== undefined) return result.get(ref.l)?.l;
    return undefined;
  };
  for (const m of out) {
    const a = side(m.t1, m.t1_from);
    const b = side(m.t2, m.t2_from);
    if (a === undefined || b === undefined) continue;
    m.t1 = a;
    m.t2 = b;
    if (m.w == null || m.l == null) { m.w = a; m.l = b; }
    result.set(m.m, { w: m.w, l: m.l });
  }
  return out;
}

function previewData<T>(path: string, data: T): T {
  if (path === '/state/nfl') return { ...(data as object), season_type: 'off', week: 0, display_week: 0 } as T;
  if (/^\/league\/\d+$/.test(path) && (data as { season?: string }).season === '2026') return { ...(data as object), status: 'complete' } as T;
  if (/^\/league\/1312254606092279808\/(winners|losers)_bracket$/.test(path)) return finishBracket(data as unknown as Match[]) as unknown as T;
  return data;
}

/** GET a Sleeper API path and return typed JSON. Sleeper answers `null` for unknown resources. */
export async function sleeperGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  // Fail slow requests instead of leaving a page on a spinner (the player database is large, so it gets longer).
  const timeout = AbortSignal.timeout(path.startsWith('/players') ? 60_000 : 15_000);
  const res = await fetch(`${BASE_URL}${path}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new SleeperError(`Sleeper request failed (${res.status}): ${path}`, res.status);
  const data = (await res.json()) as T | null;
  if (data === null) throw new SleeperError(`Sleeper returned nothing for ${path}`, 404);
  return previewOn() ? previewData(path, data) : data;
}

export function sleeperAvatarUrl(avatar: string | null | undefined, thumb = true): string | undefined {
  if (!avatar) return undefined;
  if (/^https?:\/\//i.test(avatar)) return avatar;
  return `https://sleepercdn.com/avatars/${thumb ? 'thumbs/' : ''}${avatar}`;
}

export function sleeperPlayerHeadshot(playerId: string): string {
  return `https://sleepercdn.com/content/nfl/players/thumb/${playerId}.jpg`;
}
