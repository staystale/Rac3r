// render/rxcarlooks18.ts - CAR BATCH 18's RX SUPERCARS' bodies from above (newcars29.ts,
// rxroadrows18.ts): the seven road twins, each its own painter from the RX cars' helpers
// (rxcarlooks.ts rxPlan, flareOf, hatchCabin, rxFlares, roofScoop, rxWing; newcarlooks6.ts
// rallyCabin for the saloons), shaded the planBody way. The RX kit (flares, scoop, wing) shows by
// the car's levels (a road version shows its race parts only when its levels bring them:
// roadversions.ts showsRacePart).
import { CHR, HEAD, TAIL, type SpriteCtx } from './carsprite.ts';
import { INK, MESH, planBody } from './newcarlooks.ts';
import { hatchCabin, flareOf, roofScoop, rxFlares, rxPlan, rxWing } from './rxcarlooks.ts';
import { rallyCabin } from './newcarlooks6.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * PUGOAT 208 GTi (Peugeot 208 I, and its WRX): the small three-door - the wide trapezoid mouth
 * under the chrome bar, the narrow swept lamps, the tall tail lamps either side of the glass, the
 * roof in the second colour (the 208's floating roof) on the road car; the RX kit by level.
 * @param spr the painting context
 */
function paintGti208(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.1), 0.45));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.15, roofTo: 0.55, screenTo: 0.67, half: 0.7 }, trim);
  roofScoop(spr, 0.53, 3);
  block(len - 3, mid - 6, 3, 13, MESH);
  block(len - 3, mid - 6, 1, 13, CHR);
  for (const y of [2, wid - 6]) block(len - 5, y, 3, 4, HEAD);
  block(len - 1, 1, 1, wid - 2, INK);
  for (const y of [0, wid - 3]) block(0, y, 3, 3, TAIL);
  rxWing(spr, 0.05);
}

/**
 * FJORD FOCUST RS MK3 (Ford Focus RS, and its RX car): the five-door with the big hexagonal
 * mouth, the two vents in the bonnet, the swept lamps and the full-width tail lamp bar; the RX
 * kit by level.
 * @param spr the painting context
 */
function paintFocusRx(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.1), 0.4));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.15, roofTo: 0.56, screenTo: 0.68, half: 0.7 },
    spr.roof2);
  roofScoop(spr, 0.54, 3);
  for (const y of [mid - 6, mid + 4]) block(along(0.74), y, along(0.1), 2, INK);
  block(len - 3, mid - 7, 3, 15, MESH);
  block(len - 3, mid - 7, 1, 15, CHR);
  for (const y of [1, wid - 6]) block(len - 5, y, 4, 5, HEAD);
  block(len - 1, 2, 1, wid - 4, INK);
  block(0, 1, 2, wid - 2, TAIL);
  block(0, mid - 3, 2, 7, INK);
  rxWing(spr, 0.05);
}

/**
 * HIYUNDAI VELOSTAR TURBO (Hyundai Veloster): the sloping coupe - the long rear glass running
 * down to the short tail, the huge hexagonal grille between the swept lamps, the roof in the
 * second colour; the RX kit by level.
 * @param spr the painting context
 */
function paintVelostar(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.1), 0.5));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.02, roofFrom: 0.13, roofTo: 0.5, screenTo: 0.66, half: 0.68 }, trim);
  roofScoop(spr, 0.48, 3);
  block(len - 4, mid - 8, 4, 17, MESH);
  block(len - 4, mid - 8, 1, 17, CHR);
  for (const y of [1, wid - 6]) block(len - 6, y, 4, 5, HEAD);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  rxWing(spr, 0.04);
}

/**
 * DOGE DARTT GT (Dodge Dart, and its RX car): the long four-door - the crosshair grille split by
 * its centre bar, the slim lamps, the racetrack tail lamp running the width of the boot, the wing
 * high over it; the RX kit by level.
 * @param spr the painting context
 */
