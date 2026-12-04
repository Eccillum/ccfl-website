import { color } from '../../theme/tokens';

// Each NFL team's colors, tuned to read on the site's dark background: the brighter team color for the letters and
// the other one for the hard offset shadow, so a player's name looks like his team's jersey.
const TEAMS: Record<string, [text: string, shadow: string]> = {
  ARI: ['#FFB612', '#97233F'], ATL: ['#E8334A', '#A5ACAF'], BAL: ['#9B7BD8', '#C9A02C'], BUF: ['#3B82E0', '#C60C30'],
  CAR: ['#00A9E0', '#A5ACAF'], CHI: ['#F26A24', '#3B5BA5'], CIN: ['#FB4F14', '#FFFFFF'], CLE: ['#FF6A13', '#7B4A2E'],
  DAL: ['#B0B7BC', '#2A4D9B'], DEN: ['#FB4F14', '#2F5AA8'], DET: ['#3FA0E0', '#B0B7BC'], GB: ['#FFB612', '#2E7D5B'],
  HOU: ['#E0334C', '#3B5B8C'], IND: ['#FFFFFF', '#2F6FD4'], JAX: ['#D7A22A', '#1B8A98'], KC: ['#E31837', '#FFB612'],
  LAC: ['#FFC20E', '#0080C6'], LAR: ['#FFD100', '#3A64C8'], LV: ['#C4C9CC', '#5A5D60'], MIA: ['#00C2C7', '#FC4C02'],
  MIN: ['#FFC62F', '#6F3FB5'], NE: ['#E0334C', '#3B5BA5'], NO: ['#D3BC8D', '#6B5B3A'], NYG: ['#3B6FD4', '#A71930'],
  NYJ: ['#2FA37A', '#C8D0D4'], PHI: ['#2FA89A', '#A5ACAF'], PIT: ['#FFB612', '#6B6F73'], SEA: ['#6BC72E', '#4A6FA5'],
  SF: ['#E0334C', '#C9A227'], TB: ['#E8412F', '#8D9296'], TEN: ['#4B92DB', '#C8102E'], WAS: ['#FFB612', '#9A2A3A'],
};

/** Sleeper abbreviations that differ from the usual ones. */
const ALIAS: Record<string, string> = { JAC: 'JAX', LA: 'LAR', WSH: 'WAS', ARZ: 'ARI', OAK: 'LV', SD: 'LAC', STL: 'LAR' };

/** Style for a player's name in his NFL team's colors. Returns nothing for a free agent, so the site's default shows. */
export function nflNameStyle(team: string | null | undefined, step = 3) {
  const key = team ? (ALIAS[team.toUpperCase()] ?? team.toUpperCase()) : '';
  const t = TEAMS[key];
  if (!t) return {};
  return { color: t[0], textShadow: `${step}px ${step}px 0 ${t[1]}, ${step * 2}px ${step * 2}px 0 ${color.black}` };
}
