import Box from '@mui/material/Box';
import { color } from '../../theme/tokens';
import type { SortKey } from './useContractSort';

const LABEL: Record<SortKey, string> = { perYear: 'Per year', yearsLeft: 'Years left', total: 'Total', guaranteed: 'Guaranteed', hit: 'Cap hit' };

/** The sort buttons that sit above a list of contracts. */
export function SortBar({ sort, toggle, keys = ['perYear', 'yearsLeft', 'total', 'guaranteed', 'hit'] }: { sort: { key: SortKey; dir: 'asc' | 'desc' } | null; toggle: (k: SortKey) => void; keys?: SortKey[] }) {
  return (
    <Box role="group" aria-label="Sort contracts" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap', mb: 1.25 }}>
      <Box sx={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.12em', color: color.muted, textTransform: 'uppercase', mr: 0.5 }}>Sort by</Box>
      {keys.map(k => {
        const on = sort?.key === k;
        return (
          <Box
            key={k}
            component="button"
            type="button"
            onClick={() => toggle(k)}
            aria-pressed={on}
            aria-label={`Sort by ${LABEL[k]}${on ? (sort!.dir === 'desc' ? ', high to low' : ', low to high') : ''}`}
            sx={{
              all: 'unset', cursor: 'pointer', fontSize: 12, fontWeight: 800, px: 1.25, py: '4px', borderRadius: 99,
              border: `1.5px solid ${on ? color.cream : color.line}`, color: on ? color.cream : color.muted, background: on ? color.card2 : 'transparent',
              '&:hover': { color: color.cream }, '&:focus-visible': { outline: `2px solid ${color.cream}`, outlineOffset: 2 },
            }}
          >
            {LABEL[k]}{on ? (sort!.dir === 'desc' ? ' ↓' : ' ↑') : ''}
          </Box>
        );
      })}
    </Box>
  );
}
