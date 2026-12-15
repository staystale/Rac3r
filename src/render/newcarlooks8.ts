// render/newcarlooks8.ts - CAR BATCH 6, PART B's bodies from above (newcars8.ts), each its own
// painter, built from batch 5's helpers (render/beginnerlooks.ts: the rounded plan, the lamps,
// the open cockpit; render/rxcarlooks.ts: the glasshouse): the muscle cars' long bonnets, the
// coupes and the saloon, the supercars' wedges, the Showgun's box and the two roadsters.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { INK, MESH, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { hatchCabin, folkPlan } from "./rxcarlooks.ts";
import { keiCockpit, roundLamps, roundPlan } from "./beginnerlooks.ts";
import { FIX } from "../core/fixes.ts";

/**
 * FJORD MUSTUNG GT (Ford Mustang fastback 1968): the long bonnet with its two stripes, the
 * fastback's long raked rear glass running down to the short tail, the pony grille between the
 * round lamps, the three tail lamp bars each side.
 * @param spr the painting context
 */
function paintMustung(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.05, 0.07));
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.3, roofTo: 0.5, screenTo: 0.6, half: 0.64 },
    spr.roofShade);
  // the bonnet's stripes and scoop, the shut line
  for (const y of [mid - 4, mid + 3]) block(along(0.64), y, along(0.32), 1, trim);
  block(along(0.62), 3, 1, wid - 6, INK);
  for (const y of [2, wid - 5]) block(len - 4, y, 3, 3, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  block(len - 2, mid - 1, 1, 3, CHR);
  for (const y of [1, wid - 5]) for (const bar of [0, 1, 2]) block(0, y + bar, 2, 1, TAIL);
}

/**
 * DOGE CHARGAH R/T (Dodge Charger 1969): the long flat bonnet with its twin scoops, the full-width
 * black grille hiding the lamps, the roof's tunnel back into the rear glass, the wide tail bar.
 * @param spr the painting context
 */
function paintChargah(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.05));
  hatchCabin(spr, { rear: 0.14, roofFrom: 0.26, roofTo: 0.5, screenTo: 0.62, half: 0.62 }, trim);
  for (const y of [mid - 6, mid + 4]) block(along(0.66), y, along(0.24), 3, INK);
  block(len - 3, 3, 2, wid - 6, MESH);
  block(len - 3, 3, 1, wid - 6, CHR);
  block(len - 1, 2, 1, wid - 4, CHR);
  block(0, 2, 2, wid - 4, TAIL);
  block(0, mid - 1, 2, 3, INK);
}

/**
 * NISSUN 350ZED (Nissan 350Z): the rounded two-seat coupe with its short tail, the swept
 * headlamps, the boomerang tail lamps and the creased bonnet.
 * @param spr the painting context
 */
export function paintZed350(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.07, 0.08, 0.12));
  hatchCabin(spr, { rear: 0.12, roofFrom: 0.24, roofTo: 0.5, screenTo: 0.64, half: 0.66 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 4]) block(along(0.66), y, along(0.26), 1, SHINE);
  for (const y of [2, wid - 6]) {
    block(len - 5, y, 4, 2, HEAD);
    block(len - 3, y + 2, 2, 2, HEAD);
  }
  block(len - 2, mid - 4, 1, 9, MESH);
  for (const y of [1, wid - 6]) {
    block(1, y, 2, 5, TAIL);
    block(0, y + (y < mid ? 0 : 3), 1, 2, TAIL);
  }
}

/**
 * TOYOTER SOOPRA MK4 TT (Toyota Supra A80): the long flowing coupe with its big rear wing
 * across the tail, the bubble roof, the swept lamps and the bonnet's vents. With ?colours3 the
 * SECOND colour is the targa roof panel (the A80's removable roof, black or body colour) and the
 * THIRD the wing (its blade and end plates) and the mirrors (the A-pillar blocks hatchCabin
 * draws).
 * @param spr the painting context
 */
