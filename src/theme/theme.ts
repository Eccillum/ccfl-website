import { createTheme } from '@mui/material/styles';

// Basic MUI theme; extend as needed
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' },
    secondary: { main: '#9c27b0' },
  },
});

export default theme;
