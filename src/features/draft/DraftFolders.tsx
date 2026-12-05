import Box from '@mui/material/Box';
import { color, font } from '../../theme/tokens';

const FOLDER = 'polygon(0 24%, 9% 24%, 15% 0, 62% 0, 68% 24%, 100% 24%, 100% 100%, 0 100%)';

/** Draft Home plus one folder per season, newest first. */
export default function DraftFolders({ value, seasons, onChange }: { value: string; seasons: readonly string[]; onChange: (v: string) => void }) {
  const items = [{ key: 'home', label: 'Draft Home' }, ...[...seasons].reverse().map(s => ({ key: s, label: s }))];
  return (
    <Box role="tablist" aria-label="Draft folders" sx={{ display: 'flex', gap: 1, overflowX: 'auto', py: 1, justifyContent: { md: 'center' } }}>
      {items.map(i => {
        const active = value === i.key;
        return (
          <Box
            key={i.key} component="button" type="button" role="tab" aria-selected={active} onClick={() => onChange(i.key)}
            sx={{
              all: 'unset', cursor: 'pointer', flex: 'none', boxSizing: 'border-box', width: i.key === 'home' ? 92 : 96, height: 62, pt: '20px', textAlign: 'center',
              clipPath: FOLDER, background: active ? color.ground : color.card2, color: active ? color.green : color.muted, border: 0,
              fontFamily: font.display, fontSize: i.key === 'home' ? 13 : 20, lineHeight: 1.05, display: 'grid', placeItems: 'center',
              '&:hover': { background: active ? color.ground : color.row, color: active ? color.green : color.cream },
              '&:focus-visible': { outline: `2px solid ${color.cream}`, outlineOffset: -2 },
            }}
          >
            <span>{i.label}</span>
          </Box>
        );
      })}
    </Box>
  );
}
