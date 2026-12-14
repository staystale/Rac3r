// render/newcarlooks18.ts - CAR BATCH 14's bodies from above (newcars20.ts, newcars21.ts), each
// its own painter, built from the earlier batches' helpers (render/newcarlooks.ts planBody and
// inside; render/rxcarlooks.ts hatchCabin; render/beginnerlooks.ts roundPlan; the rally kit of
// render/newcarlooks6.ts): the small hatches (Pickanto, A3, 206), the two estates (Tipo SW, RS2),
// the Manta and the race kits of the Xsarah and the Pollo.
import { SPRITE_PPM } from "./shared.ts";
import { CHR, HEAD, TAIL, type SpriteCtx } from "./carsprite.ts";
import { INK, MESH, inside, planBody } from "./newcarlooks.ts";
import { SHADE_SOFT, SHINE } from "./newcarlooks2.ts";
import { hatchCabin } from "./rxcarlooks.ts";
import { roundPlan } from "./beginnerlooks.ts";
import { flankStripes, mudFlaps, rallyCabin, rearWing } from "./newcarlooks6.ts";
import { paintXsarah } from "./newcarlooks10.ts";
import { paintPollo } from "./newcarlooks4.ts";
import { FIX } from '../core/fixes.ts';
import { showsRacePart } from '../roadversions.ts';

/**
 * KIYA PICKANTO 1.0 (Kia Picanto): the tall little five-door - the round shoulders, the tiger-nose
 * grille between the swept lamps, the near-vertical tailgate with the tall tail lamps.
 * @param spr the painting context
 */
function paintPickanto(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.08, 0.14, 0.16));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.11, roofTo: 0.54, screenTo: 0.7, half: 0.72 },
    spr.roofShade);
  block(along(0.04), mid - 4, 1, 9, INK);
  for (const y of [1, wid - 6]) {
    block(len - 6, y, 5, 3, HEAD);
    block(len - 4, y + (y < mid ? 3 : -1), 3, 2, HEAD);
  }
  block(len - 3, mid - 4, 3, 9, INK);
  block(len - 3, mid - 4, 3, 1, CHR);
  block(len - 3, mid + 4, 3, 1, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  block(0, mid - 3, 1, 7, INK);
}

/**
 * FYAT TIPO SW (Fiat Tipo Station Wagon): the long, plain estate - the roof running nearly to
 * the tail over the roof rails, the slim lamps either side of the chrome-barred grille, the wide
 * tailgate with the lamps in the corners.
 * @param spr the painting context
 */
function paintTiposw(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.1));
  hatchCabin(spr, { rear: 0.015, roofFrom: 0.07, roofTo: 0.58, screenTo: 0.72, half: 0.68 },
    spr.roofShade);
  for (const y of [mid - 7, mid + 7]) block(along(0.1), y, along(0.46), 1, INK);
  block(along(0.015), mid - 5, 1, 11, INK);
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 3, HEAD);
  block(len - 3, mid - 6, 3, 13, INK);
  block(len - 3, mid - 6, 3, 1, CHR);
  block(len - 3, mid + 6, 3, 1, CHR);
  block(len - 1, 3, 1, wid - 6, third);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
}

/**
 * ORDI AYE3 1.8T (Audi A3, 8L): the compact three-door - the single-frame grille in its chrome
 * rim, the wide lamps, the roof's slope to a short tail and the round tail lamps.
 * @param spr the painting context
 */
function paintA3t(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.05, 0.08, 0.1));
  hatchCabin(spr, { rear: 0.03, roofFrom: 0.12, roofTo: 0.5, screenTo: 0.66, half: 0.66 },
    spr.roofShade);
  block(along(0.03), mid - 5, 1, 11, INK);
  block(along(0.12), 1, along(0.8), 1, third);
  block(along(0.12), wid - 2, along(0.8), 1, third);
  for (const y of [1, wid - 6]) {
    block(len - 6, y, 5, 3, HEAD);
    block(len - 6, y, 5, 1, SHADE_SOFT);
  }
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 5, 3, 1, CHR);
  block(len - 3, mid + 5, 3, 1, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
}

