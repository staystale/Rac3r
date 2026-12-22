// highway/fieldkinds.ts - the kinds of farm field and how they are looked at: shared by the
// highway's fields (highway/fields.ts) and the countryside round a level (world/countryside.ts),
// so both lay the same patchwork.

// the kinds and their weights
export const FIELD_T: [string, number][] = [
  ["wheat", 0.24],
  ["plough", 0.18],
  ["rapeseed", 0.12],
  ["meadow", 0.2],
  ["pasture", 0.18],
  ["yard", 0.08],
];
// [physics surface, look]. Looks REUSE the grass / long grass / mud textures, recoloured
// (render.ts SURFACE_ART wheat / rapeseed / pastureG / plough). Ploughed = MUD: look = grip.
export const FIELD_SURF: Record<string, [string, string | null]> = {
  wheat: ["grassLong", "wheat"],
  rapeseed: ["grassLong", "rapeseed"],
  meadow: ["grassLong", null],
  plough: ["mud", "plough"],
  pasture: ["grass", "pastureG"],
  yard: ["gravel", null],
};
// m: the long grass border round a field, its hedge stands in it
export const HEDGE_W = 2.5;

/**
 * One entry of a weighted table.
 * @param rand a random stream, 0..1
 * @param table [kind, weight] rows
 * @returns the kind
 */
export const pickW = (rand: () => number, table: [string, number][]): string => {
  let roll = rand() * table.reduce((sum, entry) => sum + entry[1], 0);
  for (const [kind, weight] of table) if ((roll -= weight) <= 0) return kind;
  return table[0][0];
};
