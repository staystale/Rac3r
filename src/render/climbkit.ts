// render/climbkit.ts - THE HILL CLIMB KIT (the ':climb' race versions, raceversions.ts): the huge
// Pikes Peak rear wing on swan necks overhanging the tail with its shadow on the deck, and the
// front splitter with its dive planes, drawn over any body the way the BMV E36 Peak's are
// (newcarlooks3.ts paintE36). The wing is drawn over the rally wing the car's own painter may
// have put on (its shadow covers it). It shows from the look 'climbkit' (upgradelooks.ts looksOf:
// the car is at its Peak version's levels), so no other version of the car changes. Everything
// stays inside the sprite's 2 px margin (carsprite.ts makeSpriteCtx).
import type { SpriteCtx } from './carsprite.ts';

// the wing's shadow on the deck and its swan necks
const DECK_SHADE = '#00000055', NECK = '#2a2d34', PLATE = '#16181d';

/**
 * Paints the hill climb kit over a painted body.
 * @param spr the painting context
 */
export function paintClimbKit(spr: SpriteCtx): void {
  const { spec, lengthPx: len, widthPx: wid, mid, outline, third, light, block } = spr;
  // the front splitter and the dive planes
  block(len - 1, -1, 3, wid + 2, outline);
  block(len, 0, 2, wid, third);
  for (const y of [-2, wid]) block(len - 6, y, 5, 2, third);
  if (spec.noWing) return;
  // the rear wing: its shadow, its outline, the blade (the third colour) with its lit edge, the
  // end plates and the two swan necks
  block(1, 0, 7, wid, DECK_SHADE);
  block(-2, -2, 6, wid + 4, outline);
  block(-1, -1, 4, wid + 2, third);
  block(0, -1, 1, wid + 2, light);
  block(-2, -2, 7, 2, PLATE);
  block(-2, wid, 7, 2, PLATE);
  for (const y of [mid - 6, mid + 5]) block(3, y, 5, 2, NECK);
}
