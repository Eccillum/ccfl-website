// Feature flags for work in progress. A flag is stored per commissioner account (Firestore
// userPrefs/<email>) and only ever applies to that signed-in commissioner. It never changes
// what other visitors see. Add an entry here and it shows up in the commissioner Labs page.
export const FLAGS = [
  {
    key: 'cap',
    label: 'Cap & Contracts',
    description: 'Commissioner cap tool (Admin > Cap) runs on live Sleeper data. Manager pages (negotiation, rookies, trades) are still design mockups with sample numbers.',
  },
  {
    key: 'contracts',
    label: 'Manager Contracts page',
    description: 'The Contracts button, a manager’s roster and contracts, the player overview and the negotiation page. Only you see it while this is on.',
  },
] as const;

export type FlagKey = (typeof FLAGS)[number]['key'];
export type Flags = Partial<Record<FlagKey, boolean>>;