/**
 * ORDI ARR-ESS2 AVANT (Audi RS2 Avant): the sporting estate - the roof running to the tail over
 * its rails, the wide stance (the Porsche wheels filling the arches), the quad lamps and the
 * low grille with the RS bar under the bumper, the tailgate's lip spoiler.
 * @param spr the painting context
 */
function paintRs2(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.05, 0.08));
  hatchCabin(spr, { rear: 0.015, roofFrom: 0.08, roofTo: 0.58, screenTo: 0.72, half: 0.66 },
    spr.roofShade);
  for (const y of [mid - 7, mid + 7]) block(along(0.09), y, along(0.5), 1, INK);
  block(along(0.015), 1, 2, wid - 2, INK);
  block(along(0.015) + 2, 2, 1, wid - 4, SHINE);
  for (const y of [1, wid - 6]) {
    block(len - 6, y, 2, 5, HEAD);
    block(len - 4, y, 2, 5, HEAD);
  }
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 2, mid - 7, 1, 15, third);
  block(len - 1, 2, 1, wid - 4, INK);
  for (const y of [0, wid - 3]) block(0, y, 2, 3, TAIL);
  block(0, mid - 5, 1, 11, INK);
}

/**
 * The Manta 400's plan, a half width at a share of its length (0 tail, 1 nose): the low wedge,
 * the Group B build's flares out over both arches.
 * @param share along the car, 0..1
 * @param flared whether the race flares show
 * @returns the half width, 0..1
 */
function mantaPlan(share: number, flared: boolean): number {
  const arch = Math.max(inside(share, 0.06, 0.3, 0.05), inside(share, 0.62, 0.9, 0.05));
  const tail = share < 0.03 ? 0.88 + 0.12 * Math.sqrt(share / 0.03) : 1;
  const nose = share > 0.93 ? 1 - 0.2 * ((share - 0.93) / 0.07) : 1;
  return (flared ? 0.86 + 0.14 * arch : 0.96) * tail * nose;
}

/**
 * VAXHAUL MANTAH 400 (Opel Manta 400 and its Group B build): the low two-door fastback - the long
 * flat bonnet with its Group B vents, the pop-up lamps (dark panels), the short tail under the
 * glass hatch; the Group B car in white with the red flanks (the second colour), the black
 * (third) lip, the big arches and the tail wing by level.
 * @param spr the painting context
 */
function paintManta(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  planBody(spr, (x) => mid * mantaPlan(x / (len - 1), showsRacePart(spr.spec, ',flares,')));
  flankStripes(spr, 0.05, 0.92, 1, spr.trim);
  flankStripes(spr, 0.05, 0.92, 2, spr.trim);
  rallyCabin(spr, { rear: 0.05, roof: 0.14, roofEnd: 0.5, screen: 0.64, half: 0.66,
    roofTrim: false });
  rearWing(spr, along(0.1), 2, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (const y of [mid - 6, mid + 4]) block(along(0.74), y, 4, 2, MESH);
    block(along(0.5), mid - 2, 3, 5, INK);
  }
  block(along(0.68), 3, 1, wid - 6, INK);
  for (const y of [2, wid - 7]) block(len - 6, y, 4, 5, INK);
  block(len - 3, mid - 4, 3, 9, INK);
  block(len - 3, mid - 4, 3, 1, CHR);
  block(len - 1, 2, 1, wid - 4, third);
  for (const y of [1, wid - 4]) block(0, y, 2, 3, TAIL);
  block(0, mid - 3, 1, 7, INK);
  mudFlaps(spr);
}

