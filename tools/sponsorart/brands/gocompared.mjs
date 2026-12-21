// brands/gocompared.mjs - GO COMPARED (national, the GoCompare parody): green and white, and two
// cars on a pair of scales that both weigh exactly the same. "Both quotes the same*".
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, boardPlate, bevelText, textMask, fillMask, newPic, boxMask, plate,
  lineMask, badgePart } from '../style.mjs';
import { carSide } from '../motifs.mjs';

const GREEN = rampOf('#12a150'), WHITE = rampOf('#fbfcfe', 0.4), PURPLE = rampOf('#5a2ca0');
const SIZE = { width: 312, height: 42 };

/** @returns the GO COMPARED sticker (18 x 10): GO and a big equals sign */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, GREEN);
  fillMask(pic, textMask(FACES.small, 'GO', { width: 18, height: 10 }, 2, 2, 1), WHITE.mid);
  fillMask(pic, boxMask(18, 10, 10, 3, 6, 1, 0), WHITE.mid);
  fillMask(pic, boxMask(18, 10, 10, 6, 6, 1, 0), WHITE.mid);
  fillMask(pic, boxMask(18, 10, 2, 8, 14, 1, 0), PURPLE.mid);
  return pic;
}

/** @returns the GO COMPARED board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#12a150', rimStops(PURPLE));
  carSide(pic, 8, 14, 34, TONES.white);
  carSide(pic, 58, 14, 34, TONES.white);
  fillMask(pic, boxMask(312, 42, 46, 21, 8, 3, 0), WHITE.mid);
  fillMask(pic, boxMask(312, 42, 46, 26, 8, 3, 0), WHITE.mid);
  bevelText(pic, textMask(FACES.big, 'GO COMPARED', SIZE, 104, 7, 3), WHITE, 2);
  bevelText(pic, textMask(FACES.big, 'BOTH QUOTES EXACTLY THE SAME*', SIZE, 104, 29, 1), WHITE, 1);
  return pic;
}
