import type { SleeperDraftPick } from '../../lib/sleeper/types';

export const pickLabel = (p: SleeperDraftPick, perRound: number) => `${p.round}.${String(p.pick_no - (p.round - 1) * perRound).padStart(2, '0')}`;
