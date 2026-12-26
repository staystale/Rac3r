// brands/pointless.mjs - MOTOR POINTLESS (a big dealer group): charcoal and gold, a crown worn
// by a hatchback, and premium for no reason.
import { TONES, rampOf, rimStops, boardPlate, polyMask, plate } from '../style.mjs';
import { carSide } from '../motifs.mjs';
import { boardWords, letterSticker } from './placeboard.mjs';

const GOLD = rampOf(TONES.gold), WHITE = rampOf('#fbfcfe', 0.4);

/** @returns the MOTOR POINTLESS sticker (18 x 10) */
export function sticker() {
  return letterSticker('#3a3f4a', 'MP', '#f6d24a');
}

/** @returns the MOTOR POINTLESS board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#3a3f4a', rimStops(GOLD));
  carSide(pic, 9, 19, 44, TONES.sky);
  const crown = polyMask(312, 42, [[19, 18], [19, 8], [26, 13], [31, 6], [36, 13], [43, 8],
    [43, 18]]);
  plate(pic, crown, 0, GOLD);
  boardWords(pic, 62, 'MOTOR POINTLESS', GOLD, 'PREMIUM. FOR NO REASON.', WHITE.hi);
  return pic;
}
