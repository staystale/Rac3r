// brands/dodgydave.mjs - DODGY DAVE'S DISCOUNT MOTORS (local): a garish red, white and blue sale
// sign, a very cheap car, and a mileage that "is a state of mind".
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, polyMask, boardPlate, bevelText, textMask, outline, fillMask,
  newPic, boxMask, plate } from '../style.mjs';
import { carSide } from '../motifs.mjs';

const RED = rampOf(TONES.red), WHITE = rampOf('#fbfcfe', 0.4), BLUE = rampOf(TONES.blue);
const YELLOW = rampOf(TONES.yellow), SIZE = { width: 312, height: 42 };

/**
 * A starburst with a price or a claim on it.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px
 * @param points how many points
 * @returns the burst's Mask
 */
function burst(pic, cx, cy, radius, points) {
  const corners = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = Math.PI * i / points, reach = i % 2 ? radius * 0.72 : radius;
    corners.push([cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach]);
  }
  const mask = polyMask(pic.width, pic.height, corners);
  plate(pic, mask, 0, YELLOW);
  return mask;
}

/** @returns the DODGY DAVE sticker (18 x 10): DAVE in sale yellow on blue, under a red stripe */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, BLUE);
  fillMask(pic, boxMask(18, 10, 1, 1, 16, 2, 0), RED.mid);
  fillMask(pic, textMask(FACES.small, 'DAVE', { width: 18, height: 10 }, 1, 3, 1), YELLOW.hi);
  fillMask(pic, textMask(FACES.small, 'DAVE', { width: 18, height: 10 }, 2, 4, 1)
    .minus(textMask(FACES.small, 'DAVE', { width: 18, height: 10 }, 1, 3, 1)), '#0b0d12');
  fillMask(pic, boxMask(18, 10, 1, 8, 16, 1, 0), RED.mid);
  return pic;
}

/** @returns the DODGY DAVE board (312 x 42) */
export function board() {
  const { pic } = boardPlate(TONES.blue, rimStops(RED));
  carSide(pic, 9, 11, 50, TONES.red);
  bevelText(pic, textMask(FACES.big, "DODGY DAVE'S", SIZE, 68, 7, 2), WHITE, 1);
  bevelText(pic, textMask(FACES.big, 'DISCOUNT MOTORS', SIZE, 68, 23, 2), YELLOW, 1);
  burst(pic, 281, 21, 18, 9);
  fillMask(pic, textMask(FACES.big, '0', SIZE, 275, 10, 2), RED.deep);
  fillMask(pic, textMask(FACES.big, 'MILES', SIZE, 266, 26, 1), RED.deep);
  return pic;
}
