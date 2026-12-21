// brands/totalled.mjs - TOTALLED (the Total parody): a four-colour roundel, dented, with a crack
// through it - it has been written off.
import { TONES, rampOf, rimStops, polyMask, ovalMask, plate, fillMask, newPic, boxMask, outline, Mask, bevelFill } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const RED = rampOf(TONES.red), ORANGE = rampOf(TONES.orange), BLUE = rampOf(TONES.blue);
const WHITE = rampOf('#fbfcfe', 0.4), YELLOW = rampOf(TONES.yellow);

/**
 * A roundel in four colours with a bite out of the top right and a zigzag crack.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px
 */
function writtenOff(pic, cx, cy, radius) {
  const w = pic.width, h = pic.height;
  const bite = polyMask(w, h, [[cx + radius * 0.3, cy - radius * 1.1], [cx + radius * 0.6, cy - radius * 0.4],
    [cx + radius * 0.95, cy - radius * 0.55], [cx + radius * 1.1, cy - radius * 0.9]]);
  const disc = ovalMask(w, h, cx, cy, radius, radius).minus(bite);
  outline(pic, disc, '#0b0d12');
  const colours = [[RED, 0, 0], [ORANGE, 1, 0], [BLUE, 0, 1], [YELLOW, 1, 1]];
  for (const [ramp, qx, qy] of colours) {
    bevelFill(pic, disc.minus(new Mask(w, h, (x, y) => (x >= cx ? 1 : 0) !== qx || (y >= cy ? 1 : 0) !== qy)), ramp);
  }
  const thick = Math.max(1, Math.round(radius / 8));
  pic.path([[cx - radius * 0.2, cy - radius], [cx + radius * 0.05, cy - radius * 0.45], [cx - radius * 0.2, cy - radius * 0.05],
    [cx + radius * 0.15, cy + radius * 0.4], [cx - radius * 0.05, cy + radius]], '#0b0d12', thick);
}

/** @returns the TOTALLED sticker (18 x 10): a four-colour roundel with a crack through it */
export function sticker() {
  const pic = newPic(18, 10);
  plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, rampOf('#1d2028'));
  const disc = ovalMask(18, 10, 9, 5, 4.4, 4.4);
  outline(pic, disc, '#0b0d12');
  for (const [colour, qx, qy] of [[RED.mid, 0, 0], [ORANGE.mid, 1, 0], [BLUE.mid, 0, 1], [YELLOW.mid, 1, 1]]) {
    fillMask(pic, disc.minus(new Mask(18, 10, (x, y) => (x >= 9 ? 1 : 0) !== qx || (y >= 5 ? 1 : 0) !== qy)), colour);
  }
  for (const [x, y] of [[9, 1], [8, 2], [9, 3], [8, 4], [9, 5], [10, 6], [9, 7], [10, 8]]) pic.set(x, y, '#0b0d12');
  return pic;
}

/** @returns the TOTALLED board (312 x 42) */
export function board() {
  return layoutBoard({ base: '#1d2028', rim: rimStops(RED), icon: (pic, a) =>
    writtenOff(pic, a.left + a.width / 2, a.top + a.height / 2, 16),
  name: 'TOTALLED', nameRamp: WHITE, slogan: 'WRITE-OFF PRICES. WRITE-OFF CARS.', sloganRamp: ORANGE });
}
