// render/coverlooks.ts - THE LOOKS OF THE TYRE-MADE COVERS (oil, a radiator's water, glass) in one
// place: the GPU field draws them on the ground (render/glfield.ts: its shader is written from
// these), and a bridge's or tunnel's own ground is painted with the same (render/ground/
// deckcovers.ts) - one look for one thing wherever it lies (owner 11-08: "it should work like any
// other surface"). RGB 0..1; a look is its body, mixed toward its sheen on the sheen's squares
// (by sheenShare), its alpha (+ thickAlpha when the cover is thick), and its rim where a square's
// neighbour is bare ground.
export const OIL_LOOK = { body: [0.04, 0.02, 0.06], sheen: [0.27, 0.10, 0.40],
  rim: [0.32, 0.14, 0.48, 0.9], sheenShare: 0.75, alpha: 0.86, thickAlpha: 0.1 };
export const WATER_LOOK = { body: [0.16, 0.26, 0.44], sheen: [0.40, 0.54, 0.72],
  rim: [0.08, 0.12, 0.20, 0.45], sheenShare: 0.3, alpha: 0.28, thickAlpha: 0.22 };
// a tanker's diesel (a brown tint and a violet-green sheen, seen on dark tarmac too) and its milk
// (opaque off-white): cargo.md; their rims, where a square meets bare ground, are thin, so the edge
// of a pool fades instead of ending in a line
export const FUEL_LOOK = { body: [0.16, 0.11, 0.04], sheen: [0.58, 0.52, 0.80],
  rim: [0.45, 0.40, 0.62, 0.30], sheenShare: 0.7, alpha: 0.6, thickAlpha: 0.14 };
export const MILK_LOOK = { body: [0.93, 0.92, 0.88], sheen: [1.0, 1.0, 0.97],
  rim: [0.93, 0.92, 0.88, 0.3], sheenShare: 0.35, alpha: 0.88, thickAlpha: 0.06 };
// the four liquids' looks in the order the field's shader indexes them: water, oil, fuel, milk
export const LIQUID_LOOKS = [WATER_LOOK, OIL_LOOK, FUEL_LOOK, MILK_LOOK];
// a liquid SOAKED into soft ground (?fluidsoak, world/oil.ts): a darker stain of the ground, no
// sheen, its rim a faint edge so the stain ends soft; body 0..1 rgb and alpha, by liquid
export const STAIN_LOOK = {
  oil: { body: [0.07, 0.045, 0.03], alpha: 0.6, rim: 0.3 },
  fuel: { body: [0.2, 0.14, 0.06], alpha: 0.4, rim: 0.2 },
  milk: { body: [0.9, 0.88, 0.8], alpha: 0.38, rim: 0.2 },
};
// what a liquid's splash and bow wave are made of (?fluidsoak, render/watersplash.ts): the colour
// of its droplets and crest, 'r,g,b', and the share of white its ripple and crest mix in (water
// 0.35 clear / 0.5 muddy): oil dark brown-black with no white, diesel pale amber and a violet-
// green sheen on a few drops, milk white
export const SPLASH_LOOK = {
  oil: { rgb: '38,26,16', white: 0.08, sheen: null as string | null },
  fuel: { rgb: '214,178,96', white: 0.2, sheen: '150,134,204' },
  milk: { rgb: '246,244,236', white: 0.0, sheen: null as string | null },
};
// glass: pale specks GLASS_PX to a square's side, on `share` of them
export const GLASS_LOOK = { pale: [0.80, 0.87, 0.93], share: 0.05, px: 8 };

/**
 * Numbers as a GLSL list (the shader's literals).
 * @param values the numbers
 * @returns "a, b, c" with two decimals
 */
export const glslList = (values: number[]): string =>
  values.map((value) => value.toFixed(2)).join(', ');
