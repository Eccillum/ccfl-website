import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import TeamArtSync from './features/teamArt/TeamArtSync';
import { QueryClientProvider } from '@tanstack/react-query';
import { CssBaseline, ThemeProvider } from '@mui/material';
import theme from './theme/theme';
import { queryClient } from './lib/queryClient';
import { AuthProvider } from './auth/AuthContext';
import './index.css';
import App from './App';
import AppErrorBoundary from './components/AppErrorBoundary';

// After a deploy, an open tab can ask for a page file that no longer exists. Reload once to pick up the new version.
window.addEventListener('vite:preloadError', () => {
  if (sessionStorage.getItem('ccfl-reloaded')) return;
  sessionStorage.setItem('ccfl-reloaded', '1');
  window.location.reload();
});
window.addEventListener('load', () => setTimeout(() => sessionStorage.removeItem('ccfl-reloaded'), 10000));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <AppErrorBoundary>
              <TeamArtSync />
              <App />
            </AppErrorBoundary>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
);
