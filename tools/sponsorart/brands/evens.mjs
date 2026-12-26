// brands/evens.mjs - EVENS HALFSHORE (a big dealer group): purple and gold, a coin that says
// half, and a promise of fifty fifty.
import { TONES, rampOf, rimStops, boardPlate, ovalMask, polyMask, fillMask, textMask, plate } from '../style.mjs';
import { FACES } from '../font.mjs';
import { SIZE, boardWords, letterSticker } from './placeboard.mjs';

const PURPLE = '#7a2a5c', GOLD = rampOf(TONES.gold), WHITE = rampOf('#fbfcfe', 0.4);

/** @returns the EVENS HALFSHORE sticker (18 x 10) */
export function sticker() {
  return letterSticker(PURPLE, 'EVEN', '#f6d24a');
}

/** @returns the EVENS HALFSHORE board (312 x 42) */
export function board() {
  const { pic } = boardPlate(PURPLE, rimStops(GOLD));
  plate(pic, ovalMask(312, 42, 33, 21, 17, 17), 0, GOLD);
  fillMask(pic, ovalMask(312, 42, 33, 21, 12, 12), GOLD.dark);
  fillMask(pic, textMask(FACES.big, '1/2', SIZE, 20, 14, 2), GOLD.hi);
  boardWords(pic, 62, 'EVENS HALFSHORE', WHITE, 'FIFTY FIFTY ON EVERY CAR', GOLD.hi);
  const wave = polyMask(312, 42, [[270, 33], [282, 25], [294, 33], [306, 25], [306, 29],
    [294, 37], [282, 29], [270, 37]]);
  plate(pic, wave, 0, rampOf(TONES.sky));
  return pic;
}
