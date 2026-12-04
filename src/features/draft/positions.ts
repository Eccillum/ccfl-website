import { color } from '../../theme/tokens';

export const POSITIONS = ['QB', 'RB', 'WR', 'TE'] as const;
export type PositionFilter = 'All' | (typeof POSITIONS)[number];

export const POS_COLOR: Record<string, string> = { QB: color.red, RB: color.blue, WR: color.green, TE: '#FF9F43' };

export const playerName = (m: { first_name?: string; last_name?: string }) => ({ first: m.first_name ?? '', last: m.last_name ?? '' });

