import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';
import { color, outline, smallShadow } from '../theme/tokens';
import { Icon, type IconName } from './Icon';

type TileProps = { label: string; icon: IconName; to: string; isNew?: boolean; sub?: string };

/** Menu-grid tile: icon over label, lifts on hover. */
export function Tile({ label, icon, to, isNew, sub }: TileProps) {
  return (
    <Box
      component={RouterLink}
      to={to}
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.25,
        background: color.card,
        border: outline,
        borderRadius: '22px',
        px: 1.25,
        pt: 2.75,
        pb: 2,
        minHeight: 112,
        boxShadow: smallShadow,
        transition: 'transform .15s, border-color .15s',
        '&:hover': { transform: 'translateY(-3px)', borderColor: color.gold },
      }}
    >
      {isNew && (
        <Box
          component="span"
          sx={{
            position: 'absolute',
            top: 10,
            right: '-6px',
            background: color.gold,
            color: color.ground,
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: '0.12em',
            py: '3px',
            pl: '10px',
            pr: '14px',
            clipPath: 'polygon(0 0,100% 0,88% 50%,100% 100%,0 100%)',
          }}
        >
          NEW
        </Box>
      )}
      <Icon name={icon} />
      <Box sx={{ fontWeight: 800, fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', textAlign: 'center' }}>{label}</Box>
      {sub && <Box sx={{ fontSize: 12, color: color.muted, textAlign: 'center', lineHeight: 1.35, fontWeight: 500 }}>{sub}</Box>}
    </Box>
  );
}
