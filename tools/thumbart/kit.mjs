// tools/thumbart/kit.mjs - the shared parts of the hand-made level pictures (sky bands, sun,
// clouds, hills, trees, road ribbons, a rally car, a crowd): flat colour, a 1 px dark rim on the
// things that stand up, 96 x 60 px. The castle, Turini and Dakar pictures keep their own code.
import { Pix } from './pixels.mjs';

export const WIDTH = 96;
export const HEIGHT = 60;
export const RIM = '#17121d';

/**
 * A new picture.
 * @returns a 96 x 60 Pix
 */
export function newPicture() {
  return new Pix(WIDTH, HEIGHT);
}

/**
 * The sky: flat bands from the top down.
 * @param pic the picture
 * @param colours one colour per band, top first
 * @param bottoms the y px each band ends at
 */
export function skyBands(pic, colours, bottoms) {
  let top = 0;
  colours.forEach((colour, index) => {
    const last = index === colours.length - 1;
    pic.rect(0, top, WIDTH, (last ? HEIGHT : bottoms[index]) - top, colour);
    top = bottoms[index];
  });
}

/**
 * A stepped sun or moon: a halo ring and a flat disc.
 * @param pic the picture
 * @param x centre px
 * @param y centre px
 * @param radius disc radius px
 * @param disc disc colour
 * @param halo halo colour (null: none)
 */
export function sun(pic, x, y, radius, disc, halo) {
  if (halo) pic.ellipse(x, y, radius + 4, radius + 4, halo);
  pic.ellipse(x, y, radius, radius, disc);
}

/**
 * A flat cloud.
 * @param pic the picture
 * @param x left px
 * @param y top px
 * @param wide width px
 * @param light top colour
 * @param shade underside colour
 */
export function cloud(pic, x, y, wide, light = '#f3f9fc', shade = '#d2e6f2') {
  pic.rect(x + 1, y, wide - 2, 1, light);
  pic.rect(x, y + 1, wide, 2, light);
  pic.rect(x + 2, y - 1, Math.floor(wide / 2), 1, light);
  pic.rect(x + 1, y + 3, wide - 2, 1, shade);
}

/**
 * The y of a polyline at x.
 * @param line [[x, y], ...] left to right
 * @param x px
 * @returns y px
 */
export function lineAt(line, x) {
  for (let i = 1; i < line.length; i++) {
    if (x <= line[i][0]) {
      const [x0, y0] = line[i - 1], [x1, y1] = line[i];
      return y0 + (y1 - y0) * (x - x0) / Math.max(1, x1 - x0);
    }
  }
  return line[line.length - 1][1];
}

/**
 * A hill: the ground under a ridge line, a lit crest line on top.
 * @param pic the picture
 * @param ridge [[x, y], ...] left to right, first x 0 and last x 96
 * @param colour the fill
 * @param crest the crest line colour (null: none)
 * @param bottom y px the fill reaches
 */
export function hill(pic, ridge, colour, crest = null, bottom = HEIGHT) {
  pic.poly([...ridge, [ridge[ridge.length - 1][0], bottom], [ridge[0][0], bottom]], colour);
  if (crest) pic.path(ridge.map(([x, y]) => [x, y]), crest, 1);
}

/**
 * A mountain: lit left face, shaded right face, an optional cap.
 * @param pic the picture
 * @param x peak px
 * @param y peak px
 * @param span half width px at the foot
 * @param foot y px of the foot
 * @param look { lit, shade, cap (or null) }
 */
export function mountain(pic, x, y, span, foot, look) {
  pic.poly([[x - span, foot], [x, y], [x + span, foot]], look.shade);
  pic.poly([[x, y], [x - 1, foot], [x - span, foot]], look.lit);
  if (!look.cap) return;
  const drop = Math.round(span * 0.35);
  pic.poly([[x - drop, y + drop], [x, y], [x + drop, y + drop], [x + drop / 2, y + drop - 2],
    [x, y + drop + 1], [x - drop / 2, y + drop - 2]], look.cap);
}

