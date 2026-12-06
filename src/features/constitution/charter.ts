// The CCFL Charter. Revised draft, December 2026, pending league vote (replaces the 2025 Charter if approved under 1.6).

export type Table = { caption: string; rows: Array<[string, string]> };
export type Clause = { n: string; title: string; body: string; table?: Table; sub?: boolean };
export type Article = { numeral: string; title: string; archived?: boolean; clauses: Clause[] };

export const CHARTER_STATUS = 'Revised draft · December 2026 · pending league vote';
export const CHARTER_COMMISSIONERS = 'Matthew Newton and Kevin McLaughlin';

export const CHARTER: Article[] = [
  {
    numeral: 'I', title: 'League overview',
    clauses: [
      { n: '1.1', title: 'Franchise Agreement', body: 'CCFL is operating under a "Franchise" and "Dynasty" system.' },
      { n: '1.2', title: 'Owner Responsibility', body: 'Every owner is responsible for knowing and following the rules. Not knowing a rule is not a valid defense. The rules are split into sections so they are easy to look up; you do not need to memorize them.' },
      { n: '1.3', title: 'League Commissioner', body: "The commissioners keep the league organized and running smoothly, but they are human and mistakes happen, especially with numbers. Every owner should report mistakes to the commissioners as soon as they notice them. A mistake nobody caught is everyone's responsibility, not one person's." },
      { n: '1.4', title: 'Divisions', body: 'The league has 12 teams in 4 divisions of 3.' },
      { n: '1.5', title: 'Ownership Length', body: 'Team ownership begins January 1st and ends December 31st. All new owners (inaugural & replacement) are required to pay for their new teams by the due date.' },
      { n: '1.6', title: 'League Votes', body: 'Any owner may propose a change to the Charter. The commissioners post the proposal with its exact wording and a voting window of at least 72 hours. A vote needs a quorum of 9 of 12 owners. A proposal passes with two-thirds (67%) of ballots cast; changes to scoring, payouts or dues need three-quarters (75%). Abstentions count toward quorum but not as ballots. Approved changes take effect the next season unless the proposal says otherwise, and are added to the change log.' },
      { n: '1.6.1', title: 'Petition', sub: true, body: 'Any 3 owners can force a vote on any issue, including a commissioner decision.' },
      { n: '1.7', title: 'League Dissolve', body: 'If the owners vote to dissolve the league (75% of ballots, quorum required), all remaining funds are redistributed to the owners immediately.' },
      { n: '1.8', title: 'Unfillable Teams', body: "If the league cannot be filled because of the strength of the open teams, the league will either give a team away free with the purchase of a second year, or restart completely with inaugural veteran and rookie drafts. A third emergency option may be put to a league vote. Draft order is set by the previous year's finish." },
    ],
  },
  {
    numeral: 'II', title: 'Roster',
    clauses: [
      { n: '2.1', title: 'Draft Order', body: 'See 3.2.' },
      { n: '2.2', title: 'Draft Day Trades', body: 'If a trade is being negotiated during the draft, either party can ask the commissioner to pause the draft to allow extra time.' },
      { n: '2.3', title: 'Free Agent Bidding', body: 'Free agency opens after the yearly draft and closes after the championship matchup is complete. Each team has a $500 FAAB budget for the year, which resets on the first Monday of August.' },
      {
        n: '2.4', title: 'Positional Breakdown', body: 'Starting lineup and roster limits, as set in Sleeper.',
        table: { caption: 'Roster', rows: [['Starters (10)', 'QB, RB, RB, WR, WR, WR, TE, FLEX, FLEX, SUPERFLEX'], ['Bench', '8'], ['IR', '3'], ['Taxi', '3'], ['Total roster', '18'], ['Max QBs', '3']] },
      },
      { n: '2.5', title: 'Trading', body: 'Players, draft picks (up to 2 drafts away) and FAAB can be traded. Trades process immediately. There is no owner veto; only the commissioners may reverse a trade, and only for the reasons in 2.5.1. An unbalanced trade that is not collusion is allowed; it is bad management, not a rules violation.' },
      {
        n: '2.5.1', title: 'Trade Collusion', sub: true,
        body: 'If an owner is found to have offered or accepted a bribe to improve a team via trade, traded anything other than players, draft picks or FAAB, or otherwise engaged in collusion, every party to the trade is subject to punishment. A trade found to be collusion is reversed. If it affected the outcome of earlier games, those results are revised. The commissioners will err on the side of letting owners run their teams as they see fit, and collusion must be clear. They may step in to ask the teams involved in a heavily lopsided trade to explain their thinking.',
        table: { caption: 'Punishments, in order', rows: [['1st offense', 'FAAB cut to 80%'], ['2nd offense', 'All transactions frozen for 18 weeks (regular season and playoffs, including trades and waivers)'], ['3rd offense', 'League meeting of all uninvolved members']] },
      },
      { n: '2.5.2', title: 'Lending Players Prohibition', sub: true, body: 'A player traded away may not be re-acquired by trade within 6 weeks. Teams that do this are subject to the collusion punishments in 2.5.1.' },
      { n: '2.5.3', title: 'Trade Deadline', sub: true, body: 'The trade deadline is the start of Week 12 of the NFL season (Tuesday 11:59 PM Pacific before the Week 12 games). Draft picks may still be traded after the deadline.' },
      { n: '2.6', title: 'Positional Maximums', body: 'Only 3 QBs are allowed per roster at any given time.' },
    ],
  },
  {
    numeral: 'III', title: 'Drafting',
    clauses: [
      { n: '3.1', title: 'Draft Day', body: 'There is a yearly supplemental draft starting the Saturday of Labor Day weekend. Draft picks up to 2 drafts away may be traded.' },
      { n: '3.2', title: 'Draft Order', body: "The draft is linear, in reverse order of the previous year's regular season standings." },
      { n: '3.3', title: 'Dispersal Draft', body: 'Every season there is a dispersal draft for new owners. New owners are randomly assigned draft slots. The dispersal draft is 26 rounds; each new owner drafts 18 players and one set of draft picks for the following season.' },
    ],
  },
  {
    numeral: 'IV', title: 'Scoring',
    clauses: [
      { n: '4.1', title: 'Scoring System', body: 'The scoring system is listed in the Sleeper app and mostly follows standard PPR. Scoring changes require a league vote under 1.6.' },
      {
        n: '4.2', title: 'Offensive Scoring Breakdown', body: 'Points per play, as set in Sleeper.',
        table: {
          caption: 'Scoring',
          rows: [['Passing TD', '6'], ['Passing yards', '0.04 / yd'], ['Interception', '-2'], ['Non-passing TD', '6'], ['QB sacked', '-1'], ['40+ yd pass TD', '+1'], ['50+ yd pass TD', '+2'], ['40+ yd rush TD', '+1'], ['50+ yd rush TD', '+2'], ['Rush / receiving yards', '0.1 / yd'], ['Reception', '1'], ['Fumble', '-1'], ['Fumble lost to opponent', '-2'], ['2-point conversion', '2']],
        },
      },
    ],
  },
  {
    numeral: 'V', title: 'Penalties',
    clauses: [
      { n: '5.1', title: 'Penalties', body: "Poor sportsmanship or breaking the rules may be punished at the commissioners' discretion with any of: a salary cap fine; a prospective or retrospective point penalty; a forced player release; loss of future draft picks; or removal from the league (see 8.1). For minor offenses, a suspended penalty may be used, which activates if the owner offends again." },
      { n: '5.2', title: 'League Tanking Policy', body: 'No team may intentionally leave starting roster spots empty. Starting an empty slot, or a player on bye or ruled out, while a healthy eligible replacement sits on the bench, after the team is eliminated from playoff contention is presumed intentional. Offenders may be punished, including by forfeiture of draft picks.' },
      { n: '5.3', title: 'Commissioner Conflicts', body: 'A commissioner may not vote on, decide or review any matter involving their own team. The other commissioner decides alone; if both are involved, three uninvolved owners chosen by lot decide. Any commissioner ruling can be appealed by petition under 1.6.1.' },
    ],
  },
  {
    numeral: 'VI', title: 'Schedule & postseason',
    clauses: [
      {
        n: '6.1', title: 'Schedule', body: 'The regular season is 13 weeks (Weeks 1-13). Each team plays its 2 divisional opponents twice (4 games) and the other 9 teams once (9 games). Week 4 is Rivalry Week (6.5).',
        table: { caption: 'Calendar', rows: [['August', '$100 entrance fee'], ['Saturday of Labor Day weekend', 'Draft'], ['Weeks 1-13', 'Regular season'], ['Weeks 14-17', 'Playoffs']] },
      },
      { n: '6.2', title: 'Playoffs', body: 'The playoffs are 4 weeks long. Six teams qualify, three per conference, and the top seed in each conference receives a bye in the first week (Week 14). Rounds are one week each, except the championship, which is a two-week round (Weeks 16-17) decided by combined score.' },
      { n: '6.3', title: 'Tie-Breakers', body: 'Playoff seeding: overall record, head-to-head, points for, potential points, then a coin flip by the commissioners. Divisional ties: overall record, head-to-head, divisional record, points for, potential points, then a coin flip. The championship is decided by combined score over Weeks 16-17; if tied, the higher seed wins.' },
      { n: '6.4', title: 'Toilet Bowl', body: 'The lower-bracket teams play to avoid last place (the Toilet Bowl). The losing team of each round moves on to the next round.' },
      { n: '6.5', title: 'Rivalry Week', body: 'Every team has one permanent rival from another division, and the two teams meet in Week 4 every season. The pairs are: MDN97 vs AMP7070 (The Margin Bowl), LilMac1315 vs ObeseBadger (The Dead Heat), cmassie97 vs YaboiLucky (The Long Con), MattPitzer vs Lewis5289 (The Trilogy), dylanren vs SulsDaddy (The Photo Finish), and PrinceAdrian15 vs cjsnavy13 (The Reset Bowl). The Week 4 game is one of each team\'s 9 single games against non-divisional opponents and counts in the standings like any other. The winner holds the rivalry trophy until the next Week 4 and the series record is kept on the Rivalry page. Rivalries belong to the franchise, not the manager, so a replacement manager inherits the rival. Pairs can be changed only by a League Vote under 1.6, and any change takes effect the next season.' },
    ],
  },
  {
    numeral: 'VII', title: 'League finances',
    clauses: [
      { n: '7.1', title: 'League Dues', body: 'League dues are $100 per team, a $1,200 prize pool across 12 teams. The full pool is paid out as listed in section 7.3.' },
      { n: '7.2', title: 'Entrance Fee', body: 'Each owner owes $100 per year. New owners pay their first 2 years in advance ($200), and 1 year in advance after that. An owner who has not paid by the due date will be replaced the following January.' },
      {
        n: '7.3', title: 'Payouts', body: 'The total yearly payout will be as follows.',
        table: { caption: 'Payouts', rows: [['1st place', '$600 (50%)'], ['2nd place', '$225 (19%)'], ['3rd place', '$115 (10%)'], ['Weekly high score', '$20 x 13 weeks = $260'], ['Total', '$1,200']] },
      },
    ],
  },
  {
    numeral: 'VIII', title: 'Replacing managers',
    clauses: [
      { n: '8.1', title: 'Removing Managers', body: 'A manager may be removed against their will only for (a) repeatedly failing to set a valid lineup, (b) confirmed collusion, (c) unpaid dues past the due date, or (d) conduct that harms the league, decided by the commissioners and open to appeal under 1.6.1. A refund may or may not be given depending on whether a replacement is found. Participation in chat, trades and waivers is strongly encouraged but is not grounds for removal.' },
      { n: '8.2', title: 'Replacing Managers', body: 'When a manager is replaced, the commissioners look for a candidate with a connection to some existing managers, prioritizing people who want a dynasty commitment and will be active.' },
      { n: '8.3', title: 'Replacement Incentive', body: 'If a manager quits or is removed, the incoming manager gets a 50% discount on their second-year buy-in.' },
      { n: '8.4', title: 'New Ownership', body: 'New owners join through the dispersal draft described in 3.3.' },
    ],
  },
  {
    numeral: 'A', title: 'October 2022', archived: true,
    clauses: [
      { n: 'A.1', title: 'Auction Format', body: 'The initial draft used the auction format. Every draft after 2023 uses the linear format.' },
      { n: 'A.2', title: 'Funds', body: 'Each owner received a $250 auction budget to fill a 20-man roster.' },
      { n: 'A.3', title: 'Phase Durations', body: 'Nomination was 30 seconds per owner. The offering phase was 60 seconds, resetting on each higher offer.' },
    ],
  },
];
