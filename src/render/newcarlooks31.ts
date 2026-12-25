// render/newcarlooks31.ts - CAR BATCH 19 CHUNK 5's bodies from above (newcars31.ts, roadrows31.ts):
// the road twins of the club rally cars, each its own painter in the original pixel style, built
// from the earlier batches' helpers (render/newcarlooks.ts planBody; render/rxcarlooks.ts
// hatchCabin; render/beginnerlooks.ts roundPlan and roundLamps). Three small hatches that must not
// look alike nor like the Aygo's egg: the 107's angular lamps and wide trapezoid grille, the C1's
// long slim lamps over its black lower grille, the Twingo's cab-forward bubble with its bug eyes.
// The rally kit (flares, wing or lip, flaps) goes over each by the car's levels.
import { CHR, HEAD, TAIL, type SpriteCtx } from './carsprite.ts';
import { INK, MESH, planBody } from './newcarlooks.ts';
import { SHINE } from './newcarlooks2.ts';
import { hatchCabin } from './rxcarlooks.ts';
import { roundLamps, roundPlan } from './beginnerlooks.ts';
import { raceKit } from './newcarlooks18.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * PUGOAT 107 (Peugeot 107): the stubby three-door with its upright glasshouse - the big angular
 * lamps swept back at the corners, the wide trapezoid grille between them with its chrome bar, the
 * black bumper's lower intake, the slim tall tail lamps on the tailgate's edges; the rally kit
 * over it by level.
 * @param spr the painting context
 */
function paintPugoat107(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.08, 0.14, 0.18));
  hatchCabin(spr, { rear: 0.01, roofFrom: 0.09, roofTo: 0.46, screenTo: 0.62, half: 0.74 },
    spr.roofShade);
  for (const y of [1, wid - 5]) {
    block(len - 6, y, 6, 4, HEAD);
    block(len - 3, y + (y === 1 ? 4 : -1), 3, 1, HEAD);
  }
  block(len - 3, mid - 4, 3, 9, MESH);
  block(len - 4, mid - 4, 1, 9, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  block(along(0.0), 2, 1, wid - 4, trim);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
  raceKit(spr, false);
}

/**
 * CITRONE SEE1 (Citroen C1): the little three-door with the tallest roof - the long slim lamps
 * high at the corners, the chevron's chrome on the nose over the big black lower grille, the
 * wide tail lamps and the glass tailgate; the rally kit over it by level.
 * @param spr the painting context
 */
function paintCitroneC1(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.06, 0.1, 0.14));
  hatchCabin(spr, { rear: 0.0, roofFrom: 0.07, roofTo: 0.5, screenTo: 0.65, half: 0.78 },
    spr.roofShade);
  for (const y of [1, wid - 4]) block(len - 7, y, 7, 2, HEAD);
  block(len - 3, mid - 6, 3, 13, INK);
  block(len - 4, mid - 2, 1, 5, CHR);
  block(len - 5, mid - 1, 1, 3, CHR);
  block(along(0.9), 2, 1, wid - 4, third);
  block(len - 1, 2, 1, wid - 4, INK);
  for (const y of [0, wid - 5]) block(0, y, 2, 5, TAIL);
  block(along(0.0), mid - 3, 1, 7, SHINE);
  raceKit(spr, false);
}

/**
 * RENOLT TWINGO 1.2 (Renault Twingo I): the bubble - the rounded cab-forward body with its huge
 * upright glasshouse set almost to the nose, the big round bug-eye lamps wide apart, the little
 * grille bar between them, the small tall tail lamps; the rally kit over it by level.
 * @param spr the painting context
 */
function paintTwingo1(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, trim, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.3, 0.3));
  hatchCabin(spr, { rear: 0.0, roofFrom: 0.05, roofTo: 0.58, screenTo: 0.72, half: 0.8 },
    spr.roofShade);
  roundLamps(spr, 0, 5);
  block(len - 2, mid - 4, 2, 9, INK);
  block(len - 3, mid - 1, 1, 3, CHR);
  block(len - 1, 5, 1, wid - 10, trim);
  for (const y of [1, wid - 3]) block(0, y, 2, 2, TAIL);
  block(along(0.0), 3, 1, wid - 6, INK);
  raceKit(spr, false);
}

/** Batch 19 chunk 5's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH19_LOOKS: Look[] = [
  ['pugoat-107', { paint: paintPugoat107, bare: true }] as Look,
  ['citrone-c1', { paint: paintCitroneC1, bare: true }] as Look,
  ['renolt-twingo1', { paint: paintTwingo1, bare: true }] as Look,
];
