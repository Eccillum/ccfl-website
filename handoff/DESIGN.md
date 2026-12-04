# CCFL redesign handoff (for Claude Code)

Goal: rebuild ccfl.football (Next.js, repo Eccillum/Newton) in the dark "440-inspired" style shown in `boards/`.
The `boards/*.dc.html` files are static design mockups (inline styles, sample data). Treat them as visual reference, not production code. Recreate them as React components.

## Design tokens
- Ground #121316 · shell panel #2C2F38 · card #1A1C22 · card2 #22252D · row #262932 · line #3A3D46
- Cream #F4E9D2 (text and all outlines, 2.5px) · muted #9aa0ad
- Accents: red #E0383E, blue #3E6FD1, gold #FFC93C, green #3DDC97
- Fonts: Lilita One (display, offset text-shadow `3px 3px 0 <accent>, 6px 6px 0 #000`), DM Sans (body), Kaushan Script (trophy names), JetBrains Mono (ids)
- Cards: 2.5px cream border, 24px radius, `5px 5px 0 #000` shadow. Pages sit in a big rounded shell (#2C2F38, 44px radius). Section titles = Lilita text between dashed lines.
- Nav (6 pills): Profiles, Standings, Champs, Updates, Draft, Records. Other pages live on the Home menu grid and the footer.

## Page map (board file -> route)
Home, Standings, Champions, Updates, Draft, Records, Rivalry, Medals, Constitution, TrophyRoom, Players (profile), History.
Commissioner: AdminDashboard, AdminTeamMedia, AdminLeagueManager, AdminNews, AdminMediaLibrary, AdminAwards, AdminLineupPoints, AdminBracket, AdminMatchups, AdminFranchiseData, AdminJsonViewer, AdminUsers.
Cap and contracts: CapCommissioner, Trades, Negotiation, ContractView, OpeningContracts, RookieView, TeamOverview.
Removed on purpose: Bonus page, standalone Power Lines page (Power Lines is a section on Home), Franchises strip.
Bank on profiles shows only Playoffs, High Score, Dues paid (no weekly bonus, squid game, draftkings, dot pot).

## Data that is placeholder in the mockups
Champions by year, medal winners and managers, rivalry names/trophies/series records, records lists, power-line ranks, draft picks, all-time/career/playoff/bank figures, season history. Only the 12 teams, 2026 records/seeds, week 13 scores and Atlanta PF/PA are real.

## Teams (12)
SulsDaddy 11-1, 9-1-Won 8-4, RPO 8-4, Arkansaw's 7-5, Fragile Italian 7-5, cjsnavy13 7-5, PCP 7-5, YaboiLucky 4-8, Atlanta Colts 4-8, Casting Couch 3-9, TDE 3-9, Gibby's Gridiron Gang 3-9. Avatars in `avatars/` (SVG, 128x128 tiles). Mockups reference them by /_blob ids, so import from the SVG files.

## Suggested approach
1. Put this folder in the repo (e.g. /design). 2. Ask Claude Code to build a shared theme + layout (shell, header, footer, card, pill, section title) first. 3. Then port one page at a time, wiring to the existing Sleeper data. 4. Open the live canvas for visual comparison: https://claude.ai/artifact/HE8tp4KtHu9p9iS1sns8qe
`generator_kit.py` is the Python helper that produced the mockups; useful only to see component markup.
