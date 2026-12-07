// The commissioner roadmap shown on the admin dashboard. Edit here and deploy to update it.

export type RoadmapKind = 'done' | 'now' | 'next' | 'later';
export type RoadmapItem = { title: string; note?: string; chips?: string[]; needs?: string; to?: string; toLabel?: string };
export type RoadmapGroup = { name: string; caption: string; kind: RoadmapKind; items: RoadmapItem[] };

export type RoadItem = RoadmapItem & { id: string; stage: RoadmapKind };
export const STAGES: Array<{ kind: RoadmapKind; name: string; caption: string }> = [
  { kind: 'done', name: 'Shipped', caption: 'Live or built' },
  { kind: 'now', name: 'Building now', caption: 'In progress' },
  { kind: 'next', name: 'Up next', caption: 'Build order' },
  { kind: 'later', name: 'Later', caption: 'Ideas backlog' },
];

export const ROADMAP: RoadmapGroup[] = [
  {
    name: 'Shipped',
    caption: 'Live or built',
    kind: 'done',
    items: [
      { title: 'Ready on the site', chips: ['Polls', 'Questionnaires', 'Headline tags', 'Read tracking', 'Engagement', 'Rivalry page', 'Champions trophy', 'Testers & flags', 'Loader', 'Preset banners'] },
    ],
  },
  {
    name: 'Building now',
    caption: 'In progress',
    kind: 'now',
    items: [
      {
        title: 'Discord vote reminders',
        note: 'Live. Posts "7 of 12 have voted, closes tomorrow" in the Discord channel, checked once an hour. Watch the next open poll to see it fire.',
        chips: ['Discord', 'Functions'],
      },
    ],
  },
  {
    name: 'Up next',
    caption: 'Build order',
    kind: 'next',
    items: [
      { title: 'Check everything on a phone and as a manager', note: 'Log in with a non-commissioner account and try a poll, a questionnaire and a petition; look at the ballot card, Rivalry page and menu on a phone.', chips: ['Site'] },
      { title: 'Calendar-fed banners', note: 'Live. Banners come from the commissioner calendar for owner-facing events, 30 days out, behind the Cap flag. Dates are confirmed for now and can be edited any time on the Calendar page.', chips: ['Banners', 'Calendar', 'Cap'], to: '/admin/calendar', toLabel: 'Calendar' },
      { title: 'Charter change log', note: 'When a league vote passes, record what changed and the date so the Constitution page shows its history.', chips: ['Site', 'Admin'], to: '/constitution', toLabel: 'Charter page' },
      { title: 'Rivalry text from live stats', note: 'The history and trophy write-ups are typed today and go stale. Generate them from Sleeper after each Week 4.', chips: ['Site'] },
      { title: 'Launch Cap & Contracts', note: 'Still behind the Labs flag. Needs a full test with real numbers, then a cap explainer in the nav.', chips: ['Site', 'Admin', 'Cap'], needs: 'Cap rules finalized', to: '/admin/labs', toLabel: 'Labs' },
    ],
  },
  {
    name: 'Later',
    caption: 'Ideas backlog',
    kind: 'later',
    items: [
      { title: 'Rivalry and trophy posts in Discord' },
      { title: 'Unread-headline reminders' },
      { title: 'Season recap page' },
      { title: 'Banners on phones' },
      { title: 'Reminders for questionnaires' },
    ],
  },
];

/** The starting roadmap, used until the commissioner saves an edit (then Firestore holds it). */
export const SEED_ITEMS: RoadItem[] = ROADMAP.flatMap(g => g.items.map((i, n) => ({ ...i, id: `${g.kind}-${n}`, stage: g.kind })));
