// render/newcarlooks20.ts - CAR BATCH 16's bodies from above (newcars23.ts, roadrows16.ts): the
// four new road coupes and saloon (S15, RX-7, Chaser, Skyline) each its own painter, built from
// the earlier batches' helpers (planBody, hatchCabin, roundPlan, rearWing), and the DRIFT KIT
// drawn over a body by the car's levels: the wide arches (flares), the wing and the flank
// stickers (each only while its switch is on: core/fixes.ts). A road version shows the kit only
// when its levels bring it (roadversions.ts showsRacePart); the Silvia S13's body is the roster's
// own drift coupe, its ducktail now a level's wing.
import { FIX } from '../core/fixes.ts';
import { CHR, HEAD, TAIL, paintDrift, type SpriteCtx } from './carsprite.ts';
import { INK, planBody } from './newcarlooks.ts';
import { SHADE_SOFT } from './newcarlooks2.ts';
import { hatchCabin } from './rxcarlooks.ts';
import { roundPlan } from './beginnerlooks.ts';
import { rearWing } from './newcarlooks6.ts';
import { paintSoopra, paintZed350 } from './newcarlooks8.ts';
import { paintEm3 } from './newcarlooks5.ts';
import { showsRacePart } from '../roadversions.ts';
import { SPRITE_PPM } from './shared.ts';

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

// each drift build's flank stickers (a livery colour of its own)
const STICKER: Record<string, string> = { 'drift-s13': '#e86fa8', 'sylvya-s15': '#2f9fd8',
  'madza-rx7': '#e0603a', 'toyoter-chasah': '#8a4fd0', 'nissun-skylane': '#e8c42a',
  'toyoter-soopra': '#e0603a', 'nissun-350zed': '#2f9fd8', 'em3-e46': '#e8c42a' };

/**
 * The drift kit over a body by the car's levels: the flares as dark arch lines at the wheels with
 * flank stickers between them, and the wing across the tail (not once knocked off).
 * @param spr the painting context
 */
function driftKit(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, block, along, spec } = spr;
  if (showsRacePart(spec, ',flares,')) {
    const rearAxle = Math.round(len / 2 - spec.lr * SPRITE_PPM);
    const frontAxle = Math.round(len / 2 + spec.lf * SPRITE_PPM);
    for (const axle of [rearAxle, frontAxle]) {
      block(axle - 5, 0, 10, 1, INK);
      block(axle - 5, wid - 1, 10, 1, INK);
    }
    const sticker = STICKER[String(spec.id).split('#')[0]] || spr.third;
    block(rearAxle + 6, 1, Math.max(1, frontAxle - rearAxle - 12), 1, sticker);
    block(rearAxle + 6, wid - 2, Math.max(1, frontAxle - rearAxle - 12), 1, sticker);
  }
  if (!spec.noWing && showsRacePart(spec, ',wing,')) {
    rearWing(spr, along(0.07), 2, INK);
    rearWing(spr, along(0.07), 3, INK);
  }
}

/**
 * A body with the drift kit over it.
 * @param body the roster car's own painter
 * @returns the painter
 */
const withDriftKit = (body: (spr: SpriteCtx) => void) => (spr: SpriteCtx): void => {
  body(spr);
  driftKit(spr);
};

/**
 * NISSUN SYLVYA S13: the roster's drift coupe (pop-up lamps, bonnet vents, stickers) with the
 * ducktail only where the levels bring a wing, and the drift kit.
 * @param spr the painting context
 */
function paintSylvya13(spr: SpriteCtx): void {
  const noWing = !showsRacePart(spr.spec, ',wing,');
  paintDrift({ ...spr, spec: { ...spr.spec, noWing: noWing || spr.spec.noWing } });
  driftKit(spr);
}

/**
 * NISSUN SYLVYA S15 SPEK-ARR (Silvia S15): the low, smooth coupe - slim raked lamps, the short
 * tail with the small lip and the wide tail lamps.
 * @param spr the painting context
 */
function paintSylvya15(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.08, 0.12));
  hatchCabin(spr, { rear: 0.04, roofFrom: 0.17, roofTo: 0.5, screenTo: 0.68, half: 0.62 },
    spr.roofShade);
  for (const y of [1, wid - 5]) {
    block(len - 7, y, 6, 3, HEAD);
    block(len - 7, y, 6, 1, SHADE_SOFT);
  }
  block(len - 2, mid - 5, 2, 11, INK);
  block(len - 2, mid - 5, 2, 1, CHR);
  block(along(0.04), mid - 5, 1, 11, INK);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
}

