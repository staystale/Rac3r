// brands/nissun.mjs - NISSUN (the Nissan parody): the chrome ring and the name bar across it, with
// a big orange sun rising behind the bar - the sun IS the joke. Sun rays are drawn as spikes.
import { FACES } from '../font.mjs';
import { TONES, rampOf, rimStops, ovalMask, polyMask, boardPlate, bevelText, textMask, outline,
  fillMask, newPic, chromeRim, boxMask, plate, Mask, bevelFill } from '../style.mjs';

const ORANGE = rampOf(TONES.orange), WHITE = rampOf('#fbfcfe', 0.4), STEEL = rampOf(TONES.steel);
const SIZE = { width: 312, height: 42 };

/**
 * The chrome ring with a half sun rising inside it and rays round the sun.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px (outer)
 * @param rim px of chrome
 * @param horizon px: the sun sits on this row (the bar covers it)
 */
function sunRing(pic, cx, cy, radius, rim, horizon) {
  const ring = ovalMask(pic.width, pic.height, cx, cy, radius, radius);
  outline(pic, ring, '#0b0d12');
  chromeRim(pic, ring, rim);
  const inner = ring.eroded(rim + 1);
  fillMask(pic, inner, '#15181f');
  const sun = ovalMask(pic.width, pic.height, cx, horizon, radius * 0.45, radius * 0.45)
    .minus(new Mask(pic.width, pic.height, (x, y) => y > horizon || !inner.has(x, y)));
  bevelFill(pic, sun, ORANGE);
  for (let ray = 0; ray < 9; ray++) {
    const angle = Math.PI * (1 + (ray + 0.5) / 9), near = radius * 0.52, far = radius * 0.78;
    const tip = [cx + Math.cos(angle) * far, horizon + Math.sin(angle) * far];
    const left = [cx + Math.cos(angle - 0.12) * near, horizon + Math.sin(angle - 0.12) * near];
    const right = [cx + Math.cos(angle + 0.12) * near, horizon + Math.sin(angle + 0.12) * near];
    const spike = polyMask(pic.width, pic.height, [left, tip, right]).minus(
      new Mask(pic.width, pic.height, (x, y) => y > horizon || !inner.has(x, y)));
    fillMask(pic, spike, ORANGE.light);
  }
}

/** @returns the NISSUN sticker (18 x 10) */
export function sticker() {
  const pic = newPic(18, 10);
  sunRing(pic, 9, 4.2, 4.8, 1, 4);
  const bar = boxMask(18, 10, 1, 5, 16, 3, 0);
  outline(pic, bar, '#0b0d12');
  fillMask(pic, bar, '#1b1d26');
  fillMask(pic, boxMask(18, 10, 1, 5, 16, 1, 0), STEEL.hi);
  fillMask(pic, boxMask(18, 10, 3, 6, 12, 1, 0), WHITE.mid);
  return pic;
}

/** @returns the NISSUN board (312 x 42) */
export function board() {
  const { pic } = boardPlate('#1d2028', rimStops(STEEL));
  sunRing(pic, 62, 21, 17, 3, 20);
  const bar = boxMask(312, 42, 12, 18, 100, 17, 2);
  outline(pic, bar, '#0b0d12');
  plate(pic, bar, 1, rampOf('#1b1d26'));
  bevelText(pic, textMask(FACES.big, 'NISSUN', SIZE, 24, 21, 2), WHITE, 1);
  bevelText(pic, textMask(FACES.big, 'RISE AND', SIZE, 146, 8, 2), rampOf(TONES.orange), 1);
  bevelText(pic, textMask(FACES.big, 'DRIVE.', SIZE, 146, 23, 2), WHITE, 1);
  return pic;
}
