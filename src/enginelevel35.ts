// enginelevel35.ts - ?cars26=1's car trims for the engine level (enginelevel.ts), dB, baked as
// the other cars' are (tools/enginelevelbake.mjs trim, with ?cars26=1) and kept apart from the
// generated enginelevel-data.ts so the data file holds only the cars in the plain roster.

/** The six cars' trims: the level correction and the character offset. */
export const CARS35_TRIM: Record<string, number> = {
  'jagwar-etype': 0.43,
  'jagwar-xtype': 1.23,
  'lotuss-eliss': -0.76,
  'lotuss-espree': 0.9,
  'aston-db5': 0.63,
  'aston-dbs': -0.12,
};

/** The six cars' extra trims at idle. */
export const CARS35_IDLE_TRIM: Record<string, number> = {
  'jagwar-etype': -1.59,
  'jagwar-xtype': -1.2,
  'lotuss-eliss': 0.89,
  'lotuss-espree': -1.94,
  'aston-db5': -1.64,
  'aston-dbs': -4.38,
};
