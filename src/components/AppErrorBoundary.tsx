import { Component, type ReactNode } from 'react';

/** Catches a crashed page so the site never goes blank; offers a reload (a stale tab after a deploy is the usual cause). */
export default class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error(error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div style={{ maxWidth: 420, margin: '20vh auto', padding: 24, textAlign: 'center', fontFamily: 'system-ui, sans-serif', color: '#F4EFE3' }}>
        <h2 style={{ margin: '0 0 8px' }}>Something went wrong</h2>
        <p style={{ opacity: 0.7, margin: '0 0 16px' }}>The site was probably updated while this tab was open. Reloading fixes it.</p>
        <button type="button" onClick={() => window.location.reload()} style={{ font: 'inherit', fontWeight: 700, padding: '10px 18px', borderRadius: 999, border: 0, background: '#FFC93C', color: '#0E0E10', cursor: 'pointer' }}>Reload</button>
      </div>
    );
  }
}