/**
 * A conifer with a rim: stacked skirts, a lit left edge.
 * @param pic the picture
 * @param x trunk px
 * @param y foot px
 * @param size 1 small, 2 large
 * @param look { body, dark, lit, tip (snow: or null) }
 */
export function pine(pic, x, y, size, look) {
  const tiers = size === 2 ? 3 : 2, tierHigh = size === 2 ? 4 : 3;
  const halfBase = size === 2 ? 4 : 3;
  pic.outlined((layer) => {
    layer.rect(x, y - 1, 1, 2, '#2b1b1e');
    for (let tier = 0; tier < tiers; tier++) {
      const top = y - (tiers - tier) * tierHigh + (tier === 0 ? 0 : 1);
      const half = Math.round(halfBase * (tier + 1.2) / (tiers + 0.2));
      layer.poly([[x - half, top + tierHigh + 1], [x + 0.5, top - 1],
        [x + half + 1, top + tierHigh + 1]], look.body);
      layer.rect(x - half + 1, top + tierHigh, 2 * half - 1, 1, look.dark);
    }
  }, RIM);
  for (let tier = 0; tier < tiers; tier++) {
    const top = y - (tiers - tier) * tierHigh + (tier === 0 ? 0 : 1);
    pic.set(x - 1, top + 1, look.lit);
    if (look.tip) pic.set(x, top, look.tip);
  }
}

/**
 * A round tree with a rim, lit left, shaded right.
 * @param pic the picture
 * @param x trunk px
 * @param y foot px
 * @param radius crown radius px
 * @param look { crown, lit, shade, trunk }
 */
export function roundTree(pic, x, y, radius, look) {
  const high = Math.round(radius * 0.8);
  pic.outlined((layer) => {
    layer.rect(x, y - high, 1, high + 1, look.trunk);
    layer.ellipse(x, y - high - radius + 1, radius, radius, look.crown);
  }, RIM);
  pic.ellipse(x - 1, y - high - radius + 1, radius - 2, radius - 2, look.lit);
  pic.rect(x + radius - 2, y - high - radius + 2, 2, radius, look.shade);
}

/**
 * A flat-topped acacia: a thin bent trunk and a wide flat crown.
 * @param pic the picture
 * @param x trunk px
 * @param y foot px
 * @param wide crown width px
 * @param look { crown, lit, trunk }
 */
export function acacia(pic, x, y, wide, look) {
  pic.outlined((layer) => {
    layer.line(x, y, x + 1, y - 5, look.trunk, 1);
    layer.rect(x + 1 - Math.floor(wide / 2), y - 8, wide, 2, look.crown);
    layer.rect(x + 3 - Math.floor(wide / 2), y - 9, wide - 4, 1, look.crown);
  }, RIM);
  pic.rect(x + 2 - Math.floor(wide / 2), y - 8, Math.floor(wide / 2), 1, look.lit);
}

/**
 * A boulder with a rim: lit top-left, shaded right.
 * @param pic the picture
 * @param x centre px
 * @param y foot px
 * @param wide width px
 * @param look { mid, lit, shade }
 */
export function rock(pic, x, y, wide, look) {
  const high = Math.max(2, Math.round(wide * 0.6));
  pic.outlined((layer) => {
    layer.ellipse(x, y - high / 2, wide / 2, high / 2, look.mid);
  }, RIM);
  pic.rect(x - Math.floor(wide / 2) + 1, y - high + 1, Math.ceil(wide / 2), 1, look.lit);
  pic.rect(x + Math.floor(wide / 4), y - high + 2, Math.ceil(wide / 4), high - 2, look.shade);
}

/**
 * A road ribbon through points, wider near the bottom (perspective), with an edge and an
 * optional light centre dash.
 * @param pic the picture
 * @param points [[x, y], ...] far to near or any order
 * @param look { road, edge (the side line, or null), rim (or null) }
 * @param thickAt takes y px, gives the brush px
 */