export function paintSoopra(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, outline, paint, third, roof2, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.07, 0.1, 0.12));
  hatchCabin(spr, { rear: 0.16, roofFrom: 0.27, roofTo: 0.48, screenTo: 0.62, half: 0.6 },
    FIX.colours3 ? roof2 : spr.roofShade);
  // the wing: a plane on its end plates
  block(0, 1, 4, wid - 2, outline);
  block(1, 2, 2, wid - 4, FIX.colours3 ? third : paint);
  const plate = FIX.colours3 ? third : INK;
  block(0, 1, 5, 1, plate);
  block(0, wid - 2, 5, 1, plate);
  for (const y of [mid - 5, mid + 4]) block(along(0.68), y, along(0.1), 2, INK);
  for (const y of [2, wid - 6]) block(len - 5, y, 4, 3, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  block(len - 1, mid, 1, 1, CHR);
}

/**
 * MITSUBUSHY SHOWGUN DI-D (Mitsubishi Shogun Mk3 LWB): the long boxy 4x4 with its roof rails, the
 * bonnet's scoop, the spare wheel on the tailgate, the grey arch flares (the second colour) and
 * the square lamps either side of the grille.
 * @param spr the painting context
 */
function paintShowgun(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * folkPlan(x / (len - 1), 0.03));
  for (const [from, until] of [[0.06, 0.28], [0.7, 0.94]]) {
    block(along(from), 0, along(until - from), 1, trim);
    block(along(from), wid - 1, along(until - from), 1, trim);
  }
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.06, roofTo: 0.68, screenTo: 0.76, half: 0.78 },
    spr.roofShade);
  // the roof rails, the bonnet's scoop and shut lines, the spare on the tailgate
  for (const y of [mid - 6, mid + 6]) block(along(0.08), y, along(0.58), 1, INK);
  block(along(0.8), mid - 3, along(0.1), 7, INK);
  for (const y of [3, wid - 4]) block(along(0.77), y, along(0.2), 1, INK);
  block(-2, mid - 5, 3, 11, INK);
  block(-2, mid - 2, 3, 5, MESH);
  for (const y of [2, wid - 6]) block(len - 3, y, 3, 4, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/**
 * ORDI ARR8 V10 (Audi R8 Mk1): the low wedge with the engine behind the seats under its glass
 * cover, the black sideblades (the second colour) behind the doors, the single-frame grille and
 * the slim lamps.
 * @param spr the painting context
 */
function paintArr8(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.1, 0.1, 0.13));
  hatchCabin(spr, { rear: 0.22, roofFrom: 0.34, roofTo: 0.5, screenTo: 0.64, half: 0.62 },
    spr.roofShade);
  // the engine under its glass, the sideblades
  block(along(0.06), mid - 5, along(0.14), 11, GLASS);
  for (let x = along(0.07); x < along(0.2); x += 2) block(x, mid - 5, 1, 11, INK);
  for (const y of [1, wid - 4]) block(along(0.42), y, along(0.22), 3, trim);
  for (const y of [2, wid - 6]) block(len - 4, y, 3, 2, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  block(len - 1, mid - 3, 1, 7, CHR);
  for (const y of [1, wid - 6]) block(0, y, 2, 5, TAIL);
}

/**
 * NISSUN GT-ARR R35 (Nissan GT-R): the wide bluff coupe with its high tail and small lip
 * spoiler, the four round tail lamps, the big V-grille and the bonnet's bulge.
 * @param spr the painting context
 */
