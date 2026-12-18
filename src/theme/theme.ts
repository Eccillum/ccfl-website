import { createTheme } from '@mui/material/styles';
import { color, font, outline } from './tokens';

// MUI theme tuned to the CCFL look: cream outlines on dark cards, pill controls, Lilita One display type.
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: color.gold, contrastText: color.ground },
    secondary: { main: color.green, contrastText: color.ground },
    error: { main: color.red },
    info: { main: color.blue },
    success: { main: color.green },
    warning: { main: color.gold },
    background: { default: color.ground, paper: color.card },
    text: { primary: color.cream, secondary: color.muted },
    divider: color.line,
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: font.body,
    fontSize: 14,
    h1: { fontFamily: font.display, fontWeight: 400 },
    h2: { fontFamily: font.display, fontWeight: 400 },
    h3: { fontFamily: font.display, fontWeight: 400 },
    h4: { fontFamily: font.display, fontWeight: 400 },
    h5: { fontFamily: font.display, fontWeight: 400 },
    h6: { fontFamily: font.display, fontWeight: 400 },
    button: { fontWeight: 800, letterSpacing: '0.1em' },
  },
  components: {
    MuiCssBaseline: {
      // Keyboard focus is always visible: a gold ring on anything you can tab to (pointer clicks do not show it).
      styleOverrides: {
        body: { fontFamily: font.body, backgroundColor: color.ground },
        'a:focus-visible, button:focus-visible, [role="button"]:focus-visible, summary:focus-visible, [tabindex]:focus-visible': { outline: `2px solid ${color.gold}`, outlineOffset: 2 },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, border: outline, padding: '9px 18px', fontSize: 12, textTransform: 'uppercase', '@media (pointer: coarse)': { minHeight: 44 } },
        outlined: { borderColor: color.cream, color: color.cream, '&:hover': { background: color.cream, color: color.ground, borderColor: color.cream } },
        contained: { borderColor: color.ground },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiDialog: {
      styleOverrides: { paper: { border: outline, borderRadius: 24, boxShadow: `5px 5px 0 ${color.black}` } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: color.card2,
          borderRadius: 14,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: color.line, borderWidth: 2 },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: color.cream },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: color.gold },
        },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 11 } },
    },
    MuiTooltip: { styleOverrides: { tooltip: { background: color.cream, color: color.ground, fontWeight: 700 } } },
    MuiTableCell: { styleOverrides: { root: { borderColor: color.line } } },
  },
});

export default theme;
