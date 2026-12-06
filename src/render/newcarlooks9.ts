// render/newcarlooks9.ts - CAR BATCH 7's bodies from above (newcars9.ts), each its own painter,
// built from the earlier batches' helpers (render/newcarlooks.ts planBody; render/rxcarlooks.ts
// hatchCabin and folkPlan; render/beginnerlooks.ts roundPlan and roundLamps): the boxy 4x4s'
// roof rails and spare wheels, the pickup's open bed, the saloon, the hatch, the Countryman's
// white roof and the two trucks' cabs and loads.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { INK, MESH, STEEL, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { hatchCabin, folkPlan } from "./rxcarlooks.ts";
import { roundLamps, roundPlan } from "./beginnerlooks.ts";

/**
 * TOYOTER HYLUX (Toyota Hilux Double Cab): the open load bed behind the cab - its dark floor,
 * ribs and tailgate - the four-door cab, the black arch flares (the second colour), the bonnet's
 * shut lines, the grille's bar between the lamps.
 * @param spr the painting context
 */
function paintHylux(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  // the bed: the dark floor with its ribs and the side walls' inner edge, the tailgate across
  block(2, 2, along(0.3), wid - 4, INK);
  for (let x = 4; x < along(0.3); x += 4) block(x, 3, 1, wid - 6, STEEL);
  for (const y of [1, wid - 2]) block(1, y, along(0.31), 1, trim);
  block(0, 1, 2, wid - 2, trim);
  hatchCabin(spr, { rear: 0.33, roofFrom: 0.38, roofTo: 0.6, screenTo: 0.7, half: 0.74 },
    spr.roofShade);
  // the bonnet's shut lines and the grille, the lamps
  for (const y of [mid - 5, mid + 5]) block(along(0.72), y, along(0.24), 1, INK);
  block(len - 2, mid - 4, 2, 9, MESH);
  block(len - 2, mid - 1, 1, 3, CHR);
  for (const y of [1, wid - 5]) block(len - 4, y, 3, 4, HEAD);
  for (const y of [1, wid - 3]) block(0, y, 2, 2, TAIL);
}

/**
 * STRANGE ROVER CLASSIC (Range Rover Classic): the upright box with its two-piece tailgate's shut
 * line, the long flat bonnet and its centre crease, the square lamps either side of the
 * eggcrate grille, the dark lower panels (the second colour) along the flanks.
 * @param spr the painting context
 */
function paintRrClassic(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.02));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.06, roofTo: 0.62, screenTo: 0.72, half: 0.76 },
    spr.roofShade);
  for (const y of [0, wid - 1]) block(along(0.1), y, along(0.5), 1, trim);
  block(along(0.045), 3, 1, wid - 6, INK);
  block(along(0.045), mid, 2, 1, SHADE_SOFT);
  block(along(0.76), mid, along(0.2), 1, SHADE_SOFT);
  for (const y of [2, wid - 6]) block(len - 4, y, 3, 4, HEAD);
  block(len - 2, mid - 5, 2, 11, MESH);
  block(len - 1, mid - 5, 1, 11, CHR);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * LEND ROVER DISCOVERER (Land Rover Discovery 1): the stepped roof with its alpine lights (the
 * glass strips either side of the rear roof), the roof rails, the spare wheel on the tailgate,
 * the bonnet's wide crease, the lamps and the grille.
 * @param spr the painting context
 */
function paintDiscoverer(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.07, roofTo: 0.62, screenTo: 0.72, half: 0.76 },
    spr.roofShade);
  // the alpine lights in the rear roof's corners, the roof rails, the spare wheel
  for (const y of [mid - 8, mid + 7]) block(along(0.08), y, along(0.14), 2, GLASS);
  for (const y of [mid - 6, mid + 6]) block(along(0.08), y, along(0.5), 1, trim);
  block(-2, mid - 4, 3, 9, INK);
  block(-2, mid - 2, 3, 5, MESH);
  block(along(0.78), mid - 4, along(0.12), 9, SHADE_SOFT);
  for (const y of [2, wid - 6]) block(len - 4, y, 3, 4, HEAD);
  block(len - 2, mid - 4, 2, 9, MESH);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * NISSUN PATROLL Y61 (Nissan Patrol GR): the big upright wagon with the spare wheel on its
 * swing-out rear door, the roof rails, the bonnet's raised centre, the wide grille between the
 * big square lamps, the grey arch flares (the second colour).
 * @param spr the painting context
 */
function paintPatroll(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  for (const [from, until] of [[0.12, 0.3], [0.66, 0.92]]) {
    block(along(from), 0, along(until - from), 1, trim);
    block(along(from), wid - 1, along(until - from), 1, trim);
  }
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.07, roofTo: 0.66, screenTo: 0.75, half: 0.78 },
    spr.roofShade);
  for (const y of [mid - 7, mid + 7]) block(along(0.08), y, along(0.56), 1, INK);
  block(-2, mid - 5, 3, 11, INK);
  block(-2, mid - 2, 3, 5, MESH);
  block(along(0.78), mid - 3, along(0.14), 7, SHADE_SOFT);
  for (const y of [2, wid - 6]) block(len - 4, y, 3, 4, HEAD);
  block(len - 2, mid - 5, 2, 11, MESH);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * PUGOAT 405 MI16 (Peugeot 405 saloon): the clean three-box saloon - the long bonnet's two
 * creases, the short boot with its lip spoiler, the slim wrap-round lamps, the twin-bar grille.
 * @param spr the painting context
 */