export function ribbon(pic, points, look, thickAt) {
  const thickOf = (ay, by) => thickAt((ay + by) / 2);
  if (look.rim) {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1], [bx, by] = points[i];
      pic.line(ax, ay, bx, by, look.rim, thickOf(ay, by) + 2);
    }
  }
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    pic.line(ax, ay, bx, by, look.road, thickOf(ay, by));
  }
  if (!look.edge) return;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    const lift = Math.floor(thickOf(ay, by) / 2);
    pic.line(ax, ay - lift, bx, by - lift, look.edge, 1);
  }
}

/**
 * A straight road in perspective: a trapezoid from a vanishing point down to the bottom edge.
 * @param pic the picture
 * @param vanishX px
 * @param horizonY px
 * @param nearLeft x px at the bottom
 * @param nearRight x px at the bottom
 * @param colour the road
 * @param rim the side lines colour (null: none)
 */
export function straightRoad(pic, vanishX, horizonY, nearLeft, nearRight, colour, rim = null) {
  if (rim) {
    pic.poly([[vanishX - 1, horizonY], [vanishX + 1, horizonY], [nearRight + 2, HEIGHT],
      [nearLeft - 2, HEIGHT]], rim);
  }
  pic.poly([[vanishX - 1, horizonY], [vanishX + 1, horizonY], [nearRight, HEIGHT],
    [nearLeft, HEIGHT]], colour);
}

/**
 * A small rally car seen from behind-left: body, windscreen, lights.
 * @param pic the picture
 * @param x left px
 * @param y top px
 * @param body body colour
 * @param roof roof colour
 */
export function car(pic, x, y, body, roof) {
  pic.outlined((layer) => {
    layer.rect(x, y + 1, 9, 4, body);
    layer.rect(x + 2, y, 5, 2, roof);
    layer.rect(x + 3, y, 3, 1, '#1b2748');
    layer.rect(x, y + 4, 9, 1, '#1b2038');
    layer.set(x + 1, y + 5, '#101420');
    layer.set(x + 7, y + 5, '#101420');
  }, RIM);
}

/**
 * A crowd: a row of small coloured heads and bodies.
 * @param pic the picture
 * @param x left px
 * @param y foot px
 * @param count people
 * @param spacing px between people
 */
export function crowd(pic, x, y, count, spacing = 2) {
  const shirts = ['#d8392b', '#f2c230', '#3c78d8', '#ececec', '#e6762a'];
  for (let i = 0; i < count; i++) {
    const px = x + i * spacing, shirt = shirts[(i * 3 + 1) % shirts.length];
    pic.set(px, y, shirt);
    pic.set(px, y - 1, shirt);
    pic.set(px, y - 2, '#e8c49a');
  }
}

/**
 * Tufts of ground colour (a few 3 px marks) so a flat field is not blank.
 * @param pic the picture
 * @param spots [[x, y], ...]
 * @param colour the tuft colour
 */
export function tufts(pic, spots, colour) {
  for (const [x, y] of spots) {
    pic.set(x, y, colour);
    pic.set(x + 1, y - 1, colour);
    pic.set(x + 2, y, colour);
  }
}

/**
 * A hay bale: a straw block with a dark band.
 * @param pic the picture
 * @param x left px
 * @param y top px
 */
export function bale(pic, x, y) {
  pic.outlined((layer) => layer.rect(x, y, 5, 3, '#d8b44a'), RIM);
  pic.rect(x, y, 5, 1, '#ecd070');
  pic.rect(x + 2, y, 1, 3, '#a8842c');
}

/**
 * A traffic cone with a rim: orange body, a white band.
 * @param pic the picture
 * @param x centre px
 * @param foot y px
 */
export function cone(pic, x, foot) {
  pic.outlined((layer) => {
    layer.poly([[x - 2, foot + 1], [x, foot - 5], [x + 2, foot + 1]], '#f26a1a');
    layer.rect(x - 3, foot, 7, 1, '#f26a1a');
  }, RIM);
  pic.rect(x - 1, foot - 2, 3, 1, '#f4f4f0');
}
