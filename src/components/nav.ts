// Most-visited first. Everything else lives in the Home menu.
export const MAIN_NAV = [
  { label: 'Standings', to: '/standings' },
  { label: 'Headlines', to: '/headlines' },
  { label: 'Managers', to: '/managers' },
  { label: 'Draft', to: '/draft' },
  { label: 'Records', to: '/records' },
  { label: 'Champs', to: '/champions' },
] as const;

/** The few places visited most. Everything else is under "More". */
export const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin', end: true },
  { label: 'Headlines', to: '/admin/updates' },
  { label: 'Polls', to: '/admin/polls' },
  { label: 'Questionnaires', to: '/admin/questionnaires' },
  { label: 'Users', to: '/admin/users' },
] as const;

export const ADMIN_MORE = [
  { label: 'Reads', to: '/admin/reads' },
  { label: 'Engagement', to: '/admin/engagement' },
  { label: 'Calendar', to: '/admin/calendar' },
  { label: 'Banners', to: '/admin/banners' },
  { label: 'Rollover', to: '/admin/rollover' },
  { label: 'Roadmap', to: '/admin/roadmap' },
  { label: 'Charter', to: '/admin/charter' },
  { label: 'League', to: '/admin/league' },
  { label: 'Cap', to: '/admin/cap', flag: 'cap' },
  { label: 'Loader', to: '/admin/commish' },
  { label: 'Testers', to: '/admin/testers' },
  { label: 'Labs', to: '/admin/labs' },
] as const;
