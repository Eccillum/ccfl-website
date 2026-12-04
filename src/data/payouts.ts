/** League money, set by the commissioners. Seasons not listed use `DEFAULT_PAYOUTS`. */
export type Payouts = { first: number; second: number; third: number; weeklyHigh: number; dues: number };

export const DEFAULT_PAYOUTS: Payouts = { first: 550, second: 200, third: 75, weeklyHigh: 15, dues: 100 };

export const PAYOUTS: Readonly<Record<string, Payouts>> = {
  '2026': { first: 600, second: 225, third: 115, weeklyHigh: 20, dues: 100 },
};

export const payoutsFor = (season: string): Payouts => PAYOUTS[season] ?? DEFAULT_PAYOUTS;
