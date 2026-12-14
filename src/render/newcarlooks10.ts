// render/newcarlooks10.ts - CAR BATCH 9's bodies from above (newcars10.ts), each its own painter,
// built from the earlier batches' helpers (render/newcarlooks.ts planBody; render/rxcarlooks.ts
// hatchCabin; render/beginnerlooks.ts roundPlan and roundLamps): the Quattro's flared box, the
// Metro's little hatch, the RS200's wedge and wing, the E30 M3's flared saloon, the four saloons
// and the two 2.0 hatches.
import { CHR, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { INK, MESH, inside, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { hatchCabin, folkPlan } from "./rxcarlooks.ts";
import { roundLamps, roundPlan } from "./beginnerlooks.ts";

/**
 * A boxy body's plan with its arches' flares: the half width at a share of the length (0 tail, 1
 * nose), `flare` wider over the wheel arches than between them.
 * @param share along the car, 0..1
 * @param flare how much wider the arches stand, 0..1
 * @returns the half width, 0..1
 */
function flaredPlan(share: number, flare: number): number {
  const arch = Math.max(inside(share, 0.08, 0.3, 0.03), inside(share, 0.68, 0.92, 0.03));
  return (1 - flare + flare * arch) * folkPlan(share, 0.03) / 0.97;
}

/**
 * ORDI KWATTRO 2.1 TURBO (Audi Quattro): the flat boxy coupe with its flared arches, the
 * notchback's short rear window, the four rectangular headlamps and the black grille, the wide
 * tail bar, the little boot spoiler.
 * @param spr the painting context
 */
function paintKwattro(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * flaredPlan(x / (len - 1), 0.07));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.24, roofTo: 0.5, screenTo: 0.64, half: 0.64 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 4]) block(along(0.68), y, along(0.26), 1, SHINE);
  block(len - 3, 4, 2, wid - 8, MESH);
  for (const y of [2, wid - 4]) {
    block(len - 4, y, 3, 2, HEAD);
    block(len - 4, y + (y < mid ? 3 : -3), 3, 2, HEAD);
  }
  block(0, 2, 2, wid - 4, TAIL);
  block(2, 3, 1, wid - 6, INK);
}

/**
 * EM-GEE METROW TURBO (MG Metro Turbo): the little boxy hatch, the turbo's raised bonnet bulge,
 * the silver side stripe (the second colour), the round lamps and the small tail lamps.
 * @param spr the painting context
 */
function paintMetro(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.07));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.14, roofTo: 0.56, screenTo: 0.7, half: 0.74 },
    spr.roofShade);
  block(along(0.74), mid - 3, along(0.14), 7, INK);
  block(along(0.74), mid - 3, along(0.14), 1, SHINE);
  for (const y of [1, wid - 2]) block(along(0.12), y, along(0.62), 1, trim);
  roundLamps(spr, 2, 3);
  block(len - 2, mid - 3, 1, 7, MESH);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
}

/**
 * FJORD ARR-ESS 200 (Ford RS200): the low mid-engined wedge - the louvred engine cover behind the
 * cabin, the big rear wing on its end plates, the front spoiler, the wide flared arches, the
 * little cabin up front.
 * @param spr the painting context
 */
export function paintRs200(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, outline, paint, block, along } = spr;
  planBody(spr, (x) => mid * flaredPlan(x / (len - 1), 0.1));
  hatchCabin(spr, { rear: 0.3, roofFrom: 0.4, roofTo: 0.52, screenTo: 0.68, half: 0.6 },
    spr.roofShade);
  // the engine cover's louvres, the wing, the stripes
  for (let x = along(0.1); x < along(0.28); x += 2) block(x, mid - 6, 1, 13, INK);
  block(0, 1, 5, wid - 2, outline);
  block(1, 2, 3, wid - 4, paint);
  block(0, 1, 5, 1, INK);
  block(0, wid - 2, 5, 1, INK);
  for (const y of [mid - 4, mid + 3]) block(along(0.7), y, along(0.24), 1, trim);
  block(len - 2, 3, 2, wid - 6, MESH);
  for (const y of [2, wid - 5]) block(len - 5, y, 3, 3, HEAD);
}

/**
 * BMV EM3 E30 (BMW M3 E30): the square-cut coupe-saloon with its flared arches, the tall boot's
 * wing, the twin kidney grilles between the four round lamps, the short bonnet.
 * @param spr the painting context
 */
function paintEm3e30(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * flaredPlan(x / (len - 1), 0.05));
  hatchCabin(spr, { rear: 0.14, roofFrom: 0.26, roofTo: 0.5, screenTo: 0.64, half: 0.7 },
    spr.roofShade);
  block(0, 2, 2, wid - 4, trim);
  block(2, 2, 1, wid - 4, INK);
  block(along(0.12), 5, 1, wid - 10, INK);
  for (const y of [mid - 4, mid + 3]) {
    block(len - 3, y, 2, 3, CHR);
    block(len - 2, y + 1, 1, 1, MESH);
  }
  for (const y of [2, wid - 6]) {
    block(len - 4, y, 2, 2, HEAD);
    block(len - 4, y + 2, 2, 2, HEAD);
  }
  for (const y of [1, wid - 6]) block(0, y, 2, 5, TAIL);
}

/**
 * ALPHA ROMERO 155 TWIN SPARK (Alfa Romeo 155): the wedge saloon with its high tail and lip
 * spoiler, the V-shaped shield grille between the slim lamps, the bonnet's two creases.
 * @param spr the painting context
 */
