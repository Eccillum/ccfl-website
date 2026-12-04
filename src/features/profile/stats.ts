import type { Game } from './teamGames';

export const rankOf = (id: string, values: Map<string, number | undefined>, high = true) => {
  const mine = values.get(id);
  if (mine === undefined) return undefined;
  return [...values.values()].filter(v => v !== undefined && (high ? v > mine : v < mine)).length + 1;
};

export const played = (games: Game[]) => games.filter(g => g.pts > 0 && g.oppPts > 0);
export const avg = (games: Game[], pick: (g: Game) => number) => (games.length ? games.reduce((a, g) => a + pick(g), 0) / games.length : undefined);
export const best = (games: Game[], score: (g: Game) => number, high = true) =>
  games.reduce<Game | undefined>((b, g) => (b === undefined || (high ? score(g) > score(b) : score(g) < score(b)) ? g : b), undefined);