/**
 * MADZA RX-SEVVEN (RX-7 FD): the lowest, roundest body - closed pop-up lamp lids, the pinched
 * waist, two round tail lamps each side.
 * @param spr the painting context
 */
function paintRx7(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.07, 0.1, 0.16));
  hatchCabin(spr, { rear: 0.05, roofFrom: 0.2, roofTo: 0.46, screenTo: 0.64, half: 0.6 },
    spr.roofShade);
  for (const y of [2, wid - 6]) block(len - 7, y, 4, 4, INK);
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 5, 3, 1, CHR);
  block(len - 1, 3, 1, wid - 6, INK);
  for (const y of [1, wid - 5]) {
    block(0, y, 2, 2, TAIL);
    block(0, y + 2, 2, 2, TAIL);
  }
  block(along(0.05), mid - 4, 1, 9, INK);
}

/**
 * TOYOTER CHASAH TOURER VEE (Chaser JZX100): the four-door saloon - the long bonnet and boot, the
 * glasshouse between them, the slim lamps and the wide tail-lamp bar.
 * @param spr the painting context
 */
function paintChaser(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.03, 0.05, 0.1));
  hatchCabin(spr, { rear: 0.13, roofFrom: 0.24, roofTo: 0.56, screenTo: 0.7, half: 0.68 },
    spr.roofShade);
  block(along(0.13), mid - 6, 1, 13, INK);
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 3, HEAD);
  block(len - 3, mid - 6, 3, 13, INK);
  block(len - 3, mid - 6, 3, 1, CHR);
  block(len - 3, mid + 6, 3, 1, CHR);
  block(along(0.04), 3, 1, wid - 6, INK);
  for (const y of [0, wid - 4]) block(0, y, 2, 4, TAIL);
  block(0, mid - 5, 1, 11, TAIL);
}

/**
 * NISSUN SKYLANE 25GT-T (Skyline ER34): the long coupe-saloon - the cabin set back, the grille
 * between the slim lamps and the four round tail lamps.
 * @param spr the painting context
 */
function paintSkyline(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, mid, block, along } = spr;
  planBody(spr, (x) => mid * roundPlan(x / (len - 1), 0.04, 0.06, 0.11));
  hatchCabin(spr, { rear: 0.1, roofFrom: 0.21, roofTo: 0.52, screenTo: 0.68, half: 0.65 },
    spr.roofShade);
  block(along(0.1), mid - 5, 1, 11, INK);
  for (const y of [1, wid - 5]) block(len - 6, y, 5, 3, HEAD);
  block(len - 3, mid - 5, 3, 11, INK);
  block(len - 3, mid - 5, 3, 1, CHR);
  block(len - 3, mid + 5, 3, 1, CHR);
  for (const y of [1, wid - 5]) {
    block(0, y, 2, 2, TAIL);
    block(0, y + 2, 2, 2, TAIL);
  }
  block(along(0.04), mid - 4, 1, 9, INK);
}

/** Batch 16's bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH16_LOOKS: Look[] = [
  ...(FIX.s13road ? [['drift-s13', { paint: paintSylvya13 }] as Look] : []),
  ...(FIX.s15 ? [['sylvya-s15', { paint: withDriftKit(paintSylvya15), bare: true }] as Look]
    : []),
  ...(FIX.rx7 ? [['madza-rx7', { paint: withDriftKit(paintRx7), bare: true }] as Look] : []),
  ...(FIX.chaser ? [['toyoter-chasah', { paint: withDriftKit(paintChaser), bare: true }] as Look]
    : []),
  ...(FIX.skyline ? [['nissun-skylane', { paint: withDriftKit(paintSkyline), bare: true }] as Look]
    : []),
  ...(FIX.supradrift ? [['toyoter-soopra',
    { paint: withDriftKit(paintSoopra), bare: true }] as Look] : []),
  ...(FIX.zdrift ? [['nissun-350zed',
    { paint: withDriftKit(paintZed350), bare: true }] as Look] : []),
  ...(FIX.e46drift ? [['em3-e46', { paint: withDriftKit(paintEm3), bare: true }] as Look] : []),
];
