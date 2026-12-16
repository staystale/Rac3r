// tools/thumbart/scenekit.mjs - the parts the circuit pictures share (flat colour, 96 x 60 px, a
// dark rim on the things that stand): sky bands, clouds, hills, trees, a road ribbon, stars,
// kerbs, a tiny car. Every scene file draws with these and pixels.mjs only.
import { Pix } from './pixels.mjs';

export const RIM = '#17121d';
export const TAR = '#2b2e39', TAR_LIGHT = '#40434f';
export const GRASS = ['#86a666', '#78985a', '#68884c', '#587640'];
export const FIR = { lit: '#3f6a46', dark: '#27452f' };
export const KERB_RED = '#d8392b', KERB_WHITE = '#eceae0';

/**
 * A new 96 x 60 picture with the sky in horizontal bands.
 * @param colours the bands' colours, top first
 * @param edges the row each band ends at (the last one 60 or less)
 * @returns the picture
 */
export function newSky(colours, edges) {
  const pic = new Pix(96, 60);
  let top = 0;
  colours.forEach((colour, index) => {
    pic.rect(0, top, 96, edges[index] - top, colour);
    top = edges[index];
  });
  if (top < 60) pic.rect(0, top, 96, 60 - top, colours[colours.length - 1]);
  return pic;
}

/**
 * A flat cloud.
 * @param pic the picture
 * @param x left px
 * @param y top px
 * @param wide width px
 * @param light the colour
 * @param shade the underside colour (null: none)
 */
export function cloud(pic, x, y, wide, light = '#f3f9fc', shade = '#d2e6f2') {
  pic.rect(x + 1, y, wide - 2, 1, light);
  pic.rect(x, y + 1, wide, 2, light);
  pic.rect(x + 2, y - 1, Math.floor(wide / 2), 1, light);
  if (shade) pic.rect(x + 1, y + 3, wide - 2, 1, shade);
}

/**
 * Ground under a ridge line, filled to the picture's foot, with a lighter crest line.
 * @param pic the picture
 * @param ridge [[x, y], ...] left to right
 * @param colour the fill
 * @param crest the crest line's colour (null: none)
 * @param bottom the row the fill stops at
 */
export function ground(pic, ridge, colour, crest = null, bottom = 60) {
  pic.poly([...ridge, [ridge[ridge.length - 1][0], bottom], [ridge[0][0], bottom]], colour);
  if (crest) pic.path(ridge.map(([x, y]) => [x, y - 1]), crest, 1);
}

/**
 * The height of a ridge line at x.
 * @param ridge [[x, y], ...] left to right
 * @param x px
 * @returns y px
 */
export function ridgeAt(ridge, x) {
  for (let i = 1; i < ridge.length; i++) {
    if (x <= ridge[i][0]) {
      const [x0, y0] = ridge[i - 1], [x1, y1] = ridge[i];
      return y0 + (y1 - y0) * (x - x0) / (x1 - x0 || 1);
    }
  }
  return ridge[ridge.length - 1][1];
}

/**
 * A round tree with a rim, lit left, shaded right.
 * @param pic the picture
 * @param x trunk px
 * @param foot the foot row
 * @param radius the crown's radius px
 * @param look { lit, mid, dark }
 */
export function roundTree(pic, x, foot, radius, look) {
  pic.outlined((layer) => {
    layer.rect(x - 1, foot - radius, 2, radius + 1, '#6a4a30');
    layer.ellipse(x, foot - radius - radius + 1, radius, radius, look.mid);
  }, RIM);
  pic.ellipse(x - 1, foot - 2 * radius, radius * 0.6, radius * 0.6, look.lit);
  pic.rect(x + Math.round(radius * 0.5), foot - 2 * radius, 2, Math.round(radius * 0.8), look.dark);
}

/**
 * A road ribbon through points: rim, tarmac and a light edge.
 * @param pic the picture
 * @param points [[x, y], ...]
 * @param thick the road's width px
 * @param tar the tarmac colour
 */
export function ribbon(pic, points, thick = 3, tar = TAR) {
  pic.path(points.map(([x, y]) => [x, y + 1]), RIM, thick + 1);
  pic.path(points, tar, thick);
  pic.path(points.map(([x, y]) => [x, y - 1]), TAR_LIGHT, 1);
}

/**
 * Red and white kerb blocks along a straight run.
 * @param pic the picture
 * @param x0 start px
 * @param y0 start px
 * @param x1 end px
 * @param y1 end px
 * @param size block length px
 */
export function kerb(pic, x0, y0, x1, y1, size = 3) {
  const length = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
  for (let at = 0, i = 0; at < length; at += size, i++) {
    const nextAt = Math.min(length, at + size);
    pic.line(x0 + (x1 - x0) * at / length, y0 + (y1 - y0) * at / length,
      x0 + (x1 - x0) * nextAt / length, y0 + (y1 - y0) * nextAt / length,
      i % 2 ? KERB_WHITE : KERB_RED, 1);
  }
}

/**
 * Stars.
 * @param pic the picture
 * @param spots [[x, y], ...]
 * @param colour the colour
 */
export function stars(pic, spots, colour = '#f1efe0') {
  for (const [x, y] of spots) pic.set(x, y, colour);
}

/**
 * A tiny car, nose right: body, a dark wheel pair, a lit window.
 * @param pic the picture
 * @param x left px
 * @param y top px
 * @param colour the body colour
 */
export function tinyCar(pic, x, y, colour) {
  pic.outlined((layer) => {
    layer.rect(x, y, 5, 3, colour);
    layer.set(x + 2, y + 1, '#2a2d36');
    layer.set(x + 4, y, '#ffd24a');
  }, RIM);
}

/**
 * A band of ground along a line, thicker or thinner along the way (the thickness taken up and
 * down): a road seen in perspective.
 * @param pic the picture
 * @param points [[x, y, thickness px], ...] left to right
 * @param colour the fill
 */
export function band(pic, points, colour) {
  const upper = points.map(([x, y, thick]) => [x, y - thick / 2]);
  const lower = points.map(([x, y, thick]) => [x, y + thick / 2]).reverse();
  pic.poly([...upper, ...lower], colour);
}

/**
 * The same band, with a rim round it (one pixel dark outside).
 * @param pic the picture
 * @param points [[x, y, thickness px], ...] left to right
 * @param colour the fill
 */
export function rimmedBand(pic, points, colour) {
  pic.outlined((layer) => band(layer, points, colour), RIM);
}

/**
 * A dense, dark conifer in a few flat tiers, for forests (no rim: the mass is the shape).
 * @param pic the picture
 * @param x centre px
 * @param foot the foot row
 * @param height px
 * @param look { lit, dark }
 */
export function fir(pic, x, foot, height, look = FIR) {
  const half = Math.max(2, Math.round(height / 4));
  for (let tier = 0; tier < 3; tier++) {
    const top = foot - height + Math.round(tier * height * 0.26);
    const bottom = top + Math.round(height * 0.42);
    const reach = Math.round(half * (0.55 + tier * 0.25));
    pic.poly([[x - reach, bottom], [x + reach + 1, bottom], [x + 0.5, top]], look.lit);
    pic.poly([[x + 0.5, top], [x + reach + 1, bottom], [x + 0.5, bottom]], look.dark);
  }
  pic.rect(x, foot - 1, 1, 2, '#3a2a20');
}
