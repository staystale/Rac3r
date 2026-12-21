// render/lplates.ts - LEARNER PLATES on a car's sprite: a white square with a red L
// on the front and rear edges, and a driving-school roof sign. Painted on the art grid
// as the police car's roof and number are (render/carsprite.ts paintPolice), after the body, so
// the pixels are the car's own size: one pixel is 1 / SPRITE_PPM m. in the Test Centre
// every car wears them, by the rule wearsLPlates (the cars' looks carry it to the sprite).
import { COL } from '../world/colours.ts';
import type { SpriteCtx } from './carsprite.ts';
import { LEVEL } from '../world/state.ts';
import { FIX } from '../core/fixes.ts';
import { storyStore } from '../story/store.ts';

// sprite px a plate's white face is square (SPRITE_PPM 17.3: 5 px = 0.29 m, a real plate is
// 0.18 m: the L has to read from above at phone size); the dark rim round it adds 1 px a side
export const PLATE_FACE_PX = 5;
// sprite px the plate's front edge is in from the car's nose, and its rear edge from the tail
const NOSE_IN_PX = 2, TAIL_IN_PX = 1;
// the roof sign: px along the car and across it (face, without its rim), and where its rear edge
// is, as a share of the length from the tail (the middle of the Pickanto roof)
const SIGN_DEPTH_PX = 5, SIGN_SPAN_PX = 11, SIGN_AT = 0.29;

/**
 * One plate: dark rim, white face, the red L standing along the car (its stem towards the nose,
 * its foot at the tail pointing to the car's +y side).
 * @param spr the painting context
 * @param rearX the plate's rear edge on the art grid (face, without its rim), px
 * @param centreY the plate's middle across the car, px
 * @param facePx the white face's side, px
 */
function paintPlate(spr: SpriteCtx, rearX: number, centreY: number, facePx: number): void {
  const { block } = spr;
  const sideY = centreY - Math.floor(facePx / 2);
  block(rearX - 1, sideY - 1, facePx + 2, facePx + 2, COL.roofNumber);
  block(rearX, sideY, facePx, facePx, COL.signWhite);
  const strokePx = facePx >= 8 ? 2 : 1;
  const armPx = facePx - 2;
  block(rearX + 1, sideY + 1, armPx, strokePx, COL.learnerRed);
  block(rearX + 1, sideY + 1, strokePx, armPx, COL.learnerRed);
}

/**
 * The driving-school roof sign: a white box across the roof with a red L on it, a dark rim.
 * @param spr the painting context
 */
function paintRoofSign(spr: SpriteCtx): void {
  const { block, mid, lengthPx } = spr;
  const rearX = Math.round(lengthPx * SIGN_AT);
  const sideY = mid - Math.floor(SIGN_SPAN_PX / 2);
  block(rearX - 1, sideY - 1, SIGN_DEPTH_PX + 2, SIGN_SPAN_PX + 2, COL.roofNumber);
  block(rearX, sideY, SIGN_DEPTH_PX, SIGN_SPAN_PX, COL.signWhite);
  block(rearX + 1, mid - 1, SIGN_DEPTH_PX - 2, 1, COL.learnerRed);
  block(rearX + 1, mid - 1, 1, 3, COL.learnerRed);
}

/**
 * Paints the learner plates on the car's front and rear edges, and the roof sign when asked.
 * @param spr the painting context (the car's sprite so far)
 * @param hasRoofSign true for a driving-school car
 * @param facePx the plate face's side, px (PLATE_FACE_PX)
 */
export function paintLPlates(spr: SpriteCtx, hasRoofSign: boolean,
  facePx: number = PLATE_FACE_PX): void {
  const { lengthPx, mid } = spr;
  paintPlate(spr, lengthPx - NOSE_IN_PX - facePx, mid, facePx);
  paintPlate(spr, TAIL_IN_PX + 1, mid, facePx);
  if (hasRoofSign) paintRoofSign(spr);
}

// the looks (comma-wrapped, as render/carsprite.ts reads them) that make a sprite wear plates, and
// plates with the roof sign
const PLATES_LOOK = ',learner,', SIGN_LOOK = ',learner,learnersign,';

/**
 * THE RULE: whether the cars of the level being played wear L plates. The one place to change
 * when the plates are to come off at the licence.
 * @returns true when the level is the Test Centre
 */
export function wearsLPlates(): boolean {
  return !!LEVEL && LEVEL.id === 'testcentre';
}

// each car's looks as drawn here: the spec's own looks they were made from, whether it is the
// player's, and the result (made once, so a frame allocates nothing)
const DRAWN_LOOKS = new WeakMap<object, { base: string; isYou: boolean; looks: string }>();

/**
 * A car's looks with the learner look added: plates for all, the roof sign too for every car but
 * the player's (the driving-school cars).
 * @param spec the car's spec
 * @param spec.looks its own looks
 * @param isYou true for the player's car
 * @returns the looks to draw it with
 */
export function learnerLooks(spec: { looks?: string }, isYou: boolean): string {
  const base = spec.looks || '';
  let kept = DRAWN_LOOKS.get(spec);
  if (!kept || kept.base !== base || kept.isYou !== isYou) {
    kept = { base, isYou, looks: base + (isYou ? PLATES_LOOK : SIGN_LOOK) };
    DRAWN_LOOKS.set(spec, kept);
  }
  return kept.looks;
}

/**
 * ?storyhub (with ?story), the owner's 12-14 rule: YOUR car wears L plates until the Story save
 * holds the driving licence, then none, everywhere - the hub, any event. In a Test Centre lesson
 * it is the school car, which keeps its roof sign. The learners of the Test Centre keep theirs
 * (the rule above).
 * @param spec the player's car's spec
 * @param spec.looks its own looks
 * @returns the looks to draw it with, or null (Test mode: the rule above)
 */
export function storyPlayerLooks(spec: { looks?: string }): string | null {
  if (!FIX.storyhub) return null;
  if (wearsLPlates()) return learnerLooks(spec, false);
  const save = storyStore().save;
  return save && save.licences.includes('driving') ? spec.looks || '' : learnerLooks(spec, true);
}
