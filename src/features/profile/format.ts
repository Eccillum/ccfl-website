export const ordinal = (n: number) => {
  const v = n % 100;
  return `${n}${['th', 'st', 'nd', 'rd'][(v - 20) % 10] ?? ['th', 'st', 'nd', 'rd'][v] ?? 'th'}`;
};
export const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const grid = (cols: number) => ({ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: `repeat(${cols}, minmax(0,1fr))` }, gap: 1.5 });
