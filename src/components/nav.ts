export const MAIN_NAV = [
  { label: 'Profiles', to: '/profiles' },
  { label: 'Standings', to: '/standings' },
  { label: 'Champs', to: '/champions' },
  { label: 'Updates', to: '/updates' },
  { label: 'Draft', to: '/draft' },
  { label: 'Records', to: '/records' },
] as const;

export const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin', end: true },
  { label: 'Updates', to: '/admin/updates' },
  { label: 'Rivalry', to: '/admin/rivalries' },
  { label: 'Champions', to: '/admin/champions' },
  { label: 'League', to: '/admin/league' },
  { label: 'Users', to: '/admin/users' },
] as const;