function paint405(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.05, 0.08));
  hatchCabin(spr, { rear: 0.14, roofFrom: 0.24, roofTo: 0.5, screenTo: 0.64, half: 0.68 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 4]) block(along(0.67), y, along(0.27), 1, SHINE);
  block(along(0.12), 4, 1, wid - 8, INK);
  block(0, 3, 2, wid - 6, INK);
  for (const y of [1, wid - 6]) block(len - 5, y, 4, 5, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  block(len - 2, mid - 1, 1, 3, CHR);
  for (const y of [1, wid - 6]) block(0, y, 2, 5, TAIL);
}

/**
 * CITRONE ZEE-EX 16V (Citroen ZX): the short wedge hatch - the steeply raked rear glass over the
 * stubby tail, the wide nose with its slim lamps, the bonnet's two creases.
 * @param spr the painting context
 */
function paintZx(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.07, 0.1));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.16, roofTo: 0.52, screenTo: 0.66, half: 0.68 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 4]) block(along(0.7), y, along(0.24), 1, SHINE);
  block(along(0.05), 4, 1, wid - 8, INK);
  for (const y of [1, wid - 6]) block(len - 5, y, 4, 5, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  block(len - 2, mid - 1, 1, 3, CHR);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * MINNIE COUNTRYMAN COOPED S ALL4 (Mini Countryman R60): the chunky crossover with its white roof
 * (the second colour) over the red body, the roof rails, the two big round lamps and the
 * hexagonal grille, the vertical tail lamps.
 * @param spr the painting context
 */
function paintCountryman(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.07, 0.1));
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.1, roofTo: 0.58, screenTo: 0.7, half: 0.72 }, trim);
  for (const y of [mid - 7, mid + 7]) block(along(0.12), y, along(0.44), 1, INK);
  block(along(0.74), mid - 5, along(0.2), 1, SHINE);
  block(along(0.74), mid + 4, along(0.2), 1, SHINE);
  roundLamps(spr, 2, 4);
  block(len - 2, mid - 4, 2, 9, MESH);
  block(len - 1, mid - 4, 1, 9, CHR);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * KAMASS 4326 (KamAZ-4326): the cab-over cab at the nose - its flat roof, the windscreen, the
 * grille and the big round lamps - and the long cargo body behind it under its tilt (the second
 * colour), the spare wheel behind the cab, the high mudguards over the wheels.
 * @param spr the painting context
 */
function paintKamass(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.02));
  // the cargo body under its tilt: ribs and the rear flap
  block(2, 2, along(0.74), wid - 4, trim);
  for (let x = 6; x < along(0.74); x += 6) block(x, 2, 1, wid - 4, SHADE_SOFT);
  block(2, 2, along(0.74), 1, SHINE);
  block(0, 2, 2, wid - 4, INK);
  // the cab: roof, windscreen, grille, lamps
  block(along(0.78), 2, along(0.17), wid - 4, spr.roofShade);
  block(along(0.78), 2, along(0.17), 1, SHINE);
  block(along(0.94), 3, 3, wid - 6, GLASS);
  block(len - 2, 3, 2, wid - 6, MESH);
  for (const y of [2, wid - 5]) block(len - 3, y, 2, 3, HEAD);
  block(along(0.745), mid - 4, 4, 9, INK);
  for (const y of [mid - 5, mid + 4]) block(0, y, 1, 2, TAIL);
}

/**
 * MERSHADY UNIMUG U1300 L (Mercedes-Benz Unimog 435): the short cab-over cab with its rounded
 * roof and the sun visor, the flat load bed behind it with its drop sides, the high ground
 * clearance's wide arches, the headlamps in the grille.
 * @param spr the painting context
 */
function paintUnimug(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  // the bed: the flat deck, its drop sides and the tailboard
  block(2, 2, along(0.64), wid - 4, '#4a4d52');
  for (const y of [2, wid - 3]) block(2, y, along(0.64), 1, trim);
  for (let x = 6; x < along(0.64); x += 7) block(x, 3, 1, wid - 6, STEEL);
  block(0, 2, 2, wid - 4, INK);
  // the cab: rounded roof, the sun visor, the windscreen, the grille and the lamps
  block(along(0.7), 2, along(0.26), wid - 4, spr.roofShade);
  block(along(0.7), 2, along(0.26), 1, SHINE);
  block(len - 6, 3, 2, wid - 6, trim);
  block(len - 4, 3, 2, wid - 6, GLASS);
  block(len - 2, 3, 2, wid - 6, MESH);
  for (const y of [2, wid - 5]) block(len - 2, y, 1, 3, HEAD);
  for (const y of [mid - 4, mid + 3]) block(0, y, 1, 2, TAIL);
}

/** Batch 7's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH7_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['toyoter-hylux', { paint: paintHylux, bare: true }],
  ['strange-classic', { paint: paintRrClassic, bare: true }],
  ['lend-discoverer', { paint: paintDiscoverer, bare: true }],
  ['nissun-patroll', { paint: paintPatroll, bare: true }],
  ['pugoat-405mi16', { paint: paint405, bare: true }],
  ['citrone-zx16v', { paint: paintZx, bare: true }],
  ['minnie-countryman', { paint: paintCountryman, bare: true }],
  ['kamass-4326', { paint: paintKamass, bare: true }],
  ['mershady-unimug', { paint: paintUnimug, bare: true }],
];
