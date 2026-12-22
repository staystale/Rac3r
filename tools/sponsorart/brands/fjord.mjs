// brands/fjord.mjs - FJORD (the Ford parody): the blue chrome oval, but with a little fjord scene
// behind the name: snowy mountains over dark water. The name is a white, slanted, bevelled script.
import { FACES } from '../font.mjs';
import { TONES, rampOf, ovalMask, polyMask, boardPlate, bevelText, textMask, outline, fillMask,
  newPic, plate, chromeRim, ditherRamp, Mask, rimStops, fieldPlate, fieldRim } from '../style.mjs';

const BLUE = rampOf(TONES.blue), NAVY = rampOf(TONES.navy), WHITE = rampOf('#fbfcfe', 0.4);
const SKY = rampOf(TONES.sky), SIZE = { width: 312, height: 42 };

/**
 * The oval badge: a chrome rim round a scene of sky, two snowy mountains and dark water.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param rx px (outer)
 * @param ry px (outer)
 * @param rim px of chrome
 * @param hasLine false: no dark line inside the rim
 */
function fjordOval(pic, cx, cy, rx, ry, rim, hasLine = true) {
  const whole = ovalMask(pic.width, pic.height, cx, cy, rx, ry);
  const inner = whole.eroded(hasLine ? rim + 1 : rim);
  outline(pic, whole, '#0b0d12');
  chromeRim(pic, whole, rim, undefined, hasLine);
  const { top, bottom } = inner.box(), span = bottom - top;
  const waterLine = top + span * 0.62;
  const peak = (x, y, half, height) => polyMask(pic.width, pic.height,
    [[x - half, waterLine], [x, waterLine - height], [x + half, waterLine]]);
  const stops = [[0, BLUE.mid], [0.6, BLUE.light], [1, SKY.light]];
  for (let y = top; y <= bottom; y++) {
    for (let x = 0; x < pic.width; x++) {
      if (!inner.has(x, y)) continue;
      const along = (y - top) / Math.max(1, waterLine - top);
      pic.set(x, y, y < waterLine ? ditherRamp(stops, along, x, y)
        : ditherRamp([[0, NAVY.mid], [1, NAVY.deep]], (y - waterLine) / Math.max(1, bottom - waterLine), x, y));
    }
  }
  const scale = ry / 18;
  for (const [dx, half, height] of [[-0.38, 0.55, 0.7], [0.3, 0.7, 0.95]]) {
    const mountain = peak(cx + dx * rx, 0, half * ry, height * ry * 0.85).minus(new Mask(pic.width, pic.height,
      (x, y) => !inner.has(x, y)));
    fillMask(pic, mountain, '#1d3a78');
    fillMask(pic, mountain.minus(mountain.shifted(Math.round(scale * 2), 1)), '#3e68b4');
    const capLine = waterLine - height * ry * 0.85 + Math.max(2, height * ry * 0.3);
    fillMask(pic, mountain.minus(new Mask(pic.width, pic.height, (x, y) => y > capLine)), '#f2f7fc');
  }
  for (let x = cx - rx * 0.6; x < cx + rx * 0.6; x += 6) {
    if (inner.has(Math.round(x), Math.round(waterLine + 4))) {
      pic.rect(Math.round(x), Math.round(waterLine + 3 + ((x / 6) % 2)), 3, 1, '#4f78b8');
    }
  }
}

/** @returns the FJORD sticker (18 x 10) */
export const SHAPED = true;

export function sticker(pic = newPic(18, 10)) {
  fjordOval(pic, 8.5, 4.5, 8.6, 4.6, 1, false);
  return pic;
}

/** @returns the FJORD board (312 x 42) */
export function board() {
  const { pic } = boardPlate(TONES.navy, rimStops(NAVY));
  fjordOval(pic, 66, 21, 58, 16, 3);
  bevelText(pic, textMask(FACES.big, 'FJORD', SIZE, 34, 19, 2, 0.22), WHITE, 1);
  bevelText(pic, textMask(FACES.big, 'DEEP ROOTS.', SIZE, 148, 8, 2), WHITE, 1);
  bevelText(pic, textMask(FACES.big, 'COLD WATER.', SIZE, 148, 23, 2), SKY, 1);
  return pic;
}
