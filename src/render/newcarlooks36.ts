// render/newcarlooks36.ts - ?cars27=1's BODIES from above (newcars36.ts), nose +x, in the house
// style (render/newcarlooks.ts planBody and the batch helpers): the Freeari F40's full-width
// fixed wing, clear louvred engine cover and bonnet ducts; the Macaren F1's teardrop cabin with
// the central driver and no wing; the Nissun R34's square coupe with its bonnet vents and tall
// wing; the Lamburghini Countash's flat trapezium with its V-shaped wing and slatted deck; the
// Porch 930's round lamps on raised wings, sloping tail and whale-tail.
import { CHR, GLASS, HEAD, TAIL, type SpriteCtx } from './carsprite.ts';
import { GLASS_HI, INK, MESH, planBody } from './newcarlooks.ts';
import { SHADE_SOFT, SHINE } from './newcarlooks2.ts';
import { hatchCabin } from './rxcarlooks.ts';
import { roundLamps, roundPlan } from './beginnerlooks.ts';
import { FIX } from '../core/fixes.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * FREEARI F40 (Ferrari F40): the low wedge - the huge fixed rear wing as wide as the car on its
 * end plates (the third colour), the clear engine cover behind the cabin with its louvres, the
 * short cabin, the twin NACA ducts on the bonnet, the slim nose with its lamps.
 * @param spr the painting context
 */
function paintF40(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const nose = share > 0.7 ? 1 - 0.38 * Math.pow((share - 0.7) / 0.3, 1.3) : 1;
    return mid * roundPlan(share, 0.07, 0.04, 0.03) * nose;
  });
  hatchCabin(spr, { rear: 0.3, roofFrom: 0.35, roofTo: 0.47, screenTo: 0.62, half: 0.52 },
    spr.roofShade);
  block(along(0.1), mid - 7, along(0.2), 15, GLASS);
  for (let x = along(0.12); x < along(0.28); x += 2) block(x, mid - 6, 1, 13, GLASS_HI);
  block(along(0.14), mid - 2, along(0.12), 5, INK);
  block(along(0.1), mid - 7, along(0.2), 1, GLASS_HI);
  block(0, 0, 5, wid, third);
  block(0, 0, 1, wid, INK);
  block(2, 1, 3, wid - 2, SHADE_SOFT);
  block(0, 0, 6, 1, INK);
  block(0, wid - 1, 6, 1, INK);
  block(4, 2, 1, wid - 4, SHADE_SOFT);
  for (const y of [mid - 5, mid + 4]) block(along(0.66), y, along(0.09), 2, INK);
  for (const y of [mid - 8, mid + 6]) block(len - 6, y, 4, 2, HEAD);
  block(len - 2, mid - 4, 2, 9, MESH);
  for (const y of [2, wid - 5]) block(5, y, 2, 3, TAIL);
}

/**
 * MACAREN F1 (McLaren F1): the smooth, short teardrop cabin set in the middle with the driver on
 * the centre line and a passenger seat each side behind, the dihedral doors' glass over the
 * sills, the roof air scoop, the plain tail with no wing, the lamps tucked into the nose.
 * @param spr the painting context
 */
function paintF1(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.1, 0.14, 0.2));
  hatchCabin(spr, { rear: 0.26, roofFrom: 0.34, roofTo: 0.5, screenTo: 0.66, half: 0.56 },
    spr.roofShade);
  block(along(0.4), mid - 1, 5, 3, INK);
  block(along(0.36), mid, along(0.12), 1, SHADE_SOFT);
  block(along(0.34), 1, along(0.2), 1, GLASS_HI);
  block(along(0.34), wid - 2, along(0.2), 1, GLASS_HI);
  block(along(0.06), mid - 5, along(0.18), 11, SHADE_SOFT);
  block(along(0.06), mid - 5, along(0.18), 1, SHINE);
  for (const y of [mid - 7, mid + 6]) block(len - 7, y, 5, 2, HEAD);
  block(len - 2, mid - 3, 2, 7, MESH);
  for (const y of [2, wid - 5]) block(0, y, 2, 3, TAIL);
  block(0, mid - 4, 2, 9, INK);
}

/**
 * NISSUN SKYLANE GT-ARR R34 (Nissan Skyline GT-R): the square, wide coupe - the full-width
 * boxy body, the two bonnet vents, the big grille between the slim lamps, the glasshouse
 * of a four-door and the tall adjustable wing on its two uprights (the third colour).
 * @param spr the painting context
 */
