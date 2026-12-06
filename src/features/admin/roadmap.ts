// The commissioner roadmap shown on the admin dashboard. Edit here and deploy to update it.

export type RoadmapStatus = 'done' | 'next' | 'later' | 'no';
export type RoadmapItem = { title: string; note?: string; status: RoadmapStatus };
export type RoadmapGroup = { name: string; items: RoadmapItem[] };

export const ROADMAP_UPDATED = 'December 6, 2026';

export const ROADMAP: RoadmapGroup[] = [
  {
    name: 'Up next',
    items: [
      { status: 'next', title: 'Check everything on a phone and as a manager', note: 'Log in with a non-commissioner account and try a poll, a questionnaire and a petition; look at the new ballot card, Rivalry page and 12-tile menu on a phone.' },
      { status: 'next', title: 'Vote reminders in Discord', note: 'The bot posts "7 of 12 have voted, closes tomorrow" in the channel. Counts only, no DMs.' },
      { status: 'next', title: 'Charter change log', note: 'When a league vote passes, record what changed and the date so the Constitution page shows its history.' },
      { status: 'next', title: 'Rivalry text from live stats', note: 'The history and trophy write-ups are typed today and go stale. Generate them from Sleeper after each Week 4.' },
    ],
  },
  {
    name: 'Decided',
    items: [
      { status: 'no', title: 'Rivalry Week: no bonus, fixed pairings', note: 'Week 4 counts in the standings like any other game. Teams cannot join or leave a pairing; a replacement manager inherits the rival.' },
      { status: 'no', title: 'Headline tags for Discord routing', note: 'Headlines route by category only.' },
      { status: 'no', title: 'Discord DM reminders', note: 'Not used.' },
      { status: 'no', title: 'Privacy policy update for the bot', note: 'Not needed for now.' },
      { status: 'no', title: 'Forum or comments on headlines', note: 'Discord stays the conversation place.' },
    ],
  },
  {
    name: 'Later',
    items: [
      { status: 'later', title: 'Launch Cap & Contracts', note: 'Still behind the Labs flag. Needs a full test with real numbers before owners see it, then a cap explainer in the nav.' },
      { status: 'later', title: 'Rivalry and trophy posts in Discord', note: 'After Week 4 each year: who holds each trophy.' },
      { status: 'later', title: 'Automatic unread-headline reminders', note: 'Counts only, never public names.' },
      { status: 'later', title: 'Season recap', note: 'A year-end page: champion, best and worst weeks, rivalry results, medals.' },
      { status: 'later', title: 'Check banners on phones', note: 'Champions and Rivalry pages at phone width.' },
    ],
  },
];
