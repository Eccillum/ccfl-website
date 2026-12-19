// The 12 active CCFL franchises. Matching to Sleeper is by user id, which is stable across seasons
// even when a manager renames their team.

export type Conference = 'AFC' | 'NFC';

export type Franchise = {
  /** URL slug, also the avatar file name. */
  id: string;
  name: string;
  short: string;
  conference: Conference;
  sleeperUserId?: string;
};

export const FRANCHISES: readonly Franchise[] = [
  { id: 'sulsdaddy', name: 'SulsDaddy', short: 'SulsDaddy', conference: 'NFC', sleeperUserId: '467205135324409856' },
  { id: '9-1-won', name: '9-1-Won', short: '9-1-Won', conference: 'AFC', sleeperUserId: '734566923295162368' },
  { id: 'rpo-run-power-only', name: 'RPO - Run Power Only', short: 'RPO', conference: 'AFC', sleeperUserId: '606661813567819776' },
  { id: 'arkansaws', name: "Arkansaw'sBigBootyDILF's", short: "Arkansaw's", conference: 'AFC', sleeperUserId: '734571147437457408' },
  { id: 'fragile-italian-for-49ers', name: 'Fragile italian for 49ers', short: 'Fragile Italian', conference: 'NFC', sleeperUserId: '868041815968903168' },
  { id: 'cjsnavy13', name: 'cjsnavy13', short: 'cjsnavy13', conference: 'NFC', sleeperUserId: '1393494036865642496' },
  { id: 'pcp', name: 'PCP', short: 'PCP', conference: 'AFC', sleeperUserId: '952304707043688448' },
  { id: 'yaboilucky', name: 'YaboiLucky', short: 'YaboiLucky', conference: 'NFC', sleeperUserId: '985042902814420992' },
  { id: 'atlanta-colts', name: 'Atlanta Colts', short: 'Atlanta Colts', conference: 'NFC', sleeperUserId: '861390661734211584' },
  { id: 'casting-couch', name: 'Casting Couch', short: 'Casting Couch', conference: 'NFC', sleeperUserId: '957825563433951232' },
  { id: 'tde', name: 'TDE', short: 'TDE', conference: 'AFC', sleeperUserId: '867975779705896960' },
  { id: 'gibbys-gridiron-gang', name: "Gibby's Gridiron Gang", short: "Gibby's Gang", conference: 'AFC', sleeperUserId: '867808333288128512' },
];

// Illustrations are bundled; slugs without a file (retired teams) fall back to the Sleeper avatar.
const avatarModules = import.meta.glob<string>('../assets/avatars/*.{svg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const AVATARS: Record<string, string> = Object.fromEntries(
  Object.entries(avatarModules).map(([path, url]) => [path.split('/').pop()!.replace(/\.(svg|webp)$/, ''), url]),
);

export const normalizeName = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const byUserId = new Map(FRANCHISES.filter(f => f.sleeperUserId).map(f => [f.sleeperUserId!, f]));
const byName = new Map(
  FRANCHISES.flatMap(f => [[normalizeName(f.name), f] as const, [normalizeName(f.short), f] as const]),
);

export function findFranchise(userId?: string | null, teamName?: string): Franchise | undefined {
  return (userId ? byUserId.get(userId) : undefined) ?? (teamName ? byName.get(normalizeName(teamName)) : undefined);
}

export function franchiseById(id: string): Franchise | undefined {
  return FRANCHISES.find(f => f.id === id);
}

/** Logo and portrait the commissioner uploaded to replace a team's bundled art (loaded from Firestore at start-up). */
export type ArtOverride = { logo?: string; portrait?: string };
let overrides: Record<string, ArtOverride> = {};
export function setArtOverrides(next: Record<string, ArtOverride>) {
  overrides = next;
}

/** Logo for a franchise slug: the uploaded one if there is one, else the bundled illustration (or any slug with a matching file). */
export function franchiseAvatar(slug: string): string | undefined {
  return overrides[slug]?.logo ?? AVATARS[slug];
}

/** Big spots (profile card, champion card) can use a fuller portrait: `<slug>-large` next to the small face. */
export function largeAvatar(url?: string): string | undefined {
  if (!url) return url;
  const uploaded = Object.values(overrides).find(o => o.logo === url);
  if (uploaded) return uploaded.portrait ?? url;
  const slug = Object.keys(AVATARS).find(k => AVATARS[k] === url);
  return (slug && (overrides[slug]?.portrait ?? AVATARS[`${slug}-large`])) || url;
}
