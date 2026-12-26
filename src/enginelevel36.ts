// enginelevel36.ts - ?cars27=1's car trims for the engine level (enginelevel.ts), dB, baked as the
// other cars' are (tools/enginelevelbake.mjs trim, with ?cars27=1) and kept apart from the
// generated enginelevel-data.ts so the data file holds only the cars in the plain roster.

/** The five cars' trims: the level correction and the character offset. */
export const CARS36_TRIM: Record<string, number> = {
  'freeari-f40': 0.06,
  'macaren-f1': -0.4,
  'nissun-gtarr34': 1.35,
  'lamburghini-countash': 0.11,
  'porch-930': 1.1,
};

/** The five cars' extra trims at idle. */
export const CARS36_IDLE_TRIM: Record<string, number> = {
  'freeari-f40': -1.34,
  'macaren-f1': -5.04,
  'nissun-gtarr34': -0.93,
  'lamburghini-countash': -4.28,
  'porch-930': -1.39,
};
