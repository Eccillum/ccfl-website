// The Week 14 recap, written from the real Sleeper scores. Week 14 was the first round of the playoffs and the Toilet Bowl.
import type { ArticleData } from './blocks';

type Block = { type: string; props: Record<string, unknown> };

const blocks: Block[] = [
  { type: 'TitleBanner', props: { season: '2026 Season', date: 'Dec 15, 2026', titleLead: 'Week 14', titleAccent: 'Recap' } },

  {
    type: 'Prose',
    props: {
      headline: 'Playoffs: Round One edition',
      body:
        '<p>Greetings, Managers.</p>' +
        '<p>Welcome to the semifinals, where the stakes are astronomical and the agony of defeat is especially potent. Top seeds <strong>RPO</strong> and <strong>SulsDaddy</strong> have finished sunbathing through their well-deserved byes, and their luxurious vacation ends today as they return to an absolute war zone. RPO even kept the tan going by posting <strong>180.14</strong> without playing a single game, the highest score of the entire week. That is not a lineup. That is a flex.</p>' +
        '<p>Massive congratulations to <strong>Arkansaw&rsquo;s</strong> and <strong>cjsnavy13</strong> for punching their tickets to the final four, casually hanging 150-plus on their opponents like soulless playoff terminators.</p>' +
        '<p>On the flip side, we offer our deepest and most sarcastic condolences to <strong>9-1-Won</strong> and <strong>Fragile Italian</strong>. Both fought valiantly. Neither cleared 113. The trophy case stays locked, and you are officially relegated to the fifth-place scrapheap.</p>' +
        '<p>Meanwhile, the Toilet Bowl keeps flushing managers toward the bottom, and the survivors are scrambling for scraps. Let&rsquo;s dive into what happened.</p>' +
        '<p><em>&ndash; The Commish</em></p>',
    },
  },

  { type: 'Callout', props: { eyebrow: 'Highest score of Week 14', number: '180.14', body: 'RPO, on a bye. Scores on a bye do not count as a game, but they do count as a warning.' } },

  { type: 'SectionHeading', props: { text: 'Winner’s Bracket Results' } },
  {
    type: 'MatchupList',
    props: {
      items: [
        { winner: 'arkansaws', winnerScore: '151.52', loser: '9-1-won', loserScore: '112.98', blurb: 'Arkansaw’s has now won four straight and is peaking at exactly the right time, which is the most annoying thing an opponent can do. 9-1-Won owns the highest score of the whole season (223.94 in Week 5) and was 8-2 not long ago. He has now lost four in a row and has not topped 119 during the skid. Somebody check the lineup card for a pulse.' },
        { winner: 'cjsnavy13', winnerScore: '156.12', loser: 'fragile-italian-for-49ers', loserScore: '101.98', blurb: 'cjsnavy13 dropped two straight in November, got a wake-up call, and has now won two in a row, including a 54.14-point demolition of the NFC East champs. Fragile Italian scored 101.98 in a playoff game, which is the kind of number you expect from a manager who already booked his offseason flight.' },
      ],
    },
  },

  { type: 'SectionHeading', props: { text: 'Toilet Bowl Results' } },
  {
    type: 'MatchupList',
    props: {
      items: [
        { winner: 'tde', winnerScore: '148.84', loser: 'pcp', loserScore: '78.10', blurb: 'TDE won by 70.74, the biggest margin of the week, and in the Toilet Bowl that is a problem, because the loser moves on. PCP scored 78.10, the lowest in the league, and has posted the league-low score two weeks running. At 7-6 he was one tiebreaker from the real bracket. Now he is the toilet’s favorite son.' },
        { winner: 'yaboilucky', winnerScore: '156.56', loser: 'atlanta-colts', loserScore: '144.44', blurb: 'The closest game of the week, by 12.12. Atlanta had beaten YaboiLucky twice this season. Atlanta ran out of good luck at the worst time, and the Colts advance anyway because that is how the Toilet Bowl works. Congratulations, I guess.' },
      ],
    },
  },

  { type: 'SectionHeading', props: { text: 'Byes and Bad Ideas' } },
  {
    type: 'Prose',
    props: {
      headline: 'Casting Couch scored 159.22 in a game that did not exist',
      body:
        '<p>The only thing more painful than a 3-10 season is learning that you scored 159.22, the second-highest total of your entire year, during your bye week. <strong>Casting Couch</strong> had the second-highest score in the league and no opponent to spend it on. <strong>Gibby&rsquo;s Gang</strong> had the other Toilet Bowl bye and put up 141.76, his second-best score in the last six weeks.</p>',
    },
  },

  { type: 'SectionHeading', props: { text: 'Top Three Scores' } },
  {
    type: 'DotPot',
    props: {
      items: [
        { manager: 'rpo-run-power-only', score: '180.14', label: 'Gold' },
        { manager: 'casting-couch', score: '159.22', label: 'Silver' },
        { manager: 'yaboilucky', score: '156.56', label: 'Bronze' },
      ],
    },
  },

  { type: 'SectionHeading', props: { text: 'The Bracket After Round One' } },
  { type: 'Bracket', props: { kind: 'playoff', asOfWeek: '14' } },
  { type: 'Bracket', props: { kind: 'toilet', asOfWeek: '14' } },

  { type: 'SectionHeading', props: { text: 'The Commish’s Crystal Ball' } },
  {
    type: 'Prose',
    props: {
      headline: 'AFC Championship: RPO vs Arkansaw’s',
      body:
        '<p>These two met back in Week 7, and RPO edged Arkansaw&rsquo;s 148.92 to 141.62, a result Arkansaw&rsquo;s has had seven weeks to think about. RPO rides in on five straight wins and the highest score of the week, rested and loaded. Arkansaw&rsquo;s arrives on a four-game heater and last week&rsquo;s win over SulsDaddy. One of these offenses is going to blink. My money is on the one that got to sit on a beach.</p>',
    },
  },
  {
    type: 'Prose',
    props: {
      headline: 'NFC Championship: SulsDaddy vs cjsnavy13',
      body:
        '<p>The regular season gave us this one twice, and twice SulsDaddy walked away: 199.02 to 103.80 in Week 1 and 163.38 to 93.34 in Week 12. That is a combined 362.40 to 197.14, and cjsnavy13 never got past 104. SulsDaddy did just take his second loss of the season to Arkansaw&rsquo;s, so there is blood in the water. But cjsnavy13 has beaten exactly nobody in this matchup, and getting a first win over the 1 seed in a conference title game is a tall ask.</p>',
    },
  },
  {
    type: 'Prose',
    props: {
      headline: 'Fifth place: 9-1-Won vs Fragile Italian',
      body:
        '<p>A consolation prize no one asked for. Fragile Italian beat 9-1-Won 152.62 to 135.74 in Week 2, back when 9-1-Won was not yet the wounded giant he has become. Both teams limped out of round one. Whoever wins gets to say he was the fifth-best manager in a 12-team league, which is a sentence you can put on a plaque.</p>',
    },
  },
  {
    type: 'Prose',
    props: {
      headline: 'Toilet Bowl: Gibby’s Gang vs PCP, Casting Couch vs Atlanta',
      body:
        '<p>In the Toilet Bowl the loser advances, so winning is how you get out. Whoever loses these two games moves on to the last-place final, and the loser of that final is crowned Toilet King. The winners escape to the 10th-place game. TDE and YaboiLucky, who already won their way out, play each other for 8th place.</p>' +
        '<p><strong>Gibby&rsquo;s Gang vs PCP.</strong> They split their two meetings this season: PCP won 163.38 to 116.88 in Week 1, and Gibby&rsquo;s won 133.52 to 84.70 in Week 13. Gibby&rsquo;s sat out round one. PCP lost to TDE, 148.84 to 78.10, and moved on.</p>' +
        '<p><strong>Casting Couch vs Atlanta.</strong> Atlanta won their only meeting, 186.50 to 129.64 in Week 7. Casting Couch sat out round one and scored 159.22 anyway. Atlanta lost to YaboiLucky 156.56 to 144.44 and moved on. Atlanta needs a win to avoid the last-place final.</p>',
    },
  },

  { type: 'ClosingCard', props: { text: "That's Week 14. Four teams left in the title race.", sub: 'Conference championships are next.' } },
];

export const WEEK_14_ARTICLE: ArticleData = {
  content: blocks.map((b, i) => ({ type: b.type, props: { ...b.props, id: `w14-${i}` } })),
  root: { props: {} },
} as ArticleData;

export const WEEK_14_META = {
  title: 'Week 14 recap: Arkansaw’s and cjsnavy13 advance, RPO posts 180.14 on a bye, and 9-1-Won is out',
  category: 'Recaps' as const,
  date: '2026-12-15',
  summary:
    'Arkansaw’s knocked out 9-1-Won, cjsnavy13 beat Fragile Italian, and RPO posted 180.14 on a bye. Round one results, the Toilet Bowl, and the Commish’s crystal ball for the conference championships.',
  featured: true,
  /** Saved as a draft so it is never published until the commissioner publishes it. */
  draft: true,
};
