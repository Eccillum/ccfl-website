export const MAIN_NAV = [
  { label: 'Profiles', to: '/profiles' },
  { label: 'Standings', to: '/standings' },
  { label: 'Champs', to: '/champions' },
  { label: 'Updates', to: '/updates' },
  { label: 'Draft', to: '/draft' },
  { label: 'Records', to: '/records' },
  { label: 'Polls', to: '/polls' },
] as const;

export const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin', end: true },
  { label: 'Updates', to: '/admin/updates' },
  { label: 'Reads', to: '/admin/reads' },
  { label: 'Polls', to: '/admin/polls' },
  { label: 'Surveys', to: '/admin/questionnaires' },
  { label: 'League', to: '/admin/league' },
  { label: 'Users', to: '/admin/users' },
  { label: 'Cap', to: '/admin/cap', flag: 'cap' },
  { label: 'Labs', to: '/admin/labs' },
] as const;
