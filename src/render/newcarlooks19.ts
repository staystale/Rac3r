// render/newcarlooks19.ts - CAR BATCH 15's race builds from above (newcars22.ts): each roster
// car's own body, with its race kit drawn over it by the car's levels - the track cars' flares and
// wing (GT3, BTCC), the rally and RX kit of newcarlooks18.ts (flares, wing or lip, scoop, flaps).
import { paintLambo, type SpriteCtx } from './carsprite.ts';
import { INK } from './newcarlooks.ts';
import { rearWing } from './newcarlooks6.ts';
import { raceKit } from './newcarlooks18.ts';
import { paintGtarr } from './newcarlooks8.ts';
import { paintVantage, paintI30n, paintCinqt2 } from './newcarlooks17.ts';
import { paintAshtray, paintCoarsa } from './newcarlooks4.ts';
import { paintRs200 } from './newcarlooks10.ts';
import { showsRacePart } from '../roadversions.ts';
import { SPRITE_PPM } from './shared.ts';

/**
 * A track car's race kit over its body: the flares as dark arch lines at the wheels, the lip and
 * the big wing on the tail, each by the car's levels (no mud flaps).
 * @param spr the painting context
 */
export function trackKit(spr: SpriteCtx): void {
  const { lengthPx: len, widthPx: wid, block, along } = spr;
  if (showsRacePart(spr.spec, ',flares,')) {
    const rearAxle = Math.round(len / 2 - spr.spec.lr * SPRITE_PPM);
    const frontAxle = Math.round(len / 2 + spr.spec.lf * SPRITE_PPM);
    for (const axle of [rearAxle, frontAxle]) {
      block(axle - 5, 0, 10, 1, INK);
      block(axle - 5, wid - 1, 10, 1, INK);
    }
  }
  rearWing(spr, along(0.07), 2, INK);
  rearWing(spr, along(0.07), 3, INK);
}

type Look = [string, { paint: (spr: SpriteCtx) => void; bare?: boolean }];

/**
 * A body with its kit drawn over it.
 * @param body the roster car's own painter
 * @param kit the race kit's painter
 * @returns the painter
 */
const withKit = (body: (spr: SpriteCtx) => void, kit: (spr: SpriteCtx) => void) =>
  (spr: SpriteCtx): void => {
    body(spr);
    kit(spr);
  };

const GROUP_B_KIT = (spr: SpriteCtx): void => raceKit(spr, true);
const S1600_KIT = (spr: SpriteCtx): void => raceKit(spr, false);

/** Batch 15's race builds' bodies by id (render/carlooks.ts LOOKS takes them). */
export const BATCH15_LOOKS: Look[] = [
  ['nissun-gtarr',
    { paint: withKit(paintGtarr, trackKit), bare: true }] as Look,
  ['lambo-awd', { paint: withKit(paintLambo, trackKit) }] as Look,
  ['aston-vantage',
    { paint: withKit(paintVantage, trackKit), bare: true }] as Look,
  ['ashtray-j',
    { paint: withKit(paintAshtray, trackKit), bare: true }] as Look,
  ['hiyundai-i30n',
    { paint: withKit(paintI30n, trackKit), bare: true }] as Look,
  ['fjord-rs200',
    { paint: withKit(paintRs200, GROUP_B_KIT), bare: true }] as Look,
  ['renolt-cinqt2',
    { paint: withKit(paintCinqt2, GROUP_B_KIT), bare: true }] as Look,
  ['coarsa-c',
    { paint: withKit(paintCoarsa, S1600_KIT), bare: true }] as Look,
];