function paintDartt(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.08), 0.35));
  rxFlares(spr);
  rallyCabin(spr, { rear: 0.1, roof: 0.2, roofEnd: 0.54, screen: 0.68, half: 0.66,
    roofTrim: false });
  roofScoop(spr, 0.52, 3);
  block(along(0.75), mid - 5, along(0.1), 11, INK);
  block(len - 3, mid - 7, 3, 15, MESH);
  block(len - 3, mid - 1, 3, 2, CHR);
  for (const y of [1, wid - 6]) block(len - 5, y, 4, 5, HEAD);
  block(len - 1, 2, 1, wid - 4, INK);
  block(0, 2, 2, wid - 4, TAIL);
  rxWing(spr, 0.04);
}

/**
 * SUBAROO WRX STI (Subaru WRX STI, and its RX car): the boxy four-door - the big bonnet scoop,
 * the hawk-eye lamps either side of the hexagonal grille, the tall wing on the boot; the RX kit by
 * level.
 * @param spr the painting context
 */
function paintWrxSti(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.09), 0.35));
  rxFlares(spr);
  rallyCabin(spr, { rear: 0.11, roof: 0.21, roofEnd: 0.53, screen: 0.67, half: 0.66,
    roofTrim: false });
  roofScoop(spr, 0.51, 3);
  block(along(0.72), mid - 6, along(0.12), 13, INK);
  block(along(0.72), mid - 5, along(0.11), 11, MESH);
  for (const y of [1, wid - 6]) block(len - 6, y, 5, 5, HEAD);
  block(len - 3, mid - 5, 3, 11, MESH);
  block(len - 3, mid - 5, 1, 11, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
  rxWing(spr, 0.04);
}

/**
 * RENOLT MEGGARN ARR-ESS (Renault Megane IV RS, and its RX car): the wide five-door - the
 * C-shaped lamps either side of the broad mouth with the blade under it (the second colour), the
 * bar of tail lamp across the tailgate; the RX kit by level.
 * @param spr the painting context
 */
function paintMeggarnRs(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.1), 0.4));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.13, roofTo: 0.54, screenTo: 0.68, half: 0.7 },
    spr.roof2);
  roofScoop(spr, 0.52, 3);
  block(len - 3, mid - 8, 3, 17, MESH);
  for (const y of [1, wid - 7]) block(len - 6, y, 5, 6, HEAD);
  block(len - 1, 2, 1, wid - 4, trim);
  block(0, 2, 2, wid - 4, TAIL);
  block(0, mid - 2, 2, 5, INK);
  rxWing(spr, 0.05);
}

/**
 * ORDI AYE1 (Audi A1, and its RX car): the short, tall three-door - the single-frame grille with
 * its slats, the slim lamps, the black roof (the second colour) over the rear pillars, the small
 * round tail lamps; the RX kit by level.
 * @param spr the painting context
 */
function paintAye1(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.1), 0.4));
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.16, roofTo: 0.55, screenTo: 0.66, half: 0.7 }, trim);
  roofScoop(spr, 0.53, 3);
  for (const y of [mid - 5, mid + 4]) block(along(0.74), y, along(0.08), 1, INK);
  block(len - 3, mid - 6, 3, 13, INK);
  block(len - 3, mid - 5, 2, 11, MESH);
  block(len - 3, mid - 6, 1, 13, CHR);
  for (const y of [2, wid - 6]) block(len - 4, y, 3, 4, HEAD);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
  rxWing(spr, 0.05);
}

/** The RX cars' bodies by id (render/carlooks.ts LOOKS takes them). */
export const RX18_LOOKS: Look[] = [
  ['pugoat-208gti', { paint: paintGti208, bare: true }],
  ['focust-rs3', { paint: paintFocusRx, bare: true }],
  ['hiyundai-velostar', { paint: paintVelostar, bare: true }],
  ['doge-dartt', { paint: paintDartt, bare: true }],
  ['subaroo-wrxsti', { paint: paintWrxSti, bare: true }],
  ['renolt-meggarnrs', { paint: paintMeggarnRs, bare: true }],
  ['ordi-aye1', { paint: paintAye1, bare: true }],
];
