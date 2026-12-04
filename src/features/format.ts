import { winPct, type Team } from '../lib/league';

/** Win percentage as ".667". */
export const pct = (t: Pick<Team, 'wins' | 'losses' | 'ties'>) => winPct(t).toFixed(3).replace(/^0/, '');
