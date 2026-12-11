// The Week 13 recap, written from the real Sleeper scores. Week 13 was the last regular-season week.
import type { ArticleData } from './blocks';

type Block = { type: string; props: Record<string, unknown> };

const blocks: Block[] = [
  { type: 'TitleBanner', props: { season: '2026 Season', date: 'Dec 10, 2026', titleLead: 'Week 13', titleAccent: 'Recap' } },

  {
    type: 'Prose',
    props: {
      headline: 'TDE finally got the score to match the week. Arkansaw’s took down the leader.',
      body:
        '<p>One week after losing with 148.60, <strong>TDE</strong> went off for <strong>177.54</strong>, the high score of Week 13 and the 11th-highest total of the whole season. It beat Fragile Italian by 66.04, the biggest margin of the week.</p>' +
        '<p>The bigger story is at the top. <strong>SulsDaddy</strong> had won five straight and sat at 11-1. <strong>Arkansaw&rsquo;s</strong> hung 161.20 on them, the second-best score of the week, and handed them just their second loss of the year.</p>' +
        '<p>That was the last regular-season week. The field is set.</p>',
    },
  },

  { type: 'Callout', props: { eyebrow: 'Week 13 high score', number: '177.54', body: 'TDE. Good for the weekly high-score payout, $20 this season.' } },

  { type: 'SectionHeading', props: { text: 'Weekly Awards' } },
  {
    type: 'AwardsList',
    props: {
      items: [
        { manager: 'tde', subtitle: 'High score of the week · 177.54', amount: '$20', winner: true },
        { manager: 'rpo-run-power-only', subtitle: 'Closest finish · beat 9-1-Won by 4.18', amount: '123.18', winner: false },
        { manager: 'arkansaws', subtitle: 'Upset of the week · beat 11-1 SulsDaddy by 46.02', amount: '161.20', winner: false },
        { manager: '9-1-won', subtitle: 'Hard-luck loss · 119.00 and still lost', amount: '119.00', winner: false },
        { manager: 'pcp', subtitle: 'Low score of the week', amount: '84.70', winner: false },
      ],
    },
  },

  { type: 'SectionHeading', props: { text: 'Top Three Scores' } },
  {
    type: 'DotPot',
    props: {
      items: [
        { manager: 'tde', score: '177.54', label: 'Gold' },
        { manager: 'arkansaws', score: '161.20', label: 'Silver' },
        { manager: 'cjsnavy13', score: '134.78', label: 'Bronze' },
      ],
    },
  },

  { type: 'SectionHeading', props: { text: 'The Rest of Week 13' } },
  {
    type: 'MatchupList',
    props: {
      items: [
        { winner: 'tde', winnerScore: '177.54', loser: 'fragile-italian-for-49ers', loserScore: '111.50', blurb: 'TDE moves to 4-9. Fragile Italian lost, but its 7-6 record still holds the NFC East.' },
        { winner: 'arkansaws', winnerScore: '161.20', loser: 'sulsdaddy', loserScore: '115.18', blurb: "Arkansaw's has won three straight and finishes 8-5. SulsDaddy ends at 11-2 and still holds the NFC bye." },
        { winner: 'cjsnavy13', winnerScore: '134.78', loser: 'casting-couch', loserScore: '91.28', blurb: 'cjsnavy13 snapped a two-game skid to finish 8-5. Casting Couch has lost four straight and ends 3-10.' },
        { winner: 'gibbys-gridiron-gang', winnerScore: '133.52', loser: 'pcp', loserScore: '84.70', blurb: "PCP posted the low score of the week, and 7-6 wasn't enough to get in. Gibby's Gang finishes 4-9." },
        { winner: 'rpo-run-power-only', winnerScore: '123.18', loser: '9-1-won', loserScore: '119.00', blurb: 'RPO won its fifth in a row by 4.18, the closest game of the week, and took the AFC bye. 9-1-Won has now lost three straight.' },
        { winner: 'atlanta-colts', winnerScore: '100.12', loser: 'yaboilucky', loserScore: '90.86', blurb: 'Atlanta snapped a five-game losing streak and finishes 5-8. YaboiLucky saw its three-game win streak end.' },
      ],
    },
  },

  { type: 'SectionHeading', props: { text: 'The Playoff Field' } },
  {
    type: 'Prose',
    props: {
      headline: 'Top seeds: RPO in the AFC, SulsDaddy in the NFC',
      body:
        '<p><strong>AFC:</strong> 1. RPO (9-4, bye), 2. 9-1-Won (8-5), 3. Arkansaw&rsquo;s (8-5). RPO and Arkansaw&rsquo;s won their divisions, and 9-1-Won took the wild card.</p>' +
        '<p><strong>NFC:</strong> 1. SulsDaddy (11-2, bye), 2. cjsnavy13 (8-5), 3. Fragile Italian (7-6). Fragile Italian is in as the NFC East winner.</p>' +
        '<p>PCP finished 7-6, level with Fragile Italian, but missed out because Fragile Italian won its division.</p>',
    },
  },

  { type: 'SectionHeading', props: { text: 'Who Fell Off' } },
  {
    type: 'Prose',
    props: {
      headline: '9-1-Won went from 8-2 to 8-5',
      body:
        '<p>This is the team that posted the highest score of the entire season, <strong>223.94</strong> back in Week 5. Now they&rsquo;ve lost three straight, falling from the top of the AFC to a wild-card seed, and Week 13 came down to 4.18 points against RPO.</p>' +
        '<p>They still got in. They just won&rsquo;t get a week off.</p>',
    },
  },

  { type: 'SectionHeading', props: { text: 'Playoffs Start Now' } },
  {
    type: 'Prose',
    props: {
      headline: '',
      body:
        '<p>The first round is Week 14, with the 1 seeds on a bye. Arkansaw&rsquo;s plays 9-1-Won in the AFC and Fragile Italian plays cjsnavy13 in the NFC. The Toilet Bowl field is set too: Casting Couch, YaboiLucky and Atlanta in the NFC, and Gibby&rsquo;s Gang, TDE and PCP in the AFC.</p>',
    },
  },

  { type: 'ClosingCard', props: { text: "That's Week 13. The regular season is done.", sub: 'The playoffs start now.' } },
];

export const WEEK_13_ARTICLE: ArticleData = {
  content: blocks.map((b, i) => ({ type: b.type, props: { ...b.props, id: `w13-${i}` } })),
  root: { props: {} },
} as ArticleData;

export const WEEK_13_META = {
  title: 'Week 13 recap: TDE drops 177.54, Arkansaw’s beats SulsDaddy, and the playoff field is set',
  category: 'Recaps' as const,
  date: '2026-12-10',
  summary:
    'TDE posted the high score at 177.54, Arkansaw’s upset 11-1 SulsDaddy, RPO edged 9-1-Won by 4.18 for the AFC bye, and the six-team playoff field is set.',
  featured: true,
};
