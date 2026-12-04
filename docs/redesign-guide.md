# Redesign porting guide

The site is a Vite + React 19 + TypeScript + MUI 7 app. The redesign comes from `handoff/` (read `handoff/DESIGN.md`
first). `handoff/boards/*.dc.html` are static mockups with inline styles and **sample data**. Treat them as visual
reference and recreate them as React components. `handoff/generator_kit.py` shows the component markup the mockups use.

## Where things live

| Area | Path |
|---|---|
| Design tokens (colors, fonts, shadows) | `src/theme/tokens.ts` |
| Shared UI kit (import everything from `../ui`) | `src/ui/` |
| Page frame: header, nav, footer (public) | `src/components/SiteLayout.tsx` |
| Admin frame | `src/components/AdminLayout.tsx` |
| Routes (already wired, lazy-loaded) | `src/App.tsx` |
| Pages: **one default export per file** | `src/pages/*.tsx`, `src/pages/cap/*.tsx`, `src/pages/admin/*.tsx` |
| Sleeper data hooks | `src/hooks/useSleeper.ts` |
| Team/standings derivation | `src/lib/league.ts` (`Team`, `groupByDivision`, `sortedStandings`, `powerRankings`, `record`) |
| Franchise registry + bundled avatars | `src/data/franchises.ts` |
| Season -> Sleeper league id | `src/data/leagues.ts` |
| Commissioner-managed content (Firestore) | `src/hooks/useContent.ts`, `src/lib/store/collections.ts` |
| Auth | `src/auth/AuthContext.tsx` (`useAuth`) |

## UI kit (`src/ui`)

`Shell`, `Card`, `DisplayTitle`, `SectionTitle`, `PillBar`, `Pill` (router link via `to`, anchor via `href`, or button),
`NavPill`, `Tag`, `Label`, `Muted`, `Ribbon`, `Dash`, `DataRow`/`DataHead` (grid rows via `cols`), `AutoGrid`,
`TeamAvatar`, `TeamName`, `NamePill`, `Tile`, `Icon`, `LogoMark`, `Loading`, `ErrorState`, `EmptyState`,
`QueryBoundary`, `SampleNote`, `AdminPageHeader`.

The public pages render **inside** `SiteLayout`'s `Shell`, so do not add another `Shell` or a header/footer. A page
starts with its `DisplayTitle` (and `SectionTitle`s below). Admin pages start with `AdminPageHeader`.

## Rules

1. **Own only your files.** Edit/create only the page files assigned to you, plus new files under
   `src/features/<your-group>/` for page-specific components, seed data and helpers. **Do not edit** `src/ui`,
   `src/theme`, `src/lib`, `src/hooks`, `src/data`, `src/components`, `src/App.tsx`, `src/auth`, `package.json`
   (other agents are working in parallel). If you need a shared piece that is missing, build a local version in your
   feature folder and mention it in your report.
2. **Use the theme.** Style with MUI `sx` and the tokens (`color`, `font`, `outline`, `hardShadow`...). No hard-coded hex
   values that exist as tokens, no new CSS files, no inline `style` unless unavoidable. Make layouts responsive
   (`xs`/`sm`/`md` breakpoints); the mockups are desktop-only, mobile must still work.
3. **Real data first.** Team names, records, standings, scores, drafts, brackets come from Sleeper through the hooks
   (`useCurrentLeague` -> `useLeagueTeams`, `useMatchups`, `useDrafts`, `useBrackets`, `usePlayers`...). Team avatars
   come from `Team.avatarUrl`. Link team names to `/profiles/<team.id>`.
4. **Sample data stays honest.** Things Sleeper cannot know (champions by year, medals, rivalries, records lists,
   awards, news, media...) come from Firestore through `useContent(collection, seed)`. Put the mockup's sample values in
   `src/features/<group>/seed.ts` as the `seed` argument, and render `<SampleNote show={isSample} />` near that section.
   Never present sample values as real without the note. Admin pages write with `useContentMutations`.
5. **States.** Every data-backed section handles loading, error and empty (`QueryBoundary`, `Loading`, `ErrorState`,
   `EmptyState`).
6. **TypeScript strict.** No `any`. `erasableSyntaxOnly` is on (no enums, no constructor parameter properties).
   Only export components from component files (react-refresh lint rule).
7. **Accessibility.** Real headings in order, `alt`/`aria-label` on non-text content, links are links, buttons are
   buttons, visible focus is not removed.
8. **Verify.** `npx tsc -b` and `npx eslint <your files>` must be clean when you finish. The dev server is already
   running at http://localhost:5173 with hot reload; open your routes in the browser tool, take screenshots at desktop
   and a narrow width, and compare to the board. Fix visible problems before reporting. Don't start another dev server
   and don't kill the existing one.
9. **No git commands that change state** (no commit, stash, checkout, reset). Other agents' uncommitted work is in the
   same tree.

## Reporting

Finish with a short report: files created/changed, which routes to look at, what real data vs sample data each page
shows, anything you could not match to the board, and any shared-kit gaps you worked around.