function paintAlfa155(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.06, 0.11));
  hatchCabin(spr, { rear: 0.12, roofFrom: 0.24, roofTo: 0.5, screenTo: 0.64, half: 0.68 },
    spr.roofShade);
  block(0, 3, 2, wid - 6, INK);
  for (const y of [mid - 5, mid + 4]) block(along(0.68), y, along(0.26), 1, SHINE);
  block(len - 3, mid - 2, 3, 5, MESH);
  block(len - 2, mid - 1, 1, 3, CHR);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 4, HEAD);
  for (const y of [1, wid - 6]) block(0, y, 2, 5, TAIL);
}

/**
 * HONDER ACCORDE 2.0I (Honda Accord 6th gen): the smooth four-door saloon with its long bonnet,
 * the slim wrap-round lamps, the single chrome bar of the grille, the full-width tail.
 * @param spr the painting context
 */
function paintAccord(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  // the long low nose: the nose rounds off over a sixth of the length, the bonnet runs far forward
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.07, 0.17));
  hatchCabin(spr, { rear: 0.15, roofFrom: 0.3, roofTo: 0.52, screenTo: 0.7, half: 0.7 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 4]) block(along(0.72), y, along(0.24), 1, SHINE);
  block(along(0.14), 4, 1, wid - 8, INK);
  block(len - 2, mid - 4, 1, 9, CHR);
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 3, HEAD);
  block(0, 2, 2, wid - 4, TAIL);
}

/**
 * NISSUN PRIMERAH 2.0 GT (Nissan Primera P10): the four-door saloon with its tall boot and short
 * bonnet, the broad glass, the slim lamps either side of the small grille.
 * @param spr the painting context
 */
function paintPrimerah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  // the short tail: the glass runs almost to the end, the boot a stub behind it
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.05, 0.09));
  hatchCabin(spr, { rear: 0.07, roofFrom: 0.2, roofTo: 0.5, screenTo: 0.66, half: 0.7 },
    spr.roofShade);
  block(along(0.05), 4, 1, wid - 8, INK);
  block(0, 4, 2, wid - 8, INK);
  for (const y of [mid - 5, mid + 4]) block(along(0.7), y, along(0.24), 1, SHINE);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 4, HEAD);
  block(len - 2, mid - 3, 1, 7, MESH);
  for (const y of [1, wid - 6]) block(0, y, 2, 5, TAIL);
}

/**
 * VAXHAUL VECTRAH 2.0 (Vauxhall Vectra B): the rounded four-door saloon with its long boot and
 * its wrap-round lamps, the bonnet's centre crease, the narrow grille.
 * @param spr the painting context
 */
function paintVectrah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.08, 0.11));
  // the swept roof: the cabin narrows to the rear, the glass tapering with it
  hatchCabin(spr, { rear: 0.2, roofFrom: 0.32, roofTo: 0.52, screenTo: 0.66, half: 0.62 },
    spr.roofShade);
  block(along(0.7), mid, along(0.22), 1, SHADE_SOFT);
  // the rear spoiler on the boot lid: a blade across the tail
  block(0, 2, 3, wid - 4, INK);
  block(2, 2, 1, wid - 4, trim);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 4, HEAD);
  block(len - 2, mid - 3, 1, 7, MESH);
  block(len - 1, mid - 2, 1, 5, CHR);
  for (const y of [1, wid - 6]) block(3, y, 2, 5, TAIL);
}

/**
 * RENOLT LAGOONA 2.0 16V (Renault Laguna I): the five-door liftback, the long roof running on to
 * its sloping hatch, the diamond badge on the nose, the wrap-round lamps.
 * @param spr the painting context
 */
function paintLagoona(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.07, 0.1));
  // the liftback: the roof runs on over the sloping hatch glass to the shut line at the tail
  hatchCabin(spr, { rear: 0.0, roofFrom: 0.12, roofTo: 0.58, screenTo: 0.72, half: 0.72 },
    spr.roofShade);
  block(along(0.015), 3, 1, wid - 6, INK);
  for (const y of [mid - 7, mid + 7]) block(along(0.13), y, along(0.44), 1, third);
  block(along(0.76), mid, along(0.18), 1, SHADE_SOFT);
  block(len - 2, mid - 1, 2, 3, CHR);
  block(len - 3, mid - 4, 1, 9, MESH);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 4, HEAD);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * CITRONE XSARAH VTS (Citroen Xsara VTS): the short three-door hatch, its bonnet's power bulge
 * (two raised lines), the rake of the rear glass over the stubby tail, the double-chevron nose.
 * @param spr the painting context
 */
export function paintXsarah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.07, 0.1));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.14, roofTo: 0.52, screenTo: 0.66, half: 0.7 },
    spr.roofShade);
  for (const y of [mid - 4, mid + 3]) block(along(0.7), y, along(0.24), 1, SHINE);
  block(along(0.7), mid - 3, along(0.24), 7, SHADE_SOFT);
  block(len - 2, mid - 2, 2, 2, CHR);
  block(len - 3, mid - 4, 1, 9, MESH);
  for (const y of [1, wid - 5]) block(len - 5, y, 4, 4, HEAD);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/** Batch 9's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH9_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['ordi-kwattro', { paint: paintKwattro, bare: true }],
  ['emgee-metro', { paint: paintMetro, bare: true }],
  ['fjord-rs200', { paint: paintRs200, bare: true }],
  ['bmv-em3e30', { paint: paintEm3e30, bare: true }],
  ['alpha-155ts', { paint: paintAlfa155, bare: true }],
  ['honder-accord', { paint: paintAccord, bare: true }],
  ['nissun-primerah', { paint: paintPrimerah, bare: true }],
  ['vaxhaul-vectrah', { paint: paintVectrah, bare: true }],
  ['renolt-lagoona', { paint: paintLagoona, bare: true }],
  ['citrone-xsarah', { paint: paintXsarah, bare: true }],
];
