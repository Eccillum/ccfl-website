const BASE_URL = 'https://api.sleeper.app/v1';

export class SleeperError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'SleeperError';
    this.status = status;
  }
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
  return data;
}

export function sleeperAvatarUrl(avatar: string | null | undefined, thumb = true): string | undefined {
  if (!avatar) return undefined;
  if (/^https?:\/\//i.test(avatar)) return avatar;
  return `https://sleepercdn.com/avatars/${thumb ? 'thumbs/' : ''}${avatar}`;
}

export function sleeperPlayerHeadshot(playerId: string): string {
  return `https://sleepercdn.com/content/nfl/players/thumb/${playerId}.jpg`;
}
