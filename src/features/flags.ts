// Feature flags for work in progress. A flag is on for one account at a time: the commissioner's own
// switch (Admin > Labs, stored in userPrefs/<email>) or a tester the commissioner picked (Admin > Testers,
// stored on approvedUsers/<email>.flags). It never changes what other visitors see. Add an entry here
// and it shows up on both pages (a flag marked labsOnly stays off the Testers page).
export const FLAGS = [
  {
    key: 'cap',
    label: 'Cap & Contracts',
    description: 'The whole cap and contracts feature: the commissioner cap tool (Admin > Cap) on live Sleeper data, plus the manager Contracts page, player overview and negotiation. Testers get the manager pages only (My Team, Contracts, negotiation); the commissioner tool stays yours.',
  },
  {
    key: 'wrapped',
    label: 'CCFL Wrapped',
    labsOnly: true,
    description: 'The season story: the draft, the moves, your year, legacy and every team. Adds a banner on Home that opens Wrapped on your own team. Only you can switch this on, from here; it is not offered to testers.',
  },
] as const;

/** Flags that can be given to testers (the rest are switched on from Labs only). */
export const TESTER_FLAGS = FLAGS.filter(f => !('labsOnly' in f && f.labsOnly));

export type FlagKey = (typeof FLAGS)[number]['key'];
export type Flags = Partial<Record<FlagKey, boolean>>;
