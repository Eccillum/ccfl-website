// Sample numbers from the design boards. The contract rules engine is not built yet, so every cap page
// shows these with a visible "sample data" note instead of pretending to be live.
export const LEAGUE_CAP = 200;

export type Contract = { id: string; name: string; pos: string; age: number; hit26: number; hit27: number; years: number; guaranteed: number; status?: string };

export const SAMPLE_ROSTER: Contract[] = [
  { id: 'cam-okafor', name: 'Cam Okafor', pos: 'QB', age: 29, hit26: 24.0, hit27: 24.0, years: 3, guaranteed: 48.0 },
  { id: 'jamal-ridley', name: 'Jamal Ridley', pos: 'RB', age: 26, hit26: 17.5, hit27: 15.0, years: 2, guaranteed: 22.0, status: 'In trade review' },
  { id: 'terrell-voss', name: 'Terrell Voss', pos: 'WR', age: 27, hit26: 19.0, hit27: 0, years: 0, guaranteed: 0, status: 'Expiring' },
  { id: 'owen-pratt', name: 'Owen Pratt', pos: 'TE', age: 30, hit26: 9.0, hit27: 9.0, years: 2, guaranteed: 9.0, status: 'IR · 75%' },
  { id: 'devon-pike', name: 'Devon Pike', pos: 'WR', age: 28, hit26: 6.0, hit27: 12.0, years: 2, guaranteed: 6.0, status: 'Suspended · 50%' },
  { id: 'kai-brennan', name: 'Kai Brennan', pos: 'WR', age: 21, hit26: 0.25, hit27: 9.0, years: 4, guaranteed: 9.0, status: 'Taxi' },
];

export const money = (n: number) => `$${n.toFixed(1)}M`;
export const CAP_USED = 184.5;
