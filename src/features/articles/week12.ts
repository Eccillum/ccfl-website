// The Week 12 recap, written from the real Sleeper scores. It doubles as the example article:
// it ships as sample content on /updates and the commissioner can post it with one click.
import type { ArticleData } from './blocks';

type Block = { type: string; props: Record<string, unknown> };

const blocks: Block[] = [
  { type: 'TitleBanner', props: { season: '2026 Season', date: 'Dec 4, 2026', titleLead: 'Week 12', titleAccent: 'Recap' } },

  {
    type: 'Prose',
    props: {
      headline: 'RPO went for 183.54. TDE went for 148.60 and lost.',
      body:
        '<p>Let&rsquo;s start with the cruelty, because Week 12 earned it. TDE scored <strong>148.60</strong>, a number that would have beaten two of the six winners this week. It did not beat RPO, who put up <strong>183.54</strong>, the sixth-highest score anyone has posted all season.</p>' +
        '<p>For TDE, that&rsquo;s one of the four biggest totals a losing team has hit in 2026, in a year where they&rsquo;re 3-9. Sometimes the football gods are just mean.</p>' +
        '<p>RPO, meanwhile, has now won four straight and moved to 8-4, level with 9-1-Won. We&rsquo;ll get to why that&rsquo;s a problem for 9-1-Won.</p>',
    },
  },

  { type: 'Callout', props: { eyebrow: 'Week 12 high score', number: '183.54', body: 'RPO - Run Power Only. Good for the weekly high-score payout, $20 this season.' } },

  { type: 'SectionHeading', props: { text: 'Weekly Awards' } },
  {
    type: 'AwardsList',
    props: {
      items: [
        { manager: 'rpo-run-power-only', subtitle: 'High score of the week · 183.54', amount: '$20', winner: true },
        { manager: 'sulsdaddy', subtitle: 'Blowout of the week · beat cjsnavy13 by 70.04', amount: '163.38', winner: false },
        { manager: 'tde', subtitle: 'Hard-luck loss · 148.60 and still lost', amount: '148.60', winner: false },
        { manager: 'yaboilucky', subtitle: 'Closest finish · beat 9-1-Won by 8.92', amount: '122.38', winner: false },
        { manager: 'casting-couch', subtitle: 'Low score of the week', amount: '86.64', winner: false },
      ],
    },
  },

  { type: 'SectionHeading', props: { text: 'Top Three Scores' } },
  {
    type: 'DotPot',
    props: {
      items: [
        { manager: 'rpo-run-power-only', score: '183.54', label: 'Gold' },
        { manager: 'sulsdaddy', score: '163.38', label: 'Silver' },
        { manager: 'fragile-italian-for-49ers', score: '153.10', label: 'Bronze' },
      ],
    },
  },

  { type: 'SectionHeading', props: { text: 'The Rest of Week 12' } },
  {
    type: 'MatchupList',
    props: {
      items: [
        { winner: 'rpo-run-power-only', winnerScore: '183.54', loser: 'tde', loserScore: '148.60', blurb: 'TDE did everything right and walked away empty-handed. RPO has won four in a row.' },
        { winner: 'sulsdaddy', winnerScore: '163.38', loser: 'cjsnavy13', loserScore: '93.34', blurb: 'SulsDaddy is 11-1 and the only team in the league with ten wins. cjsnavy13 managed 93.34 and has now dropped two straight.' },
        { winner: 'fragile-italian-for-49ers', winnerScore: '153.10', loser: 'atlanta-colts', loserScore: '140.32', blurb: 'Atlanta scored 140.32, a total that wins plenty of weeks, and has now lost five in a row. Fragile Italian moves to 7-5.' },
        { winner: 'arkansaws', winnerScore: '152.34', loser: 'gibbys-gridiron-gang', loserScore: '107.58', blurb: "Arkansaw's won its second straight and sits at 7-5. Gibby's Gang slipped to 3-9." },
        { winner: 'pcp', winnerScore: '140.84', loser: 'casting-couch', loserScore: '86.64', blurb: "PCP snapped a three-game skid. Casting Couch's 86.64 was the lowest score of the week." },
        { winner: 'yaboilucky', winnerScore: '122.38', loser: '9-1-won', loserScore: '113.46', blurb: 'The upset of the week. YaboiLucky started the year 1-8 and has now won three straight.' },
      ],
    },
  },

  { type: 'SectionHeading', props: { text: 'Who Fell Off' } },
  {
    type: 'Prose',
    props: {
      headline: '9-1-Won has dropped two straight',
      body:
        '<p>This is the team that posted the highest score of the entire season, <strong>223.94</strong> back in Week 5, and won six in a row after that. Now they&rsquo;ve lost back-to-back, scoring 113.46 this week, and the 8-2 start has turned into 8-4.</p>' +
        '<p>RPO is right behind them at 8-4 with all the momentum. SulsDaddy leads the league at 11-1 and has a comfortable gap, but nobody else has a safe spot.</p>',
    },
  },

  { type: 'SectionHeading', props: { text: 'One Week Left' } },
  {
    type: 'Prose',
    props: {
      headline: '',
      body:
        '<p>Week 13 is the last regular-season week, and the playoffs start in Week 14. Four teams are stacked at 7-5, PCP, Fragile Italian, Arkansaw&rsquo;s and cjsnavy13, so every point counts.</p>',
    },
  },

  { type: 'ClosingCard', props: { text: "That's Week 12. One more week before the playoffs.", sub: 'Set your lineups.' } },
];

export const WEEK_12_ARTICLE: ArticleData = {
  content: blocks.map((b, i) => ({ type: b.type, props: { ...b.props, id: `w12-${i}` } })),
  root: { props: {} },
} as ArticleData;

export const WEEK_12_META = {
  title: 'Week 12 recap: RPO drops 183.54 and TDE loses with 148.60',
  category: 'Recaps' as const,
  date: '2026-12-04',
  summary:
    'RPO posted the sixth-highest score of the season, TDE lost with 148.60, YaboiLucky upset 9-1-Won, and SulsDaddy is 11-1 with one week left before the playoffs.',
  featured: true,
};
