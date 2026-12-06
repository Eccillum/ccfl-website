// The commissioner roadmap shown on the admin dashboard. Edit here and deploy to update it.

export type RoadmapStatus = 'done' | 'next' | 'later' | 'no';
export type RoadmapItem = { title: string; note?: string; status: RoadmapStatus };
export type RoadmapGroup = { name: string; items: RoadmapItem[] };

export const ROADMAP_UPDATED = 'December 2026';

export const ROADMAP: RoadmapGroup[] = [
  {
    name: 'Shipped',
    items: [
      { status: 'done', title: 'Polls and questionnaires', note: 'Polls live inside Headlines; owners answer surveys on the site.' },
      { status: 'done', title: 'Read tracking', note: 'Admin > Reads shows who opened each headline, with a 24-hour reminder limit.' },
      { status: 'done', title: 'Discord link and bot', note: 'Linking tested. Owners link with a code; the bot posts headlines, polls and Sleeper feeds. "Don\'t post to Discord" switch on each headline.' },
      { status: 'done', title: 'Editable Charter', note: 'Admin > Charter. Revised draft is live, pending a league vote, and the bot posts it with /charter.' },
      { status: 'done', title: 'Rivalry cards and trophies', note: 'Six pairs with live Sleeper stats; the trophies sit on the holder\'s shelf.' },
      { status: 'done', title: 'Rivalry page open to everyone', note: 'In the footer, on every profile, and on this dashboard.' },
      { status: 'done', title: 'League votes, petitions and acknowledgments', note: 'Official votes enforce the quorum, window and pass level and show a ruling; owners can petition (3 signatures); "I have read this" confirmations.' },
      { status: 'done', title: 'Headlines, Managers, nav order and section banners' },
    ],
  },
  {
    name: 'Up next',
    items: [
      { status: 'next', title: 'Vote on the revised Charter', note: 'Open an official league vote from Admin > Polls once the Charter is saved. Charter 1.6 needs 9 of 12 owners and two-thirds.' },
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
      { status: 'later', title: 'Rivalry and trophy posts in Discord' },
      { status: 'later', title: 'Automatic unread-headline reminders', note: 'Counts only, never public names.' },
      { status: 'later', title: 'Countdown banners and an engagement dashboard' },
      { status: 'later', title: 'Cap explainer in the nav', note: 'Once the cap flag is ready.' },
      { status: 'later', title: 'Cleanup', note: 'Trophy Room jerseys and decor, compare Standings and History to the boards, check the draft grades, move editor images to Firebase Storage, check banners on phones.' },
    ],
  },
];
