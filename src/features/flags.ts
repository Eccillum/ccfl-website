// Feature flags for work in progress. A flag is stored per commissioner account (Firestore
// userPrefs/<email>) and only ever applies to that signed-in commissioner. It never changes
// what other visitors see. Add an entry here and it shows up in the commissioner Labs page.
export const FLAGS = [
  {
    key: 'cap',
    label: 'Cap & Contracts',
    description: 'Team cap overview, contracts, negotiation, rookies, trades. Still being built and showing sample numbers.',
  },
] as const;

export type FlagKey = (typeof FLAGS)[number]['key'];
export type Flags = Partial<Record<FlagKey, boolean>>;
