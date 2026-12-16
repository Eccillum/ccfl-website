/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  /** Comma-separated commissioner emails (bootstrap allowlist). */
  readonly VITE_COMMISSIONERS?: string;
  /** Override the current-season Sleeper league id. */
  readonly VITE_SLEEPER_LEAGUE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** SHA-256 of each bootstrap commissioner email, filled in by vite.config.ts. */
declare const __COMMISSIONER_HASHES__: string[];
