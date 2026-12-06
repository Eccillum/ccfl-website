// Feature flags for work in progress. A flag is stored per commissioner account (Firestore
// userPrefs/<email>) and only ever applies to that signed-in commissioner. It never changes
// what other visitors see. Add an entry here and it shows up in the commissioner Labs page.
export const FLAGS = [
  {
    key: 'cap',
    label: 'Cap & Contracts',
    description: 'The whole cap and contracts feature: the commissioner cap tool (Admin > Cap) on live Sleeper data, plus the manager Contracts page, player overview and negotiation. Only you see it while this is on.',
  },
  {
    key: 'rivalry',
    label: 'Rivalry Week',
    description: 'The Rivalry Week page and its links (menu, footer, profile). Unfinished, so it stays hidden from everyone but you while this is on.',
  },
  {
    key: 'rivalries',
    label: 'Rivalries',
    description: 'The Rivalries tile on team profiles (jumps to the head-to-head records). Only you see it while this is on.',
  },
] as const;

export type FlagKey = (typeof FLAGS)[number]['key'];
export type Flags = Partial<Record<FlagKey, boolean>>;
