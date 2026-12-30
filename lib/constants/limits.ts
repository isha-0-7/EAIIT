/** The most characters each kind of text may have. Fields and schemas share these. */
export const TEXT_LIMITS = {
  /** Titles, subjects, options and other single lines. The default for a text field. */
  line: 120,
  /** People, cohorts and contacts. */
  name: 80,
  organization: 100,
  template: 60,
  place: 200,
  /** The default for a field with several lines. */
  text: 2000,
  description: 500,
  notes: 1000,
  /** Work that a learner hands in. */
  answer: 10_000,
  search: 100,
  email: 254,
  url: 2048,
} as const;

export const PASSWORD_LENGTH = { min: 12, max: 64 } as const;

export const AI_LIMITS = { cost: 100_000, tokens: 1_000_000_000 } as const;
