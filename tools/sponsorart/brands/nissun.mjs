// brands/nissun.mjs - NISSUN (the Nissan parody): the chrome ring with the name bar, and a big
// orange sun - the sun IS the joke. Sticker: the sun alone on a short bar. Board: the whole ring
// with its sun beside the long name bar.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, boardPlate, bevelText, textMask, outline, fillMask, newPic, chromeRim, boxMask, plate, fieldPlate, fieldRim, polyMask, bevelFill } from '../style.mjs';
import { sun } from '../motifs.mjs';

const WHITE = rampOf('#fbfcfe', 0.4), STEEL = rampOf(TONES.steel), ORANGE = rampOf(TONES.orange);
const SIZE = { width: 312, height: 42 };

/** @returns the NISSUN sticker: just the big rayed sun disc, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  for (let ray = 0; ray < 12; ray++) {
    const angle = Math.PI * 2 * ray / 12 + 0.13, half = 0.17;
    const spike = polyMask(20, 14, [[10 + Math.cos(angle - half) * 4, 7 + Math.sin(angle - half) * 4],
      [10 + Math.cos(angle) * 7.4, 7 + Math.sin(angle) * 7.4], [10 + Math.cos(angle + half) * 4, 7 + Math.sin(angle + half) * 4]]);
    fillMask(pic, spike, '#ffc830');
  }
  const disc = ovalMask(20, 14, 10, 7, 4.6, 4.6);
  outline(pic, disc, '#8a2a08');
  bevelFill(pic, disc, rampOf(TONES.orange));
  fillMask(pic, ovalMask(20, 14, 8.6, 5.6, 1.3, 1), '#ffd070');
  return pic;
}

/** @returns the NISSUN board (312 x 42): the ring and its sun, the bar growing out of it */
export function board() {
  const { pic } = boardPlate('#1d2028', rimStops(STEEL));
  const ring = ovalMask(312, 42, 28, 21, 16, 16);
  outline(pic, ring, '#0b0d12');
  chromeRim(pic, ring, 3);
  const inner = ring.eroded(4);
  fillMask(pic, inner, '#15181f');
  sun(pic, 28, 21, 7, 10, 4, inner);
  const bar = boxMask(312, 42, 47, 12, 132, 19, 2);
  outline(pic, bar, '#0b0d12');
  plate(pic, bar, 1, rampOf('#1b1d26'));
  bevelText(pic, textMask(FACES.big, 'NISSUN', SIZE, 76, 14, 2), WHITE, 1);
  bevelText(pic, textMask(FACES.big, 'RISE AND', SIZE, 196, 8, 2), ORANGE, 1);
  bevelText(pic, textMask(FACES.big, 'DRIVE.', SIZE, 196, 23, 2), WHITE, 1);
  return pic;
}
