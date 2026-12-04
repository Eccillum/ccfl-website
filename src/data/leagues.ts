/** Sleeper league id for each CCFL season, oldest first. */
export const LEAGUE_IDS: Readonly<Record<string, string>> = {
  '2023': '978865950009221120',
  '2024': '1049231204504981504',
  '2025': '1180250156962893824',
  '2026': '1312254606092279808',
};

export const SEASONS = Object.keys(LEAGUE_IDS).sort();
export const LATEST_SEASON = SEASONS[SEASONS.length - 1];

export function leagueIdForSeason(season: string): string | undefined {
  return LEAGUE_IDS[season];
}
