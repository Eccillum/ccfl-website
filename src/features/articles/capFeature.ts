// The "Caps & Contracts" feature announcement. Written ahead of the release: it is saved as a draft and stays unpublished.
import type { ArticleData } from './blocks';

type Block = { type: string; props: Record<string, unknown> };

const p = (...paras: string[]) => paras.map(t => `<p>${t}</p>`).join('');
const prose = (headline: string, ...paras: string[]): Block => ({ type: 'Prose', props: { headline, body: p(...paras), textColor: '', headlineColor: '', size: 'm', align: 'left' } });
const heading = (text: string): Block => ({ type: 'SectionHeading', props: { text, textColor: '', lineColor: '' } });
const card = (props: Record<string, unknown>): Block => ({
  type: 'CustomBlock',
  props: { tone: 'card', align: 'left', eyebrow: '', headline: '', bigNumber: '', body: '', imageUrl: '', manager: '', rows: [], bgColor: '', textColor: '', ...props },
});

const blocks: Block[] = [
  { type: 'TitleBanner', props: { season: 'Offseason', date: '', titleLead: 'New Feature:', titleAccent: 'Caps & Contracts', leadColor: '', accentColor: '#E0383E', bgColor: '', image: '' } },

  prose('',
    'CCFL is a dynasty league, and dynasties need a reason to make hard choices. Every roster move should cost something, and every star should eventually have to be paid. That is what the salary cap and contracts system is for.',
    'This update walks through what is changing, what you will be able to do, and the answers to the questions you are most likely to have. <strong>None of this is live yet.</strong> It is a first look so nobody is surprised when it arrives.'),

  heading('Overview'),
  prose('',
    'Every player on your roster now has a contract: a salary, a length and some guaranteed money. Add up every contract on your team and that is your cap. The league cap is <strong>$200M</strong> per team.',
    'You can sit over the cap in the offseason while you negotiate, cut and restructure. But you must be under it at two checkpoints: the start of the new league year, and before Week 1. A team that is still over once the grace window ends has its whole roster locked until it is compliant.',
    'You will manage all of it from a new <strong>My Team</strong> page: your roster, every contract, your cap room, and a page for each player.'),

  heading('Highlights'),
  { type: 'Callout', props: { eyebrow: 'League cap per team', number: '$200M', body: 'Your cap used is every cap hit on your roster, plus any dead money from players you cut.' } },
  card({
    eyebrow: 'What counts against your cap',
    headline: 'Cap hits',
    body: 'A cap hit is usually a player’s yearly salary. It changes with his roster spot in Sleeper.',
    rows: [
      { label: 'Active roster', value: '100%', note: 'Full salary.' },
      { label: 'Injured reserve', value: '75%', note: 'Any of your three Sleeper IR slots.' },
      { label: 'Taxi squad (rookies)', value: '$500K', note: 'A flat figure until you promote him.' },
    ],
  }),
  { type: 'Callout', props: { eyebrow: 'Rookie contract length', number: '4 years', body: 'Paid by draft slot like the NFL wage scale. First-round picks also get a fifth-year option.' } },
  card({
    tone: 'outline',
    eyebrow: 'New on My Team',
    headline: 'Negotiate your own re-signs',
    body: 'When a contract reaches its final year it appears under Expiring contracts. Open it, send an offer of years, total salary and guaranteed money, and the player answers in his own voice: he accepts, counters or rejects. Offers are numbers only, so there is nothing to argue with, and his patience wears down every round.',
  }),

  heading('How salaries and rookie deals work'),
  prose('Starting salaries',
    'Rosters carried over, and every player was priced once from his last three seasons of results: 50% for the most recent, 30% for the one before and 20% for the one before that. A single big year is pulled back toward his other seasons. Players are ranked within their position, and that rank maps onto the position’s salary scale. Veterans started on 1-year deals that begin in 2027, so nothing counts against the 2026 cap.'),
  prose('Rookies',
    'Rookies are paid by draft slot, set by round and pick. The first pick of a round earns the most and the last pick the least. Every pick from round 4 on is paid the same as round 4. Rookie deals run four years, and first-round picks can have a fifth-year option, decided in the final year and priced at the average of the 3rd to 12th highest salaries at their position.',
    'A rookie on your taxi squad counts $500K. Move him to the active roster and he counts his full slot salary. He can’t go back to taxi.'),

  heading('FAQ'),
  prose('What does a player want?',
    'There is no single magic number. Each player will sign anywhere inside a range, and you can build the deal different ways to get there. More guaranteed money lets him take less per year, and a length close to the one he wants does the same.',
    'Older and injured players usually value guaranteed money and length. Younger players usually care more about the yearly figure. His counters will hint at what matters to him, such as “get me to $X guaranteed” or “I’d rather do 4 years.”'),
  prose('What is willingness?',
    'How much a player wants to stay with you, from 0 to 100. The higher it is, the less he needs to accept. It comes from five things: his production and market value (40%), your franchise, meaning this season’s record, all-time record and championships (20%), how often you start him and how sharp your lineups are (15%), his age and health (15%), and your cap room and loyalty (10%).'),
  prose('Does it matter if I start or bench him?',
    'Yes. Every week he plays and you start him helps. Every week he plays and you leave him on the bench counts against you, so a star stashed on your bench becomes less willing to re-sign. Weeks he scores nothing, like a bye or an injury, are never held against you.'),
  prose('What is patience, and what is an insulting offer?',
    'Patience is a number from 0 to 100 that wears down a little with every round of back and forth. A lowball offer is insulting: he rejects it and loses a lot of patience, even more if he was already lukewarm about you. An offer close to what he wants costs less and makes him more willing. You are never told his number, so read his replies.',
    'If his patience hits 0, or the talks drag on too long, they end and he heads to the draft pool.'),
  prose('What happens if a contract falls through?',
    'A player who is still unsigned when the exclusive window closes drops into the draft pool, and your team gets no right to match. Free agency opens after the draft, and winning a FAAB bid only earns the right to negotiate with him. If the deal fails, the FAAB is gone and he goes back to the pool.'),
  prose('What if I cut a player?',
    'Any guaranteed money still owed stays on your cap, all at once in the current year. The unguaranteed part disappears. That is the trade-off for guaranteed money: it makes a player more willing to sign, but it costs more to cut.'),
  prose('What is live right now?',
    'Nothing is open to the league yet. The first release lets you view your roster, your contracts and each player. Negotiation is still being tested, so the Negotiate button may be closed at first. Restructures, trades through the cap check and the draft signing window will follow.'),

  { type: 'ClosingCard', props: { text: 'Questions about the cap? Ask before it goes live.', sub: 'The rules are written down in the Constitution, and the FAQ will live on My Team.', bgColor: '#E0383E', textColor: '#F4E9D2' } },
];

export const CAP_FEATURE_ARTICLE: ArticleData = {
  content: blocks.map((b, i) => ({ type: b.type, props: { ...b.props, id: `cap-${i}` } })),
  root: { props: {} },
} as ArticleData;

export const CAP_FEATURE_META = {
  title: 'New feature: Caps & Contracts',
  category: 'Recaps' as const,
  date: '2026-12-05',
  summary: 'A first look at the $200M salary cap, player contracts, rookie scales and contract negotiation. Coming soon, not live yet.',
  featured: false,
  draft: true,
};
