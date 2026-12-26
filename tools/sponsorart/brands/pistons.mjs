// brands/pistons.mjs - PISSTONHEADS (race cars, tuned cars, dear classics): black and orange, a
// piston with eyes on it and a flame, loud, dear, no refunds.
import { TONES, rampOf, rimStops, boardPlate, polyMask, ovalMask, plate, fillMask, boxMask } from '../style.mjs';
import { boardWords, letterSticker } from './placeboard.mjs';

const ORANGE = rampOf(TONES.orange), STEEL = rampOf(TONES.steel), YELLOW = rampOf(TONES.yellow);

/** @returns the PISSTONHEADS sticker (18 x 10) */
export function sticker() {
  return letterSticker('#14171c', 'PH', '#ff6a2b');
}

/** @returns the PISSTONHEADS board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#14171c', rimStops(ORANGE));
  plate(pic, polyMask(312, 42, [[22, 17], [28, 7], [34, 15], [40, 6], [44, 17]]), 0, ORANGE);
  plate(pic, polyMask(312, 42, [[28, 17], [33, 11], [38, 17]]), 0, YELLOW);
  plate(pic, boxMask(312, 42, 16, 18, 34, 18, 1), 0, STEEL);
  for (const ringY of [22, 26]) fillMask(pic, boxMask(312, 42, 17, ringY, 32, 1, 0), '#2a2d34');
  for (const eyeX of [27, 38]) {
    fillMask(pic, ovalMask(312, 42, eyeX, 31, 3, 3), '#ffffff');
    fillMask(pic, ovalMask(312, 42, eyeX + 1, 32, 1, 1), '#14171c');
  }
  boardWords(pic, 62, 'PISSTONHEADS', ORANGE, 'LOUD. DEAR. NO REFUNDS.', STEEL.light);
  return pic;
}
