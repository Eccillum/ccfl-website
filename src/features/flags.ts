// Feature flags for work in progress. A flag is on for one account at a time: the commissioner's own
// switch (Admin > Labs, stored in userPrefs/<email>) or a tester the commissioner picked (Admin > Testers,
// stored on approvedUsers/<email>.flags). It never changes what other visitors see. Add an entry here
// and it shows up on both pages.
export const FLAGS = [
  {
    key: 'cap',
    label: 'Cap & Contracts',
    description: 'The whole cap and contracts feature: the commissioner cap tool (Admin > Cap) on live Sleeper data, plus the manager Contracts page, player overview and negotiation. Testers get the manager pages only (My Team, Contracts, negotiation); the commissioner tool stays yours.',
  },
  {
    key: 'wrapped',
    label: 'CCFL Wrapped',
    description: 'The season story: the draft, the moves, your year, legacy and every team. Adds a banner on Home that opens Wrapped on your own team. Switch it on for yourself here; to let a manager see it, turn it on for them under Testers.',
  },
] as const;


export type FlagKey = (typeof FLAGS)[number]['key'];
export type Flags = Partial<Record<FlagKey, boolean>>;
