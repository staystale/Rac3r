// render/newcarlooks33.ts - CAR BATCH 19 CHUNK 6's bodies from above (newcars33.ts, roadrows33.ts):
// the road twins of the new Rally4 / R3T / S1600 cars, each its own painter in the original pixel
// style, built from the earlier batches' helpers (render/newcarlooks.ts planBody; render/
// rxcarlooks.ts rxPlan, hatchCabin and the RX kit; render/beginnerlooks.ts roundPlan and
// roundLamps). Four small hatches that must not look alike nor like their class mates: the Clio
// V's C-shaped lamps and hexagonal mouth, the Corsa F's black floating roof and slim lamps over
// its flat blitz grille, the Abarth 500's tiny round bubble with its smile grille and twin tail
// pipes, the Clio II's dog-leg lamps and domed roof. The wide-arched kit (flares, scoop, wing) goes
// over each by the car's levels: the body widens at the arches, as the RX cars'.
import { CHR, HEAD, TAIL, type SpriteCtx } from './carsprite.ts';
import { INK, MESH, planBody } from './newcarlooks.ts';
import { SHINE } from './newcarlooks2.ts';
import { flareOf, hatchCabin, roofScoop, rxFlares, rxPlan, rxWing } from './rxcarlooks.ts';
import { roundLamps, roundPlan } from './beginnerlooks.ts';
import { showsRacePart } from '../roadversions.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * A rounded body that widens at its arches when the car wears its flares: the road car's own
 * plan, or the rallycross plan (render/rxcarlooks.ts rxPlan) once the flares are on.
 * @param spr the painting context
 * @param roadPlan the road car's plan (a half width, 0..1, at a share of the length)
 * @param noseRound how much of the flared body's nose rounds off, 0..1
 */
function roundedBody(spr: SpriteCtx, roadPlan: (share: number) => number,
  noseRound: number): void {
  const { lengthPx: len, mid } = spr;
  const isFlared = showsRacePart(spr.spec, ',flares,');
  planBody(spr, (x) => mid * (isFlared ? rxPlan(x / (len - 1), 0.1, noseRound)
    : roadPlan(x / (len - 1))));
}

/**
 * The kit every one of these cars carries by level: flared arches' edges, the roof scoop and the
 * wing.
 * @param spr the painting context
 * @param scoopAt the scoop's front, a share of the length
 */
function wideKit(spr: SpriteCtx, scoopAt: number): void {
  rxFlares(spr);
  roofScoop(spr, scoopAt, 3);
  rxWing(spr, 0.05);
}

/**
 * RENOLT CLEO 1.3 TCe (Renault Clio V, and its Rally4 car): the five-door with its C-shaped
 * lamps swept to the corners, the hexagonal mouth with its chrome diamond, the C-shaped tail
 * lamps and the roof spoiler's edge.
 * @param spr the painting context
 */
function paintCleo5(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.08), 0.5));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.15, roofTo: 0.55, screenTo: 0.68, half: 0.7 },
    spr.roofShade);
  for (const y of [1, wid - 4]) {
    block(len - 8, y, 7, 2, HEAD);
    block(len - 4, y + (y < mid ? 2 : -1), 4, 1, HEAD);
  }
  block(len - 3, mid - 5, 3, 11, MESH);
  block(len - 2, mid - 2, 1, 5, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  block(along(0.06), 3, 1, wid - 6, INK);
  for (const y of [0, wid - 4]) {
    block(0, y, 2, 4, TAIL);
    block(2, y + (y < mid ? 0 : 3), 3, 1, TAIL);
  }
  wideKit(spr, 0.53);
}

/**
 * VAXHAUL COARSA 1.2 TURBO (Opel Corsa F, and its Rally4 car): the squarer nose, the black
 * floating roof, the slim lamps either side of the flat black grille with its chrome blitz, the
 * bar of tail lamp across the tailgate.
 * @param spr the painting context
 */
function paintCoarsaF(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * rxPlan(x / (len - 1), flareOf(spr, 0.08), 0.22));
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.17, roofTo: 0.56, screenTo: 0.69, half: 0.66 }, INK);
  for (const y of [1, wid - 4]) block(len - 6, y, 5, 3, HEAD);
  block(len - 3, mid - 6, 3, 13, INK);
  block(len - 3, mid, 3, 1, CHR);
  block(len - 1, 3, 1, wid - 6, MESH);
  block(along(0.18), 2, 1, wid - 4, SHINE);
  block(1, 2, 1, wid - 4, TAIL);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
  wideKit(spr, 0.54);
}

/**
 * FYAT 500 ABARTH (Fiat 500 Abarth, and its R3T car): the tiny round bubble, the two small round
 * lamps close to the smile of its grille, the sport stripes (the second colour) over the bonnet,
 * the twin tail pipes in the bumper.
 * @param spr the painting context
 */
function paintAbarth500(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  roundedBody(spr, (share) => roundPlan(share, 0.05, 0.24, 0.26), 0.5);
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.0, roofFrom: 0.1, roofTo: 0.52, screenTo: 0.66, half: 0.76 },
    spr.roofShade);
  roundLamps(spr, 2, 4);
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 4, 1, 9, CHR);
  for (const y of [mid - 3, mid + 3]) block(along(0.7), y, along(0.28), 1, trim);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
  for (const y of [mid - 3, mid + 2]) block(-1, y, 1, 2, CHR);
  roofScoop(spr, 0.5, 3);
  rxWing(spr, 0.04);
}

/**
 * RENOLT CLEO 1.6 16V (Renault Clio II, and its S1600 car): the soft five-window hatch with a
 * domed roof, the dog-leg lamps (a small step at the front corner, a tall one behind it), the
 * slim mouth with its diamond, the tall tail lamps; the wide-arched kit by level.
 * @param spr the painting context
 */
function paintCleo2(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  roundedBody(spr, (share) => roundPlan(share, 0.08, 0.16, 0.2), 0.5);
  rxFlares(spr);
  hatchCabin(spr, { rear: 0.06, roofFrom: 0.17, roofTo: 0.52, screenTo: 0.67, half: 0.66 },
    spr.roofShade);
  for (const y of [1, wid - 6]) {
    block(len - 8, y + 1, 4, 3, HEAD);
    block(len - 5, y, 4, 5, HEAD);
  }
  block(len - 2, mid - 5, 2, 11, INK);
  block(len - 3, mid - 1, 1, 3, CHR);
  block(len - 1, 4, 1, wid - 8, MESH);
  block(along(0.24), mid - 1, along(0.2), 3, SHINE);
  for (const y of [0, wid - 4]) block(0, y, 3, 4, TAIL);
  roofScoop(spr, 0.5, 3);
  rxWing(spr, 0.04);
}

/** Batch 19 chunk 6's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH19B_LOOKS: Look[] = [
  ['renolt-cleo5', { paint: paintCleo5, bare: true }],
  ['coarsa-f', { paint: paintCoarsaF, bare: true }],
  ['fyat-500abarth', { paint: paintAbarth500, bare: true }],
  ['renolt-cleo2', { paint: paintCleo2, bare: true }],
];