function paintR34(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.05, 0.08));
  hatchCabin(spr, { rear: 0.13, roofFrom: 0.22, roofTo: 0.52, screenTo: 0.67, half: 0.65 },
    spr.roofShade);
  for (const y of [mid - 7, mid + 6]) block(along(0.73), y, along(0.12), 3, INK);
  for (const y of [1, wid - 5]) block(len - 7, y, 6, 3, HEAD);
  block(len - 3, 5, 3, wid - 10, MESH);
  block(len - 3, 4, 3, 1, CHR);
  block(0, 2, 6, wid - 4, third);
  block(0, 2, 1, wid - 4, INK);
  block(3, 3, 3, wid - 6, SHADE_SOFT);
  for (const y of [2, wid - 3]) block(0, y, 7, 1, INK);
  for (const y of [mid - 7, mid + 7]) block(6, y, 3, 1, INK);
  for (const y of [3, wid - 6]) block(7, y, 1, 3, TAIL);
  block(along(0.11), 3, 1, wid - 6, SHADE_SOFT);
}

/**
 * LAMBURGHINI COUNTASH (Lamborghini Countach): the flat trapezium wedge - the wide rear arches
 * tapering in a straight line to a narrow nose, the tiny rear glass, the slatted engine deck,
 * the V-shaped rear wing (the third colour) and the pop-up lamps closed in the nose.
 * @param spr the painting context
 */
function paintCountash(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    return mid * (share < 0.3 ? 1 : 1 - 0.36 * (share - 0.3) / 0.7);
  });
  hatchCabin(spr, { rear: 0.34, roofFrom: 0.37, roofTo: 0.5, screenTo: 0.66, half: 0.5 },
    spr.roofShade);
  block(along(0.07), mid - 7, along(0.26), 15, INK);
  for (let x = along(0.09); x < along(0.31); x += 2) block(x, mid - 6, 1, 13, MESH);
  for (let y = 1; y < wid - 1; y++) {
    const depth = 2 + Math.round(Math.abs(y - mid) * 0.4);
    block(0, y, depth, 1, third);
    block(Math.max(0, depth - 2), y, 2, 1, SHADE_SOFT);
    block(depth, y, 1, 1, INK);
  }
  block(0, 0, 1, wid, INK);
  for (const y of [mid - 5, mid + 4]) block(len - 6, y, 4, 2, HEAD);
  block(len - 2, mid - 3, 2, 7, MESH);
  block(along(0.76), mid - 1, along(0.12), 1, SHADE_SOFT);
}

/**
 * PORCH 911 TURBO (930): the round-lamped coupe - the round lamps at the ends of the raised front
 * wings, the sloping fastback roof to the tail, the wide rear arches, the whale-tail (the third
 * colour) with its black rubber edge, the pair of tailpipes' slot under it.
 * @param spr the painting context
 */
function paintP930(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => {
    const share = x / (len - 1);
    const rear = share < 0.36 ? 1 : 0.92;
    const wing = share > 0.74 ? 0.97 : rear;
    return mid * wing * roundPlan(share, 0.04, 0.1, 0.14);
  });
  hatchCabin(spr, { rear: 0.07, roofFrom: 0.2, roofTo: 0.42, screenTo: 0.58, half: 0.58 },
    spr.roofShade);
  roundLamps(spr, 1, 4);
  block(len - 2, mid - 5, 2, 11, INK);
  block(1, 2, 6, wid - 4, third);
  block(0, 2, 1, wid - 4, INK);
  block(1, 2, 6, 1, INK);
  block(1, wid - 3, 6, 1, INK);
  block(7, 2, 1, wid - 4, INK);
  block(along(0.05), mid - 3, 1, 7, SHADE_SOFT);
  for (const y of [3, wid - 5]) block(8, y, 1, 2, TAIL);
}

const ALL_LOOKS: Look[] = [
  ['freeari-f40', { paint: paintF40, bare: true }] as Look,
  ['macaren-f1', { paint: paintF1, bare: true }] as Look,
  ['nissun-gtarr34', { paint: paintR34, bare: true }] as Look,
  ['lamburghini-countash', { paint: paintCountash, bare: true }] as Look,
  ['porch-930', { paint: paintP930, bare: true }] as Look,
];

/** The bodies in use (none with ?cars27 off; render/carlooks.ts LOOKS takes them). */
export const LOOKS36: Look[] = FIX.cars27 ? ALL_LOOKS : [];
