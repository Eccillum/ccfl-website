# CCFL Wiki

**CCFL** is a 12-team dynasty fantasy football league run on Sleeper. This site is its home: standings and matchups, the league's history, a newsroom, the Charter, polls and surveys, and (still in testing) a salary-cap and contracts system.

This document describes the website itself: what is on every page, who can see what, and how the pieces fit together. It is written for visitors, team managers and commissioners, not developers. Live at **https://ccfl.football**. Section 3 lists everything by role, so start there if you only want to know what *you* can do.

---

## Contents

1. [The league in one minute](#1-the-league-in-one-minute)
2. [Who can see what](#2-who-can-see-what)
3. [Everything by role](#3-everything-by-role)
4. [Finding your way around](#4-finding-your-way-around)
5. [Home](#5-home)
6. [Standings](#6-standings)
7. [Headlines](#7-headlines)
8. [Managers (team profiles)](#8-managers-team-profiles)
9. [Draft (the War Room)](#9-draft-the-war-room)
10. [Records (the Record Books)](#10-records-the-record-books)
11. [Champions, Trophy Room, Medals and the Archives](#11-champions-trophy-room-medals-and-the-archives)
12. [Rivalries](#12-rivalries)
13. [Polls, Questionnaires and Petitions](#13-polls-questionnaires-and-petitions)
14. [The Constitution and the Fine Print](#14-the-constitution-and-the-fine-print)
15. [Wrapped](#15-wrapped)
16. [Install on your phone](#16-install-on-your-phone)
17. [Cap and Contracts (in testing)](#17-cap-and-contracts-in-testing)
18. [Commissioner area](#18-commissioner-area)
19. [What the site tracks, and your privacy](#19-what-the-site-tracks-and-your-privacy)
20. [The season rhythm](#20-the-season-rhythm)
21. [Glossary](#21-glossary)
22. [Questions people ask](#22-questions-people-ask)

---

## 1. The league in one minute

| | |
|---|---|
| Format | Dynasty, 12 teams, 4 divisions of 3, two conferences (AFC and NFC) |
| Regular season | Weeks 1 to 13. You play your two division rivals twice and everyone else once |
| Rivalry Week | Week 4. Every team has one permanent rival from another division |
| Playoffs | Weeks 14 to 17. Six teams, three per conference. The top seed in each conference gets a bye in Week 14 |
| Championship | Two weeks (Weeks 16 and 17), decided by combined score |
| Toilet Bowl | The lower bracket. The loser of each round advances; the loser of the final is the Toilet King |
| Draft | A linear rookie draft, in reverse order of the previous regular season, held the Saturday of Labor Day weekend |
| Free agency | $500 FAAB per team, resetting the first Monday of August |
| Money | $100 per team, a $1,200 pool. Dues and payouts are tracked in Sleeper |
| Trade deadline | The start of NFL Week 12 |

The full rules are on the Constitution page. This table is only a summary.

All live data (scores, rosters, matchups, transactions, drafts) comes from **Sleeper**. The site never asks you to enter scores or lineups.

---

## 2. Who can see what

There are four kinds of visitor.

| You are | You can |
|---|---|
| **A visitor** (not signed in) | See most of the site: Home, Standings, Headlines, Managers, Draft, Records, Champions, Trophy Room, Medals, Rivalries, History, CCFL Wrapped, the Constitution and the legal pages. Voting, answering questionnaires and signing petitions need a signed-in member account. |
| **A signed-in member** (a manager) | Everything a visitor can, plus voting in polls, answering questionnaires, signing petitions, linking Discord, setting the first name on your profile, and seeing your own team's extras. |
| **A tester** | A member who the commissioner has switched a pre-release feature on for (currently only the Cap and Contracts pages). Nobody else sees those pages. |
| **A commissioner** | Everything, plus the Commissioner area at `/admin`. |

**Signing in.** Use *Log in* in the top corner and choose *Continue with Google*, using the Google account you use for the league. If you are new, use *Request access*. A commissioner approves the request, links your account to your Sleeper team and sets your role. Until then you are a visitor.

---

## 3. Everything by role

**As a visitor (not signed in)**
- Home: reigning champion, weekly matchups with live scores, the playoff bracket and Toilet Bowl, power-rankings chart, standings preview, latest headlines, the CCFL Wrapped banner and the top-of-site banner strip.
- Standings with all-play, the Power Rating and the rating history graph, for any season.
- Headlines: every published article, filterable by category, plus finished polls and questionnaires.
- Managers: every team's profile, career and playoff stats, season history, head-to-head records and the bank.
- Draft War Room: report cards, Hits & Whiffs, Steals & Busts and every season's results.
- Records, Champions (pennant banners), Trophy Room, Medals, Rivalries and the History timeline.
- CCFL Wrapped, the season story, for any team.
- The Constitution, Terms and Privacy Policy.
- The league ticker and the Discord tab.
- Install the site to a phone Home Screen.

**As a team manager (signed in and linked to his team)**
- Everything a visitor has, plus:
- Vote in quick and official polls (once, final, and the commissioners cannot see how you voted).
- Answer questionnaires, including photo uploads, and see a to-do strip until you do.
- Sign petitions, and see who else has signed.
- Wrapped opens on your own team automatically.
- Set or change the first name shown on your profile.
- Link Discord with a one-time code.
- Opening a headline is recorded as a read; your profile shows a green dot while the site is open.
- If switched on as a tester: the Cap and Contracts pages (My Team, League cap, contract view, negotiation, restructure, trade builder, rookies and taxi, Cap Audit).

**As a commissioner**
- Everything a manager has, plus the `/admin` area:
- **Headlines**: write, edit, save as draft and publish articles with the block editor, including the feature-launch blocks.
- **Polls, Questionnaires and Petitions**: create and close them, watch results, download answers as a CSV, and open a vote when a petition reaches three signatures.
- **Users and Testers**: approve sign-ups, link accounts to teams, set roles, set first names and give testers pre-release features.
- **Reads and Engagement**: who has opened what, site traffic, and each team's participation.
- **Calendar, Banners and Rollover**: deadlines, the banner strip (dated or plain message) and the yearly new-season checklist.
- **Roadmap, Charter and League**: what is shipped and planned, the Constitution text and the connected Sleeper league.
- **Loader and Labs**: ready-made drafts, and your own pre-release switches.
- **Cap** (when switched on): every roster and contract, opening contracts, rookies, cap settings and trade review.

---

## 4. Finding your way around

- **The top bar** has the six most-used pages: Standings, Headlines, Managers, Draft, Records and Champs, plus Log in or Log out.
- **The Home page menu** is a grid of tiles for everything else: Trophy Room, Rivalries, Medals, Polls, Questionnaires and the Constitution.
- **The strip under the header** is the league ticker: the latest adds, drops and trades, one entry per team involved.
- **The banner strip** at the very top is a gold bar in large type. Usually it counts down to the next big date (for example "Draft starts in 3d 4h") and disappears when the time passes. A commissioner can also post a plain message with no date, which stays up until he turns it off.
- **The to-do strip** appears for managers who still owe an open questionnaire. It goes away once you submit.
- **The Discord tab** is a small tab pinned to the left edge of every public page. It opens the league's Discord invite.
- **The footer** links to the Constitution, the legal pages and the rest.

Several old addresses still work and redirect to the current pages, so old bookmarks are fine.

---

## 5. Home

The Home page changes through the year.

**During the season**
1. **The reigning champion card** at the very top. It shows the last season's champion, with the year, a gold outline and the title-game score, and a button to the Champions page.
2. **The week picker** (Week 1 up to *Playoffs*). Use the arrows to look at any week.
3. **Matchups** for the chosen week: each head-to-head with live scores, a LIVE / FINAL / UPCOMING label, and when the scores were last updated.
4. **The playoff bracket and Toilet Bowl** replace the matchups once the playoffs begin (Week 14).
5. **The CCFL Wrapped banner**, a gold serrated card that opens your season story (see the Wrapped section).
6. **The menu tiles**, **power rankings** (a line chart of how every team has moved week by week, with each team's round logo at the end of his line), a **standings preview** (top eight), **Latest News** (three most recent published headlines) and a link to the Constitution.

**When the season is over**, the Home page turns into a celebration: the title, week picker, matchups and bracket give way to a **champion podium** with confetti. The champion stands in the middle with second and third place beside him, each with name and record, and the title-game score underneath. It stays until next season's matchups are set, then the page goes back to normal and the champion card sits at the top.

**The playoff bracket** shows each round as it is decided. Winners advance on their own once Sleeper marks the week final. In the Toilet Bowl the *loser* advances, and the page says so.

---

## 6. Standings

The Pecking Order. For the current or any past season:

- **Conference tables** for the AFC and NFC with divisions, records and points.
- **The league table**: every team ranked by record, with *Pct* (win percentage), *All-play* (each week's record against every other team, which shows how good a team really is apart from schedule luck), *AP Pct* and the **Power Rating**. On phones the table narrows to rank, team, record and rating so names never break. A short glossary of these columns sits at the bottom of the same card.
- **Clinch letters** in front of a team's name:
  - **z**: clinched the top seed and a first-round bye
  - **y**: clinched his division
  - **x**: clinched a playoff spot
  - **\***: clinched a wild card
  - **e**: eliminated
- **Power rating history**: a line graph under the league table (see below).

**Power Ratings.** Every team starts at 1500. Each week his rating moves by how he did compared with what his rating said he should do. A week's result blends two things: 75% how he did against the whole league (his all-play share) and 25% his actual head-to-head result. The more he beats expectations, the more he rises, and beating a strong team counts for more than beating a weak one. Before each new season every rating is pulled 40% of the way back toward 1500, so last year matters but does not decide this year. Playoff and Toilet Bowl weeks count, a bye week only moves the all-play part, and a week still in progress is not counted until it is final. In testing across 370 past games it predicted winners better than the old formula (59% correct versus 56%).

**The rating graph.** Every team's rating through the seasons. The top three teams get their own colors, and the rest are grey until you pick one. Tap or drag across the graph to read a date, or use the team buttons (round logos) to highlight a team, which turns his line gold and shows his name, logo and rating in a badge. With nothing picked, the readout says "Now: Top 3".

---

## 7. Headlines

The league's newsroom. Everything the commissioners publish lives here, sorted newest first (the featured story on top, the rest as full-width rows, stacked on phones) and filterable by category: **Recaps, Trades, Commissioner, Draft, Polls** and **Questionnaire**.

An article is built from blocks, so no two look alike. The blocks include a title banner, prose, images, section headings, matchup lists, awards lists, top-scores charts, callouts, power rankings, playoff watch, trade reports, rule changes, champion cards, rivalry cards, live bracket snapshots, polls, questionnaires and a closing card. A weekly recap can mix any of these. Feature-launch articles have their own look, with blocks for a feature hero, a snapshot of a table, a rating line graph, a split bar and score tiles, so a launch post never looks like a weekly recap.

- **Drafts.** A commissioner can save an article as a draft. Drafts do not show on Home or the Headlines page until they are published.
- Opening an article as a signed-in manager is recorded as a *read*, so the commissioners can see who has caught up before a vote.
- **Polls and questionnaires** appear as headlines too. The headline *is* the voting page while the poll is open, and shows the final result once it closes.

---

## 8. Managers (team profiles)

`/managers` opens the top team; pick any team from the selector. Each profile has:

- **The header**: team avatar, name, the manager's first name, his record, and a green dot while he has the site open.
- **Action buttons**: Shelf (his trophy cabinet), Schedule, History, Draft (his picks), Rivalry Week, Rivalries, Medals.
- **Season summary** for the chosen year, with each tile ranked against the league.
- **Career stats and playoff stats**: all-time wins, points, titles, playoff record and more.
- **Season history**: a row for every year, with a green check if he made the playoffs and a red ✕ if he missed.
- **Versus**: head-to-head record against every other manager.
- **The bank**: playoff winnings, weekly high-score money and dues, so each manager can see his net.
- **On your own team only**: *Link Discord* (see below) and a box to set or change your first name.

**Linking Discord.** On your profile, press *Link Discord* to get a one-time code. Send it to the league bot in Discord and your account and Discord identity are connected.

---

## 9. Draft (the War Room)

The draft pages have a folder tab for **Draft Home** and one for every season, newest first.

**Draft Home**
- **Report cards**: pick a team to see every pick he has ever made.
- **The Number Ones**: a card for each season's first overall pick.
- **Hits & Whiffs**: best and worst overall draft by team and season, graded by the average of his picks.
- **Steals & Busts**: every pick graded on how the player produced against where he was taken.
  - *Best picks* and *Worst picks* can be filtered by position (QB, RB, WR, TE).
  - *Most top-5 picks* and *Most bottom-5 picks* count draft *slots* (picks 1 to 5, or the last five of round 1) and are not affected by the position buttons. A slot is credited to whoever originally owned it, so trading a pick does not change it.

**A season's folder** shows that year's draft results as a list: round by round, with the pick number, player, position, NFL team and the manager who made the pick. If a season had two drafts (for example a dispersal and a rookie draft) each gets its own list.

**A team's *Every pick*** page lists every player that manager has drafted, across all seasons.

---

## 10. Records (the Record Books)

All-time standings and the record books, all derived from real played matchups.

- **All-time standings** for every franchise.
- **Single-game records**: most points, fewest points, highest and lowest combined score, biggest blowout, narrowest win, highest playoff score.
- **Season and career records**: most points or wins in a season, most career wins and points, most playoff wins, most championships.
- **Streaks**: longest win streak and longest losing streak.
- **Schedule luck**: pick any season or *All time*, then switch between three views. *Median* shows each team's record as if league median play were turned on: its real head-to-head game plus a second game against the week's median score (a win is scoring above it; the median is shown above the table). It is laid out as division standings, with the combined, actual and median records first and each week's two-game result (2-0, 1-1, 0-2) after. *All-play by week* is each team's record against the whole league every week (or every season, for all time), with a total. *Schedule swap* replays every team's scores on every other team's schedule, so you can see who got lucky or unlucky. A team's real record is boxed; a number better than his real record is green and worse is red. In weeks when the schedule's owner actually played him, he is judged against that week's median score.

Championship games are two weeks, so the record books split them back into their two separate weeks for single-game records.

---

## 11. Champions, Trophy Room, Medals and the Archives

- **Champions (The Throne Room)**: every decided season with its champion, runner-up, third place and title-game score, plus a **banner** for each title: a hanging green pennant with the year, a red CHAMPION tag, the champion's round logo in a gold ring and his name. They sit three across on desktop, two on tablets and one per row on phones, and straighten when you hover.
- **Trophy Room (The Mantel)**: a wooden trophy shelf for each team, with a cup for every championship and medals hanging underneath. Click a shelf to see it up close. A team's logo is shown round and centered everywhere on the site, and each manager's profile shows his fuller portrait.
- **Medals (The Hardware)**: at the end of each season, the top fantasy scorer at each skill position (QB, RB, WR, TE) earns his *manager* a medal. The page shows a leaderboard of who holds the most and every medal by season. Medals that are not decided yet show as provisional.
- **History (The Archives)**: a timeline of the league from its founding, with each season's champion and, for the current season, who is leading.

---

## 12. Rivalries

Every team has one permanent rival, and they play each other in **Week 4**. The Rivalry page shows a card for each pair, with the series name, a trophy and the all-time record. The Trophy Room also shows who currently holds each rivalry trophy.

The six rivalries are listed in Charter section 6.5.

---

## 13. Polls, Questionnaires and Petitions

**Polls** are quick or official league votes.
- Only team managers vote. Each manager votes **once** and votes are final.
- Results show when the poll's rules allow it (some polls hide tallies until they close).
- **Official votes** follow the Charter: a quorum of 9 of 12 owners, then two-thirds of the Yes and No ballots, or three-quarters for scoring, payouts or dues. Abstentions count toward quorum but not as ballots.
- A poll closes on the hour, and the page shows the time left in days and hours.
- Once a poll closes, its headline carries the ruling.

**Questionnaires** are surveys from the commissioners, such as the Year 5 league questionnaire.
- Each manager answers once; questions can include photo uploads.
- Open ones are listed to fill in; closed ones stay as a record of what you sent.
- You will see a strip at the top of the site until you answer an open one.

**Petitions** (Charter 1.6.1): any owner can start one. When **three** owners have signed, the commissioners have to open a league vote on it, even if it is about a commissioner's own decision. Signers are visible, so a petition is open about who backs it.

---

## 14. The Constitution and the Fine Print

**The Constitution (The Law of the Land)** is the Charter, in effect from December 2026. The commissioners edit it from the admin area and every change goes through a league vote. It has eight articles plus an appendix:

I. League overview · II. Roster · III. Draft · IV. Scoring · V. Penalties · VI. Season, playoffs and Rivalry Week · VII. League finances · VIII. Replacing managers · Appendix on the original auction draft

**The Fine Print** holds the **Terms of Service** and **Privacy Policy**, which cover the website, the Discord bot and the Discord server.

---

## 15. Wrapped

**CCFL Wrapped** is the season told as a story, in the style of a year-in-review. It is open to everyone and has its own gold banner on Home.

- **Whose story.** A signed-in manager lands on his own team. Everyone else picks a team first. You can open any team with the link `/wrapped/index.html?team=<Sleeper name>`, and any slide has its own link.
- **What is in it.** The draft (picks, steals and busts), the moves (trades and adds), your year (record, best and worst weeks), upsets with each team's win chance from the Power Rating, the playoff hunt (it updates by itself as the playoffs progress), the trophy mantel and a slide for every team.
- **Sharing.** Share cards copy as a picture of the card, so you can paste it into a chat.
- **On phones.** It is laid out for a phone screen with the text fitted to the edges.

---

## 16. Install on your phone

The site can be installed so it opens full screen from your Home Screen, without the browser bar. It is the same site, not a separate app, so there is nothing to download from an app store and it always shows the latest version.

- **iPhone or iPad:** open ccfl.football in Safari, tap Share, then *Add to Home Screen*. Signing in with Google works in the installed app.
- **Android:** open the site in Chrome, open the menu, then *Install app* (or *Add to Home screen*).

---

## 17. Cap and Contracts (in testing)

> **Status:** not live for everyone yet. The pages in this section are visible only to the commissioner and chosen testers until launch. Names and numbers may still change. It is the only feature still behind a switch.

A salary-cap system layered on the dynasty league. The design goal is a system that is rich but **fair and predictable**: managers always know what a decision will cost.

**Pages for managers** (under **My Team**)
- **My Team**: your roster, each contract, cap used and cap room, plus expiring contracts.
- **League cap**: every team's cap at a glance, with a click-through to each roster.
- **Contract view**: one player's contract, his cap hit by season, and the actions available.
- **Negotiation**: you make an offer by number. The player answers in his own voice, and his willingness depends on his production, how he is used, how the franchise is doing and how he compares with players at his position. Every offer and reply is logged.
- **Restructure**: spread part of a salary over the seasons the player has left to lower this year's cap hit.
- **Trade builder**: build a trade and see both teams' cap afterwards.
- **Rookies and taxi squad**: rookie deals follow the slot scale for the draft round and pick. First-round rookies get a **fifth-year option** in the final year: exercise it for one more fully guaranteed year at a fixed price, or decline.
- **Opening contracts**: veterans start on one-year deals from **2027**; until then their cap hit is $0 (shown as "starts 2027"). Rookies keep rookie deals.
- **Cap Audit**: a public, tamper-evident record of every contract or cap-setting change, in order. Anyone with access can re-check that no entry has been altered.

**How prices are set**
- Contracts are priced from each player's per-game points over recent seasons. A season counts in proportion to games played, up to eight games, and players with fewer than eight games are pulled toward replacement level.
- The fifth-year option price is the average of the 3rd to 12th highest salaries at the player's position.
- Fixed values: taxi squad cap hit $500K; a full-season suspension counts 50%; round 2 pick 1 is $6M; salaries round to $100K.

**Commissioner side**: see [Cap in the Commissioner area](#cap).

---

## 18. Commissioner area

`/admin` is for commissioners only. It opens on a dashboard and has a short top menu (Dashboard, Headlines, Polls, Questionnaires, Users) and a **More** menu with the rest.

**Dashboard**
- Stat tiles for the league at a glance.
- A **Needs Attention** list: pending sign-ups, open questionnaires, and the season rollover.
- A **League Sync** card showing the state of the Sleeper feed.
- **Traffic**: the last seven days as bars.
- **Coming Up**: the next calendar items.
- A **Roadmap** summary.
- **Recent Headlines**, each with an *Edit* link.
- **Quick actions**: tiles that jump straight to the tools below.

**The tools**

| Tool | What it does |
|---|---|
| **Headlines** | Write, edit and publish articles with the block editor. Drafts stay hidden until published. |
| **Polls** | Create quick or official polls, watch live results, and see petitions that have reached three signatures. |
| **Questionnaires** | Build surveys, publish them, see response rates and every team's answers, and download a CSV. Questions lock once anyone has answered. |
| **Users** | Approve sign-ups, link each account to its Sleeper team, set roles and remove access. Also set each team's first name. |
| **Reads** | See who has opened each headline, and send a reminder to the managers who have not. |
| **Engagement** | Site traffic (page views, unique browsers, the last 14 days, top pages) plus who is taking part: accounts, Discord links, reads, votes, surveys and petitions, per team. Use it before a vote to see who is missing. |
| **Calendar** | Offseason deadlines and what is due, as a month grid or a filterable list, with check-offs. |
| **Banners** | The strip at the top of the site. Presets fill in from Sleeper (the rookie draft, for example). Add one-off banners for anything else, either counting down to a date or as a plain message with no date that stays until you turn it off. One shows at a time; a dateless banner outranks countdowns, and "Draft is live" outranks everything. |
| **Rollover** | The yearly checklist for moving the league and the site to a new season, with progress and a *Start next season* button. |
| **Roadmap** | What is shipped, being built, planned, and still an idea. |
| **Charter** | Edit the Constitution text shown on the site. |
| **League** | The connected Sleeper league, season money, past seasons and teams. |
| **Loader** | Ready-made items built for the commissioner. Loading one creates a draft to review; nothing goes public by itself. |
| **Testers** | Choose which approved accounts get a pre-release feature. |
| **Labs** | Switch pre-release features on for your own account only. Today that is Cap and Contracts. |

<a id="cap"></a>
**Cap (commissioner)** is available when the Cap and Contracts feature is switched on. It covers every team's roster and contracts, **Opening contracts** (price every veteran and apply the numbers), **Rookies**, **Cap settings** (every number the rules engine uses, editable without code changes) and a trade review. The market pricing snapshot refreshes itself every Tuesday and can be refreshed by hand.

---

## 19. What the site tracks, and your privacy

The site keeps only what it needs to run the league.

- **Traffic counts.** The site counts how many people visit each day, and which pages they open. Visitors who are not signed in are counted without a name; the commissioner's own visits and the admin area are never counted. A visit is counted only after a few seconds on the page, and known crawlers and headless browsers are ignored. Link previews (such as a URL pasted in Discord) are not visits.
- **Google Analytics** is also used for page views. It is not loaded while developing locally.
- **Reads.** The first time a signed-in manager opens a headline, it is recorded for the commissioners.
- **Online now.** A signed-in member's profile shows a green dot while he has the site open. Only commissioners can see when a member was last seen.
- **Votes.** The site records *that* you voted, so the commissioners can see who has taken part, but the commissioners cannot see *how* you voted. Tallies are shown only when a poll's rules allow it.
- **Discord.** Linking is optional and only connects your account to the league bot.

See the **Privacy Policy** on the Fine Print page for the full text.

---

## 20. The season rhythm

| When | What happens on the site |
|---|---|
| **Winter and spring** | Offseason. The champion podium and champion card are on Home. The commissioner works through the rollover checklist, the calendar, and any questionnaires or votes. |
| **August** | $100 entrance fee due; FAAB resets on the first Monday. |
| **Labor Day weekend (Saturday)** | The draft. The draft banner counts down, and the results appear in the War Room. |
| **Weeks 1 to 13** | Matchups, standings, power rankings and weekly recaps. Rivalry Week is Week 4. |
| **Week 12** | Trade deadline. |
| **Weeks 14 to 17** | Playoffs and Toilet Bowl. The bracket updates as rounds finish. |
| **After Week 17** | The champion podium takes over Home, medals are awarded, records update, and the new season is set up. CCFL Wrapped tells the season's story. |

---

## 21. Glossary

- **All-play**: a team's record if it had played every other team every week.
- **Bye**: the top seed in each conference skips Week 14.
- **Charter / Constitution**: the league's rulebook.
- **Clinch letters**: z, y, x, \*, e in Standings.
- **Dispersal draft**: the draft that distributes a departing manager's team to new owners.
- **FAAB**: free-agent acquisition budget ($500 per team).
- **Fifth-year option**: a first-round rookie's extra year, decided in his final contract year.
- **Labs flag**: a switch that shows a pre-release feature to one account.
- **Power rating**: a team's strength number, starting at 1500, updated every week from his result against the league and his opponent.
- **PWA**: the site installed to a phone's Home Screen so it opens like an app.
- **Quorum**: the minimum number of owners who must vote (9 of 12).
- **Wrapped**: the season story at `/wrapped`.
- **Rivalry Week**: Week 4, each team against his permanent rival.
- **Taxi squad**: reserve spots that count for $500K each on the cap.
- **Toilet Bowl**: the lower bracket, where the loser advances and the loser of the final is the Toilet King.

---

## 22. Questions people ask

**Why can't I vote?** You must be signed in and approved, and your account must be linked to your Sleeper team. Ask a commissioner.

**Why does my profile say I'm not online?** The green dot only shows while the site is open and visible in your browser.

**I voted. Can the commissioners see my answer?** No. They see that you voted, not what you chose.

**Where did the champion card go?** After the season ends, the podium on Home replaces it. When next season's matchups are set it returns to the top of the page.

**Why does the Toilet Bowl advance the loser?** That is the rule (Charter 6.4): the team that loses each round moves on, and the loser of the final is the Toilet King.

**How do I put the site on my phone?** See "Install on your phone". On an iPhone use Safari's Share button, then Add to Home Screen. On Android use the browser menu, then Install app.

**Do I have to pick a team in Wrapped?** Not if you are signed in; it opens on your own team. Signed-out visitors pick one first.

**Why are some contract pages missing for me?** Cap and Contracts is still in testing and only visible to the commissioner and chosen testers.

**An old link doesn't work.** Most older addresses redirect to the current page. If one doesn't, use the top bar or the Home menu and tell a commissioner.

**I found a mistake in a number.** Tell the commissioners. The Charter says mistakes are everyone's responsibility to report, and they are fixed from the commissioner tools.

---

*Fantasy data is provided by Sleeper. Created by Newton.*
