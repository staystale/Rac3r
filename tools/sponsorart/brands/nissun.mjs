// brands/nissun.mjs - NISSUN (the Nissan parody): the chrome ring with the name bar, and a big
// orange sun - the sun IS the joke. Sticker: the sun alone on a short bar. Board: the whole ring
// with its sun beside the long name bar.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, boardPlate, bevelText, textMask, outline, fillMask, newPic, chromeRim, boxMask, plate, fieldPlate, fieldRim, polyMask, bevelFill } from '../style.mjs';
import { sun, figure } from '../motifs.mjs';

const WHITE = rampOf('#fbfcfe', 0.4), STEEL = rampOf(TONES.steel), ORANGE = rampOf(TONES.orange);
const SIZE = { width: 312, height: 42 };

/** @returns the NISSUN sticker: a sunrise, a half sun with rays over a dark road, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  const ray = '#ffc830', rays = [];
  for (let step = 0; step < 5; step++) {
    const angle = Math.PI * (1.1 + step * 0.2), c = Math.cos(angle), s = Math.sin(angle);
    rays.push({ colour: ray, line: [10 + c * 5.8, 10.2 + s * 5.8, 10 + c * 8.6, 10.2 + s * 8.6, 1.5] });
  }
  figure(pic, 10, 7, 7, [...rays,
    { colour: '#e8590c', oval: [10, 10.2, 5.4, 5.4] },
    { colour: '#ff8a1a', oval: [10, 10.2, 4.4, 4.4] },
    { colour: '#ffd070', oval: [8.2, 8.4, 1.2, 1] },
    { colour: '#2a2d34', poly: [[1, 10.6], [19, 10.6], [19, 13], [1, 13]] },
    { colour: '#f7c81e', line: [3, 11.8, 7, 11.8, 0.7] },
    { colour: '#f7c81e', line: [13, 11.8, 17, 11.8, 0.7] },
  ]);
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
