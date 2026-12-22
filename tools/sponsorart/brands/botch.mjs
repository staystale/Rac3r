// brands/botch.mjs - BOTCH (the Bosch parody): a red disc, and wound round it a roll of silver
// duct tape: everything is held together with it.
import { TONES, rampOf, rimStops, ovalMask, plate, fillMask, newPic, boxMask, outline, bevelFill, polyMask, Mask, fieldPlate, fieldRim } from '../style.mjs';
import { layoutBoard, figure } from '../motifs.mjs';

const INK = '#0b0d12';

const RED = rampOf(TONES.red), TAPE = rampOf('#aeb4bd'), WHITE = rampOf('#fbfcfe', 0.4);

/** A silver roll of duct tape on its cardboard core, a torn strip peeling off (sticker radius 7, board 16). */
function tapeRoll(pic, cx, cy, r) {
  const silver = '#c8ced8', dark = '#7a828f';
  figure(pic, cx, cy, r, [
    { colour: silver, poly: [[9, 10.6], [19, 9.4], [18.2, 11.2], [19, 12.4], [18, 13], [9, 13]] },
    { colour: '#f2f5fa', line: [10, 11, 17.4, 10.4, 0.8] },
    { colour: silver, oval: [8, 7, 6.6, 6.2] },
    { colour: dark, oval: [8, 7, 4.2, 4] },
    { colour: '#b88c52', oval: [8, 7, 3.4, 3.2] },
    { colour: INK, oval: [8, 7, 1.9, 1.8] },
    { colour: '#f2f5fa', line: [4, 3.6, 6, 2.4, 0.9] },
  ]);
}

/** @returns the BOTCH sticker: the roll of tape, die-cut */
export const SHAPED = true;
export const STICKER_SIZE = { width: 20, height: 14 };

export function sticker(pic = newPic(20, 14)) {
  tapeRoll(pic, 10, 7, 7);
  return pic;
}

/** @returns the BOTCH board (312 x 42) */
export function board() {
  return layoutBoard({ base: TONES.red, rim: rimStops(TAPE), icon: (pic, a) =>
    tapeRoll(pic, a.left + a.width / 2, a.top + a.height / 2, 16),
  name: 'BOTCH', nameRamp: WHITE, slogan: "IT'LL DO. PROBABLY.", sloganRamp: rampOf('#ffd8d0', 0.4) });
}
