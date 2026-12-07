import Box from '@mui/material/Box';
import { Link, useLocation } from 'react-router';
import { color, font } from '../../theme/tokens';

const ITEMS = [
  { to: '/contracts', title: 'My team', note: 'Your contracts' },
  { to: '/contracts/league', title: 'League cap', note: 'Every team’s room' },
  { to: '/contracts/trades', title: 'Trade builder', note: 'Can you afford it?' },
  { to: '/contracts/restructure', title: 'Restructure', note: 'Free up cap now' },
];

/** The four cap tools as raised, pressable buttons, with the current page filled in. */
export default function CapNav() {
  const { pathname } = useLocation();
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: 'repeat(4, minmax(0,1fr))' }, gap: 1.75, mt: 2, mb: 4.5 }}>
      {ITEMS.map(i => {
        const on = pathname.replace(/\/$/, '') === i.to;
        return (
          <Box key={i.to} component={Link} to={i.to} aria-current={on ? 'page' : undefined} sx={{ textDecoration: 'none', textAlign: 'center', px: 2, py: 1.1, borderRadius: '999px', cursor: 'pointer', userSelect: 'none', border: `3px solid ${color.ground}`, background: on ? color.green : color.cream, color: color.ground, boxShadow: `0 5px 0 ${color.ground}`, fontFamily: font.display, fontSize: 20, lineHeight: 1.2, textTransform: 'uppercase', transition: 'transform .1s, box-shadow .1s, background .1s', '&:hover': on ? undefined : { background: color.green, transform: 'translateY(-2px)', boxShadow: `0 7px 0 ${color.ground}` }, '&:active': { transform: 'translateY(4px)', boxShadow: `0 1px 0 ${color.ground}` }, '&:focus-visible': { outline: `3px solid ${color.gold}`, outlineOffset: 3 } }}>
            {i.title}
          </Box>
        );
      })}
    </Box>
  );
}