/**
 * PUGOAT 206 XS (Peugeot 206 and its 206 S1600): the round little hatch - the big swept lamps
 * running back over the wings, the low grille under the lion's nose, the rounded tail; the S1600
 * in white with the black flanks (the second colour), the red lip (the third colour), the roof's
 * tail wing and the flares by level.
 * @param spr the painting context
 */
function paint206(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, third, block, along } = spr;
  const flared = showsRacePart(spr.spec, ',flares,');
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), flared ? 0.14 : 0.06, 0.14, 0.16));
  flankStripes(spr, 0.06, 0.9, 1, spr.trim);
  flankStripes(spr, 0.06, 0.9, 2, spr.trim);
  rallyCabin(spr, { rear: 0.05, roof: 0.11, roofEnd: 0.52, screen: 0.66, half: 0.74,
    roofTrim: false });
  rearWing(spr, along(0.08), 2, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) {
    for (const y of [mid - 5, mid + 3]) block(along(0.8), y, 3, 2, MESH);
  }
  for (const y of [1, wid - 6]) {
    block(len - 7, y, 6, 3, HEAD);
    block(len - 5, y + (y < mid ? 3 : -1), 4, 2, HEAD);
  }
  block(len - 3, mid - 4, 3, 9, INK);
  block(len - 3, mid - 4, 3, 1, third);
  block(len - 1, 2, 1, wid - 4, INK);
  for (const y of [1, wid - 5]) block(0, y, 2, 4, TAIL);
  mudFlaps(spr);
}

/**
 * The race kit drawn over a roster body: the flares as dark arch lines at the wheels, the tail
 * wing, the lip and the mud flaps, each by the car's levels (a road version's own race parts).
 * @param spr the painting context
 * @param wing whether the big wing (else the lip) is the kit's
 */
function raceKit(spr: SpriteCtx, wing: boolean): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  if (showsRacePart(spr.spec, ',flares,')) {
    const rearAxle = Math.round(len / 2 - spr.spec.lr * SPRITE_PPM);
    const frontAxle = Math.round(len / 2 + spr.spec.lf * SPRITE_PPM);
    for (const axle of [rearAxle, frontAxle]) {
      block(axle - 5, 0, 10, 1, INK);
      block(axle - 5, wid - 1, 10, 1, INK);
    }
  }
  rearWing(spr, along(0.07), wing ? 3 : 2, INK);
  if (showsRacePart(spr.spec, ',scoop,', ',vents,')) block(along(0.62), mid - 2, 3, 5, INK);
  mudFlaps(spr);
}

/**
 * CITRONE XSARAH VTS with its Kit Car build: the roster's body, the kit's flares, wing and
 * flaps by level.
 * @param spr the painting context
 */
function paintXsarahKit(spr: SpriteCtx): void {
  paintXsarah(spr);
  raceKit(spr, false);
}

/**
 * FOLKSVAGON POLLO with its R Supercar build: the roster's body, the supercar's flares, big wing
 * and flaps by level.
 * @param spr the painting context
 */
function paintPolloRx(spr: SpriteCtx): void {
  paintPollo(spr);
  raceKit(spr, true);
}

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];
const KIT_LOOK: Look = ['citrone-xsarah', { paint: paintXsarahKit, bare: true }];
const RX_LOOK: Look = ['pollo-6r', { paint: paintPolloRx, bare: true }];

/** Batch 14's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH14_LOOKS: [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }][] = [
  ['kiya-pickanto', { paint: paintPickanto, bare: true }],
  ['fyat-tiposw', { paint: paintTiposw, bare: true }],
  ['ordi-aye3', { paint: paintA3t, bare: true }],
  ['ordi-arrs2avant', { paint: paintRs2, bare: true }],
  ['vaxhaul-manta400', { paint: paintManta, bare: true }],
  ['pugoat-206', { paint: paint206, bare: true }],
  // the roster cars' own bodies stay as they are unless their race build's switch is on
  ...(FIX.xsarakit ? [KIT_LOOK] : []),
  ...(FIX.polorx ? [RX_LOOK] : []),
];
