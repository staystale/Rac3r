// brands/autograss.mjs - AUTOGRASS (national, the Autoglass parody): white and red, and a
// windscreen with grass growing up through the bottom edge. "We repair. We replace. We mow."
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, polyMask, boardPlate, bevelText, textMask, fillMask, newPic,
  boxMask, plate, outline, fieldPlate, fieldRim } from '../style.mjs';

const RED = rampOf('#c8202c'), GREEN = rampOf('#3fa33a'), PALE = rampOf('#e9eef2');
const GLASS = rampOf('#9fd3ee'), SIZE = { width: 312, height: 42 };

/**
 * A windscreen with a gleam and a row of grass blades growing up from its bottom edge.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 * @param height px
 */
function grassScreen(pic, left, top, width, height) {
  const w = pic.width, h = pic.height, x = (s) => left + width * s, y = (s) => top + height * s;
  const screen = polyMask(w, h, [[x(0.12), y(0)], [x(0.88), y(0)], [x(1), y(0.9)], [x(0), y(0.9)]]);
  plate(pic, screen, 0, GLASS);
  fillMask(pic, polyMask(w, h, [[x(0.3), y(0.05)], [x(0.4), y(0.05)], [x(0.2), y(0.8)], [x(0.1), y(0.8)]]),
    '#e6f6ff');
  const blade = Math.max(1, Math.round(width / 14));
  for (let at = 0, n = 0; at < width - blade; at += blade + 1, n++) {
    const rise = Math.round(height * (0.2 + 0.18 * ((n * 7) % 3)));
    fillMask(pic, boxMask(w, h, left + at, top + height * 0.95 - rise, blade, rise, 0), n % 2 ? GREEN.mid : GREEN.light);
    pic.set(left + at, Math.round(top + height * 0.95 - rise), GREEN.hi);
  }
}

/** @returns the AUTOGRASS sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fieldPlate(pic, RED);
  grassScreen(pic, 2, 1, 14, 8);
  return pic;
}

/** @returns the AUTOGRASS board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#e9eef2', rimStops(RED));
  grassScreen(pic, 10, 5, 62, 31);
  bevelText(pic, textMask(FACES.big, 'AUTOGRASS', SIZE, 84, 7, 3), GREEN, 2);
  bevelText(pic, textMask(FACES.big, 'WE REPAIR. WE REPLACE. WE MOW.', SIZE, 84, 29, 1), RED, 1);
  return pic;
}
