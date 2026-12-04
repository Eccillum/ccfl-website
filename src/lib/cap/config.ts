// Merges the saved cap settings over the defaults. Shared by the website and the Cloud Functions so both read the same numbers.
import { DEFAULT_CAP_CONFIG as D, type CapConfig } from './engine';

export function mergeConfig(saved: Partial<CapConfig> | undefined): CapConfig {
  const s = saved ?? {};
  // Version 2: opening deals are 2 years. Older saved settings still carried the first draft's 3.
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
    rookie: { ...D.rookie, ...s.rookie, ...(stale ? { years: D.rookie.years } : {}) },
    version: D.version,
  };
}
