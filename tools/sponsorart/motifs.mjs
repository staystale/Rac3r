// tools/sponsorart/motifs.mjs - small drawings several brands share (a car from the side, a sun
// with rays), drawn the house way (style.mjs) at any size.
import { TONES, rampOf, ovalMask, polyMask, lineMask, boxMask, plate, outline, fillMask, Mask, boardPlate,
  bevelText, textMask } from './style.mjs';
import { FACES, textWidth } from './font.mjs';

/**
 * A car from the side: a body, a cabin with glass, two wheels, a bevelled paint ramp.
 * @param pic the Pix
 * @param left px
 * @param top px (the roof)
 * @param width px (the car is about 0.42 of it tall)
 * @param base the paint colour (TONES)
 */
export function carSide(pic, left, top, width, base) {
  const w = pic.width, h = pic.height, tall = Math.max(5, Math.round(width * 0.42));
  const x = (share) => left + width * share, y = (share) => top + tall * share;
  const body = polyMask(w, h, [[x(0), y(0.55)], [x(0.04), y(0.4)], [x(0.28), y(0.38)],
    [x(0.38), y(0)], [x(0.7), y(0)], [x(0.84), y(0.38)], [x(0.98), y(0.45)], [x(1), y(0.7)],
    [x(0.98), y(0.82)], [x(0), y(0.82)]]);
  plate(pic, body, 0, rampOf(base));
  const glass = polyMask(w, h, [[x(0.31), y(0.38)], [x(0.4), y(0.1)], [x(0.68), y(0.1)],
    [x(0.78), y(0.38)]]);
  fillMask(pic, glass.minus(new Mask(w, h, (px) => px > x(0.54) && px < x(0.56))), '#b9dcf2');
  const radius = Math.max(1.5, width * 0.12);
  for (const share of [0.22, 0.78]) {
    const wheel = ovalMask(w, h, x(share), y(0.82), radius, radius);
    outline(pic, wheel, '#0b0d12');
    fillMask(pic, wheel, '#2a2d34');
    fillMask(pic, ovalMask(w, h, x(share), y(0.82), radius * 0.45, radius * 0.45), '#aab0ba');
  }
}

/**
 * A sun: a bevelled disc and spiked rays round it.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px of the disc
 * @param rays how many rays
 * @param reach px the rays reach beyond the disc
 * @param keep a Mask of the pixels the sun may paint on (null = anywhere)
 */
export function sun(pic, cx, cy, radius, rays, reach, keep = null) {
  const w = pic.width, h = pic.height, ramp = rampOf(TONES.orange);
  const allowed = (px, py) => !keep || keep.has(px, py);
  for (let ray = 0; ray < rays; ray++) {
    const angle = (Math.PI * 2 * ray) / rays, half = Math.PI / rays * 0.45;
    const near = radius + 0.5, far = radius + reach;
    const spike = polyMask(w, h, [[cx + Math.cos(angle - half) * near, cy + Math.sin(angle - half) * near],
      [cx + Math.cos(angle) * far, cy + Math.sin(angle) * far],
      [cx + Math.cos(angle + half) * near, cy + Math.sin(angle + half) * near]]);
    fillMask(pic, spike.minus(new Mask(w, h, (px, py) => !allowed(px, py))), ramp.light);
  }
  const disc = ovalMask(w, h, cx, cy, radius, radius);
  plate(pic, disc.minus(new Mask(w, h, (px, py) => !allowed(px, py))), 0, ramp);
}

/** @returns a box mask helper re-exported for the brand files */
export { boxMask };

// the standard board layout: an icon on the left, the name big, a slogan under it
const BOARD_SIZE = { width: 312, height: 42 };
const ICON_AT = { left: 8, top: 4, width: 56, height: 34 };

/**
 * A board in the standard layout (house style): plate, icon, name, slogan.
 * @param spec { base, rim, icon(pic, area), name, nameRamp, slogan, sloganRamp, sloganScale }
 * @returns the Pix
 */
export function layoutBoard(spec) {
  const { pic } = boardPlate(spec.base, spec.rim);
  spec.icon(pic, ICON_AT);
  const left = ICON_AT.left + ICON_AT.width + 8, room = 312 - left - 10;
  const scale = textWidth(FACES.big, spec.name, 3) <= room ? 3 : 2;
  // (a two-high slogan does not fit under a three-high name)
  const sloganScale = scale === 3 ? 1 : spec.sloganScale || 1;
  const nameTop = scale === 3 ? 6 : 8;
  bevelText(pic, textMask(FACES.big, spec.name, BOARD_SIZE, left, nameTop, scale), spec.nameRamp, scale - 1);
  const sloganTop = nameTop + 7 * scale + 3;
  bevelText(pic, textMask(FACES.big, spec.slogan, BOARD_SIZE, left, sloganTop, sloganScale),
    spec.sloganRamp, 1);
  return pic;
}

