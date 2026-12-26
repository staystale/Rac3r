// brands/flogger.mjs - FLOGGER (the swipe app): yellow, a hatchback and the heart you swipe it
// right with; "SWIPE RIGHT. DRIVE AWAY."
import { TONES, rampOf, rimStops, boardPlate, polyMask, ovalMask, plate } from '../style.mjs';
import { carSide } from '../motifs.mjs';
import { boardWords, letterSticker } from './placeboard.mjs';

const BLACK = rampOf(TONES.black), RED = rampOf(TONES.red);

/** @returns the FLOGGER sticker (18 x 10) */
export function sticker() {
  return letterSticker(TONES.yellow, 'FLOG', '#2a1a14');
}

/** @returns the FLOGGER board (312 x 42) */
export function board() {
  const { pic } = boardPlate(TONES.yellow, rimStops(BLACK));
  carSide(pic, 9, 12, 50, TONES.red);
  boardWords(pic, 68, 'FLOGGER', BLACK, 'SWIPE RIGHT. DRIVE AWAY.', RED.deep);
  const heart = [ovalMask(312, 42, 273, 17, 8, 8), ovalMask(312, 42, 289, 17, 8, 8),
    polyMask(312, 42, [[266, 21], [296, 21], [281, 37]])];
  for (const part of heart) plate(pic, part, 0, RED);
  return pic;
}
