export const capGrid = (cols = 4) => ({ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: `repeat(${cols}, minmax(0,1fr))` }, gap: 1.5 });