export function paintGtarr(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.05, 0.09));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.24, roofTo: 0.5, screenTo: 0.63, half: 0.66 },
    spr.roofShade);
  block(0, 3, 2, wid - 6, INK);
  for (const y of [mid - 7, mid - 3, mid + 2, mid + 6]) block(0, y, 2, 2, TAIL);
  block(along(0.7), mid - 3, along(0.24), 7, SHADE_SOFT);
  for (const y of [mid - 6, mid + 5]) block(along(0.72), y, along(0.12), 1, INK);
  for (const y of [1, wid - 5]) block(len - 4, y, 3, 4, HEAD);
  block(len - 2, mid - 5, 1, 11, MESH);
  block(len - 2, mid - 5, 1, 1, CHR);
  block(len - 2, mid + 5, 1, 1, CHR);
}

/**
 * BMV EM5 E39 (BMW M5 E39): the understated saloon - the long bonnet with its two creases, the
 * twin kidney grilles in chrome between four round lamps, the short boot with its lip spoiler.
 * @param spr the painting context
 */
function paintEm5(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.06, 0.1));
  hatchCabin(spr, { rear: 0.12, roofFrom: 0.22, roofTo: 0.52, screenTo: 0.65, half: 0.66 },
    spr.roofShade);
  for (const y of [mid - 5, mid + 4]) block(along(0.68), y, along(0.26), 1, SHINE);
  block(along(0.14), 4, 1, wid - 8, INK);
  block(0, 4, 2, wid - 8, INK);
  for (const y of [2, wid - 6]) {
    block(len - 4, y, 2, 2, HEAD);
    block(len - 4, y + 2, 2, 2, HEAD);
  }
  for (const y of [mid - 4, mid + 1]) {
    block(len - 2, y, 2, 4, CHR);
    block(len - 1, y + 1, 1, 2, MESH);
  }
  for (const y of [1, wid - 6]) block(0, y, 2, 5, TAIL);
}

/**
 * HONDER ESS2000 (Honda S2000 AP1): the long-bonnet roadster, its soft top down behind the two
 * roll hoops, the short tail with its low deck, the angled lamps.
 * @param spr the painting context
 */
function paintEss2000(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.08, 0.1, 0.13));
  keiCockpit(spr, 0.28, 0.56, '');
  for (const y of [mid - 4, mid + 3]) block(along(0.2), y, 2, 2, third);
  block(along(0.18), mid - 7, 1, 15, INK);
  block(along(0.66), mid - 3, along(0.2), 1, SHINE);
  for (const y of [2, wid - 6]) block(len - 5, y, 4, 3, HEAD);
  block(len - 2, mid - 4, 1, 9, MESH);
  for (const y of [1, wid - 5]) block(0, y, 3, 4, TAIL);
}

/**
 * SMURT ROADSTAR (Smart Roadster): the tiny open two-seater with its engine deck's louvres
 * behind the seats, the silver safety cell (the third colour) round the cockpit, the round lamps
 * and the short blunt tail.
 * @param spr the painting context
 */
function paintRoadstar(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.08, 0.1, 0.14));
  keiCockpit(spr, 0.3, 0.6, '');
  for (const y of [1, wid - 2]) block(along(0.3), y, along(0.3), 1, third);
  for (let x = along(0.1); x < along(0.27); x += 2) block(x, mid - 5, 1, 11, INK);
  roundLamps(spr, 2, 3);
  block(len - 2, mid - 3, 1, 7, MESH);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
}

/** Batch 6B's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH6B_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['fjord-mustung', { paint: paintMustung, bare: true }],
  ['doge-chargah', { paint: paintChargah, bare: true }],
  ['nissun-350zed', { paint: paintZed350, bare: true }],
  ['toyoter-soopra', { paint: paintSoopra, bare: true }],
  ['mitsubushy-showgun', { paint: paintShowgun, bare: true }],
  ['ordi-arr8', { paint: paintArr8, bare: true }],
  ['nissun-gtarr', { paint: paintGtarr, bare: true }],
  ['bmv-em5', { paint: paintEm5, bare: true }],
  ['honder-ess2000', { paint: paintEss2000, bare: true }],
  ['smurt-roadstar', { paint: paintRoadstar, bare: true }],
];
