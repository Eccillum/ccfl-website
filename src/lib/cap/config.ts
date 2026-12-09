// Merges the saved cap settings over the defaults. Shared by the website and the Cloud Functions so both read the same numbers.
import { DEFAULT_CAP_CONFIG as D, type CapConfig } from './engine';

export function mergeConfig(saved: Partial<CapConfig> | undefined): CapConfig {
  const s = saved ?? {};
  // Version 4: opening deals are 1 year, starting 2027. Older saved settings carried 3, then 2.
  const stale = (s.version ?? 0) < D.version;
  return {
    ...D,
    ...s,
    salaryScale: { ...D.salaryScale, ...s.salaryScale },
    opening: {
      ...D.opening,
      ...s.opening,
      depth: { ...D.opening.depth, ...s.opening?.depth },
      ...(stale ? { years: D.opening.years } : {}),
    },
    ai: { ...D.ai, ...s.ai },
    negotiation: {
      ...D.negotiation,
      ...s.negotiation,
      weights: { ...D.negotiation.weights, ...s.negotiation?.weights },
      patience: { ...D.negotiation.patience, ...(stale ? {} : s.negotiation?.patience) },
      guaranteeBonusRange: { ...D.negotiation.guaranteeBonusRange, ...s.negotiation?.guaranteeBonusRange },
    },
    rookie: {
      ...D.rookie,
      ...s.rookie,
      ...(stale ? { years: D.rookie.years } : {}),
      // Version 4: round 2 now starts at $6M (workbook scale). Older saved settings carried $8M.
      ...(stale && s.rookie?.slotScale ? { slotScale: s.rookie.slotScale.map((r, i) => (i === 1 ? D.rookie.slotScale[1] : r)) } : {}),
    },
    // Version 4: taxi hit $500K, full-season suspension 50%, salaries round to $100K.
    ...(stale ? { taxiCapHit: D.taxiCapHit, suspensionFullSeasonShare: D.suspensionFullSeasonShare, slotSalaries: s.slotSalaries ? s.slotSalaries.map((v, i) => (i === 1 ? D.slotSalaries[1] : v)) : D.slotSalaries } : {}),
    version: D.version,
  };
}
