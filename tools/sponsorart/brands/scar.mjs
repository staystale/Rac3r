// brands/scar.mjs - SCAR GIANT (a big dealer group): amber, a car far too big for the sign and
// a tiny man looking up at it.
import { TONES, rampOf, rimStops, boardPlate, ovalMask, plate, fillMask, boxMask } from '../style.mjs';
import { carSide } from '../motifs.mjs';
import { boardWords, letterSticker } from './placeboard.mjs';

const BLACK = rampOf(TONES.black), RED = rampOf(TONES.red);

/** @returns the SCAR GIANT sticker (18 x 10) */
export function sticker() {
  return letterSticker('#c88a1a', 'SCAR', '#14171c');
}

/** @returns the SCAR GIANT board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#c88a1a', rimStops(BLACK));
  carSide(pic, 7, 5, 64, TONES.red);
  plate(pic, ovalMask(312, 42, 81, 25, 2, 2), 0, rampOf(TONES.skin));
  fillMask(pic, boxMask(312, 42, 80, 28, 3, 6, 0), BLACK.mid);
  boardWords(pic, 96, 'SCAR GIANT', BLACK, 'ALL THE CARS. ALL OF THEM.', BLACK.mid);
  return pic;
}
