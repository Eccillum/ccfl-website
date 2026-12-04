CCFL Dynasty Website (React + TS + MUI + Google Cloud)

Overview
- React + TypeScript app scaffolded with Vite
- Material UI v7.3.1
- Routing via react-router-dom
- Auth with Firebase Authentication (Google sign-in)
- Pages: Home, News, Teams, Drafts, Records, Rules, History, Admin (commissioner)

Development
1) Install deps
   npm install
2) Run dev server
   npm run dev
3) Build
   npm run build

Auth (Firebase)
- Create a Firebase project and a Web App in Google Cloud Console (Firebase).
- Copy API Key, Auth Domain, Project ID, and App ID into .env using .env.example as a guide.
- Update VITE_COMMISSIONERS with comma-separated emails that should access the Admin route.

Commissioner access
- Any signed-in Google account whose email appears in VITE_COMMISSIONERS gains Admin access.

Deploying
- Static hosting: Firebase Hosting, Cloud Run, Vercel, or Netlify
- API/data (future): Cloud Functions/Run + Firestore

Sleeper API Integration
- The app includes a service for fetching live league, user, and roster data from Sleeper.
- Configure your Sleeper league ID in `src/pages/Home.tsx` (replace `YOUR_LEAGUE_ID`).
- Example usage is shown on the Home page; you can use the same hook (`useSleeperLeague`) in other pages.

To customize:
1. Find your Sleeper league ID (from the Sleeper website URL or app).
2. Edit `src/pages/Home.tsx` and set `LEAGUE_ID` to your actual league ID.
3. Extend `src/services/sleeperApi.ts` and `src/hooks/useSleeperLeague.ts` for more endpoints (matchups, drafts, etc).

Environment Variables
- Store sensitive/configurable info in `.env` (never commit secrets to public repos).
- Example: Sleeper league ID
  - Create `.env` in the project root:
    VITE_SLEEPER_LEAGUE_ID=your_league_id_here
- Access in code via `import.meta.env.VITE_SLEEPER_LEAGUE_ID`.
  