// ---- the car makers: one emblem function each, drawn at any radius, used for sticker and board ----

/** A bevelled ellipse with the house outline. */
export function blob(pic, cx, cy, rx, ry, base) {
  plate(pic, ovalMask(pic.width, pic.height, cx, cy, rx, ry), 0, rampOf(base));
}

/** A bevelled box (corners cut by cut px) with the house outline. */
export function slab(pic, x, y, width, height, base, cut = 0) {
  plate(pic, boxMask(pic.width, pic.height, Math.round(x), Math.round(y), Math.max(1, Math.round(width)),
    Math.max(1, Math.round(height)), cut), 0, rampOf(base));
}

/** A bevelled polygon with the house outline. */
export function facet(pic, points, base) {
  plate(pic, polyMask(pic.width, pic.height, points), 0, rampOf(base));
}

/** A line of the given colour and thickness (at least 1 px). */
export function stroke(pic, x0, y0, x1, y1, colour, thick = 1) {
  pic.line(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), colour, Math.max(1, Math.round(thick)));
}

/** A line with a dark edge (a pale line must not melt into the sticker's white cut border). */
export function inked(pic, x0, y0, x1, y1, colour, thick = 1) {
  stroke(pic, x0, y0, x1, y1, '#0b0d12', thick + 2);
  stroke(pic, x0, y0, x1, y1, colour, thick);
}

/** One pixel-ish dot (a square of the given size). */
export function dot(pic, x, y, size, colour) {
  const side = Math.max(1, Math.round(size));
  pic.rect(Math.round(x - side / 2), Math.round(y - side / 2), side, side, colour);
}

/**
 * A figure drawn as one silhouette: every part filled flat, one dark outline round the whole. A
 * part is { colour, oval: [x, y, rx, ry] }, { colour, poly: [[x, y], ...] } or
 * { colour, line: [x0, y0, x1, y1, thick] }, its numbers in sticker pixels (the sticker is
 * 20 x 14, its middle at 10, 7), so the same drawing grows with the radius.
 * @param pic the Pix
 * @param cx px (where the sticker's middle goes)
 * @param cy px
 * @param r px (7 = the sticker's size)
 * @param parts the parts, back to front
 */
export function figure(pic, cx, cy, r, parts) {
  const w = pic.width, h = pic.height, grow = r / 7;
  const x = (cell) => cx + (cell - 10) * grow, y = (cell) => cy + (cell - 7) * grow;
  const maskOf = (part) => {
    if (part.oval) {
      const [ox, oy, rx, ry] = part.oval;
      return ovalMask(w, h, x(ox), y(oy), rx * grow, ry * grow);
    }
    if (part.poly) return polyMask(w, h, part.poly.map(([px, py]) => [x(px), y(py)]));
    const [x0, y0, x1, y1, thick] = part.line;
    return lineMask(w, h, [[x(x0), y(y0), x(x1), y(y1), Math.max(1, thick * grow)]]);
  };
  const masks = parts.map(maskOf);
  outline(pic, masks.reduce((all, mask) => all.plus(mask)), '#0b0d12');
  masks.forEach((mask, index) => fillMask(pic, mask, parts[index].colour));
}

/**
 * A car maker's whole design from one emblem: a die-cut 20 x 14 sticker with the emblem at radius
 * 7 (an object up to 1.4 radii wide fills it), and a board with the emblem at radius 16 beside the name and a slogan.
 * @param spec { emblem(pic, cx, cy, radius), base, rim, name, nameRamp, slogan, sloganRamp }
 * @returns { SHAPED, STICKER_SIZE, sticker, board }
 */
export function makerDesign(spec) {
  return {
    SHAPED: true,
    STICKER_SIZE: { width: 20, height: 14 },
    sticker(pic) {
      spec.emblem(pic, 10, 7, 7);
      return pic;
    },
    board() {
      return layoutBoard({ base: spec.base, rim: spec.rim, icon: (pic, a) =>
        spec.emblem(pic, a.left + a.width / 2, a.top + a.height / 2, 16),
      name: spec.name, nameRamp: spec.nameRamp, slogan: spec.slogan, sloganRamp: spec.sloganRamp });
    },
  };
}
