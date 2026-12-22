// tools/sponsorart/style.mjs - THE HOUSE STYLE of the sponsor artwork, as reusable pieces: every
// brand and badge is drawn from the same few calls so dozens of them come out as one family. The
// look (owner's badge references): chunky pixels, a dark 1 px outline, chrome or metal rims with a
// light-to-dark ramp, bevelled edges (light top-left, dark bottom-right), dithered gradients on the
// fills, small highlights, letters with a bevel and a drop shadow. No smoothing: every pixel is
// one flat colour, a ramp step or a 50 % checker of two steps.
import { Pix, rgbOf } from '../thumbart/pixels.mjs';

/** Colour text from RGB. */
function hexOf(red, green, blue) {
  return '#' + [red, green, blue].map((part) => Math.max(0, Math.min(255, Math.round(part)))
    .toString(16).padStart(2, '0')).join('');
}

/**
 * Mixes two colours.
 * @param from '#rrggbb'
 * @param to '#rrggbb'
 * @param share 0 = from, 1 = to
 * @returns '#rrggbb'
 */
export function mix(from, to, share) {
  const [r1, g1, b1] = rgbOf(from), [r2, g2, b2] = rgbOf(to);
  return hexOf(r1 + (r2 - r1) * share, g1 + (g2 - g1) * share, b1 + (b2 - b1) * share);
}

/**
 * A palette ramp of one brand colour: five steps light to dark and a line colour for outlines.
 * @param base the colour at the middle step
 * @param depth how dark the dark steps go (1 = normal, less for white letters)
 * @returns { hi, light, mid, dark, deep, line }
 */
export function rampOf(base, depth = 1) {
  return { hi: mix(base, '#ffffff', 0.62), light: mix(base, '#ffffff', 0.3), mid: base,
    dark: mix(base, '#000000', 0.3 * depth), deep: mix(base, '#000000', 0.52 * depth),
    line: mix(base, '#000000', 0.82) };
}

/**
 * Rim stops in a brand's own metal (the chrome profile in that colour).
 * @param ramp a rampOf() ramp
 * @returns stops for chromeRim
 */
export function rimStops(ramp) {
  return [[0, ramp.hi], [0.2, ramp.light], [0.46, ramp.mid], [0.62, ramp.deep],
    [0.82, ramp.light], [1, ramp.hi]];
}

// every brand colour of the artwork in one table (ramps are made from these)
export const TONES = {
  green: '#14883f', red: '#d8262d', amber: '#f4b52a', neon: '#8fe02a', black: '#14171c',
  grey: '#aab0ba', yellow: '#f7c81e', blue: '#2a56c8', navy: '#17306e', orange: '#f77a14',
  gold: '#e8b21c', skin: '#f0b890', brown: '#6b4220', sky: '#7fb8e8', white: '#f4f6f8',
  steel: '#8a93a3',
};

// the chrome of a rim, top to bottom: bright sky, a dark horizon, a bright ground bounce
const CHROME = [[0, '#ffffff'], [0.2, '#d4dbe6'], [0.46, '#8e97a8'], [0.62, '#566072'],
  [0.82, '#b3bccb'], [1, '#eef2f8']];

/** A set of pixels the size of a picture. */
export class Mask {
  /**
   * @param width px
   * @param height px
   * @param inside (x, y) -> true when the pixel is in the shape (optional)
   */
  constructor(width, height, inside) {
    this.width = width;
    this.height = height;
    this.bits = new Uint8Array(width * height);
    if (inside) {
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) this.bits[y * width + x] = inside(x, y) ? 1 : 0;
      }
    }
  }

  /** @returns true when the pixel is in the shape */
  has(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height && this.bits[y * this.width + x] === 1;
  }

  /** Adds a pixel. */
  add(x, y) {
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.bits[y * this.width + x] = 1;
  }

  /** @returns the box { left, top, right, bottom } the shape fills */
  box() {
    let left = this.width, top = this.height, right = -1, bottom = -1;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (!this.has(x, y)) continue;
        left = Math.min(left, x); right = Math.max(right, x);
        top = Math.min(top, y); bottom = Math.max(bottom, y);
      }
    }
    return { left, top, right, bottom };
  }

  /**
   * The shape shrunk by whole pixels (4-neighbour).
   * @param steps px
   * @returns a new Mask
   */
  eroded(steps) {
    let current = this;
    for (let step = 0; step < steps; step++) {
      const source = current;
      current = new Mask(this.width, this.height, (x, y) => source.has(x, y) && source.has(x - 1, y)
        && source.has(x + 1, y) && source.has(x, y - 1) && source.has(x, y + 1));
    }
    return current;
  }

  /** @returns the pixels in this shape and not in the other */
  minus(other) {
    return new Mask(this.width, this.height, (x, y) => this.has(x, y) && !other.has(x, y));
  }

  /** @returns the pixels in either shape */
  plus(other) {
    return new Mask(this.width, this.height, (x, y) => this.has(x, y) || other.has(x, y));
  }

  /** @returns the shape moved by whole pixels */
  shifted(dx, dy) {
    return new Mask(this.width, this.height, (x, y) => this.has(x - dx, y - dy));
  }
}

/** @returns an ellipse mask */
export function ovalMask(width, height, cx, cy, rx, ry) {
  return new Mask(width, height, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
}

/** @returns a polygon mask (even-odd, sampled at pixel centres) */
export function polyMask(width, height, points) {
  return new Mask(width, height, (x, y) => {
    let inside = false;
    for (let i = 0; i < points.length; i++) {
      const [ax, ay] = points[i], [bx, by] = points[(i + 1) % points.length];
      if ((ay <= y + 0.5) !== (by <= y + 0.5)
        && x + 0.5 < ax + (y + 0.5 - ay) / (by - ay) * (bx - ax)) inside = !inside;
    }
    return inside;
  });
}

/** @returns a rectangle mask with its corners cut by `cut` px */
export function boxMask(width, height, left, top, boxWidth, boxHeight, cut = 0) {
  return new Mask(width, height, (x, y) => {
    if (x < left || y < top || x >= left + boxWidth || y >= top + boxHeight) return false;
    const inX = Math.min(x - left, left + boxWidth - 1 - x), inY = Math.min(y - top, top + boxHeight - 1 - y);
    return inX + inY >= cut;
  });
}

/** @returns a heraldic shield mask: a flat top, straight sides, a point at the bottom */
export function shieldMask(width, height, left, top, shieldWidth, shieldHeight) {
  const right = left + shieldWidth, sideEnd = top + shieldHeight * 0.55, middle = left + shieldWidth / 2;
  return polyMask(width, height, [[left, top + 1], [middle, top], [right, top + 1],
    [right, sideEnd], [middle, top + shieldHeight], [left, sideEnd]]);
}

/**
 * A colour from a vertical ramp of stops, dithered: between two steps the pixels go step A, a
 * checker of A and B, then step B.
 * @param stops [[0..1, colour], ...]
 * @param along 0..1 position
 * @param x px (the checker)
 * @param y px (the checker)
 * @returns '#rrggbb'
 */
export function ditherRamp(stops, along, x, y) {
  const clamped = Math.max(0, Math.min(1, along));
  for (let i = 0; i < stops.length - 1; i++) {
    const [from, colourA] = stops[i], [to, colourB] = stops[i + 1];
    if (clamped > to && i < stops.length - 2) continue;
    const share = (clamped - from) / Math.max(1e-6, to - from);
    if (share < 0.33) return colourA;
    if (share > 0.67) return colourB;
    return (x + y) % 2 === 0 ? colourA : colourB;
  }
  return stops[stops.length - 1][1];
}

/**
 * Lays a mask on the picture in one colour.
 * @param pic the Pix
 * @param mask the shape
 * @param colour '#rrggbb'
 */
export function fillMask(pic, mask, colour) {
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) if (mask.has(x, y)) pic.set(x, y, colour);
  }
}

/**
 * A dark 1 px outline round a shape (drawn on the pixels just outside it).
 * @param pic the Pix
 * @param mask the shape
 * @param colour '#rrggbb'
 */
export function outline(pic, mask, colour) {
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      if (mask.has(x, y)) continue;
      if (mask.has(x - 1, y) || mask.has(x + 1, y) || mask.has(x, y - 1) || mask.has(x, y + 1)) {
        pic.set(x, y, colour);
      }
    }
  }
}

/**
 * A bevelled fill: the middle step, a dithered band to the light step at the top and to the dark
 * step at the bottom, a light edge top-left and a dark edge bottom-right.
 * @param pic the Pix
 * @param mask the shape
 * @param ramp a rampOf() ramp
 */
export function bevelFill(pic, mask, ramp) {
  const { top, bottom } = mask.box(), span = Math.max(1, bottom - top);
  // (a fill under 14 px tall is too small for a dither: it would be noise)
  const stops = span < 14 ? [[0, ramp.mid], [1, ramp.mid]]
    : [[0, ramp.light], [0.3, ramp.mid], [0.7, ramp.mid], [1, ramp.dark]];
  for (let y = top; y <= bottom; y++) {
    for (let x = 0; x < mask.width; x++) {
      if (!mask.has(x, y)) continue;
      let colour = ditherRamp(stops, (y - top) / span, x, y);
      if (!mask.has(x, y - 1) || !mask.has(x - 1, y)) colour = ramp.hi;
      else if (!mask.has(x, y + 1) || !mask.has(x + 1, y)) colour = ramp.dark;
      pic.set(x, y, colour);
    }
  }
}

/**
 * A chrome rim: the shape's edge band, thick px, in a chrome ramp (bright sky, dark horizon,
 * bright bounce, dithered), lighter on the left, with a dark line inside it. The outline round it
 * is the caller's (outline()).
 * @param pic the Pix
 * @param mask the whole shape (rim and the part inside it)
 * @param thick rim px
 * @param stops the chrome stops (CHROME by default; a gold or steel set may be passed)
 * @param hasLine false: no dark line inside the rim (a rim 1 px wide on a sticker)
 */
export function chromeRim(pic, mask, thick, stops = CHROME, hasLine = true) {
  const inner = mask.eroded(thick), { left, top, right, bottom } = mask.box();
  const heightSpan = Math.max(1, bottom - top), widthSpan = Math.max(1, right - left);
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if (!mask.has(x, y) || inner.has(x, y)) continue;
      const along = (y - top) / heightSpan + 0.12 * ((x - left) / widthSpan - 0.5);
      pic.set(x, y, ditherRamp(stops, along, x, y));
    }
  }
  if (!hasLine) return;
  const lineColour = '#2c3442';
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if (inner.has(x, y) && !inner.eroded(1).has(x, y)) pic.set(x, y, lineColour);
    }
  }
}

/** Gold stops for a gold rim (the same chrome profile in yellow metal). */
export const GOLD = [[0, '#fff3b0'], [0.2, '#f6d24a'], [0.46, '#c98f12'], [0.62, '#8a5a0a'],
  [0.82, '#e3b02a'], [1, '#fbe58a']];
export { CHROME };

/**
 * A small bright cross-shaped sparkle.
 * @param pic the Pix
 * @param x px
 * @param y px
 * @param colour '#rrggbb'
 */
export function sparkle(pic, x, y, colour) {
  pic.set(x, y, colour);
  pic.set(x - 1, y, colour);
  pic.set(x + 1, y, colour);
  pic.set(x, y - 1, colour);
  pic.set(x, y + 1, colour);
}

/**
 * The mask of a text in a pixel face (each glyph pixel a scale x scale block), optionally slanted.
 * @param face FACES.small or FACES.big
 * @param text the words
 * @param size { width, height } of the picture
 * @param left px
 * @param top px
 * @param scale whole-number zoom
 * @param slant px of lean per pixel of height (0 = upright)
 * @returns a Mask
 */
export function textMask(face, text, size, left, top, scale, slant = 0) {
  const mask = new Mask(size.width, size.height);
  let cursor = left;
  const rowsOf = (letter) => (face[letter] || face[' ']).split('|');
  const rows = rowsOf(text[0] || ' ').length;
  for (const letter of text) {
    const glyph = rowsOf(letter);
    glyph.forEach((row, rowAt) => [...row].forEach((cell, cellAt) => {
      if (cell !== '#') return;
      for (let dy = 0; dy < scale; dy++) {
        const lean = Math.round((rows * scale - 1 - (rowAt * scale + dy)) * slant);
        for (let dx = 0; dx < scale; dx++) mask.add(cursor + cellAt * scale + dx + lean, top + rowAt * scale + dy);
      }
    }));
    cursor += (glyph[0].length + 1) * scale;
  }
  return mask;
}

/**
 * Letters with a bevel and a drop shadow: a light upper half and a mid lower half joined by a
 * dithered seam, a bright edge top-left, a dark edge bottom-right, a dark outline, a shadow.
 * @param pic the Pix
 * @param mask the letters' mask (textMask)
 * @param ramp a rampOf() ramp for the letters
 * @param shadowPx how far the shadow falls (0 = none)
 */
export function bevelText(pic, mask, ramp, shadowPx) {
  const shadow = shadowPx ? mask.shifted(shadowPx, shadowPx) : mask;
  outline(pic, mask.plus(shadow), ramp.line);
  if (shadowPx) fillMask(pic, shadow.minus(mask), ramp.line);
  const { top, bottom } = mask.box(), span = Math.max(1, bottom - top);
  const stops = [[0, ramp.hi], [0.42, ramp.light], [0.58, ramp.mid], [1, ramp.dark]];
  for (let y = top; y <= bottom; y++) {
    for (let x = 0; x < mask.width; x++) {
      if (!mask.has(x, y)) continue;
      let colour = ditherRamp(stops, (y - top) / span, x, y);
      if (!mask.has(x - 1, y) || !mask.has(x, y - 1)) colour = ramp.hi;
      else if (!mask.has(x + 1, y) || !mask.has(x, y + 1)) colour = ramp.deep;
      pic.set(x, y, colour);
    }
  }
}

/**
 * A badge plate: a shape with a chrome rim, a dark outline and a bevelled fill inside.
 * @param pic the Pix
 * @param mask the whole shape
 * @param rim px of rim (0 = no rim)
 * @param ramp the fill's ramp
 * @param stops the rim's chrome stops
 */
export function plate(pic, mask, rim, ramp, stops = CHROME) {
  outline(pic, mask, '#0b0d12');
  if (rim) {
    chromeRim(pic, mask, rim, stops);
    bevelFill(pic, mask.eroded(rim + 1), ramp);
  } else {
    bevelFill(pic, mask, ramp);
  }
}

/**
 * Lays a small picture given as rows of letters (one colour a letter, '.' nothing).
 * @param pic the Pix
 * @param rows the picture
 * @param left px
 * @param top px
 * @param key letter -> colour
 */
export function lay(pic, rows, left, top, key) {
  rows.forEach((row, rowAt) => [...row].forEach((cell, cellAt) => {
    if (key[cell]) pic.set(left + cellAt, top + rowAt, key[cell]);
  }));
}

/**
 * Lays a small picture given as rows of letters, every cell a scale x scale block (a hand-laid
 * sticker enlarged for a board).
 * @param pic the Pix
 * @param rows the picture
 * @param left px
 * @param top px
 * @param scale whole-number zoom
 * @param key letter -> colour
 */
export function layScaled(pic, rows, left, top, scale, key) {
  rows.forEach((row, rowAt) => [...row].forEach((cell, cellAt) => {
    if (key[cell]) pic.rect(left + cellAt * scale, top + rowAt * scale, scale, scale, key[cell]);
  }));
}

/** @returns a new picture of the sticker size */
export function newPic(width, height) {
  return new Pix(width, height);
}

/**
 * A mask of thick line segments (a limb, a blade, a ray).
 * @param width px
 * @param height px
 * @param segments [[x0, y0, x1, y1, thick], ...]
 * @returns a Mask
 */
export function lineMask(width, height, segments) {
  const layer = new Pix(width, height);
  for (const [x0, y0, x1, y1, thick] of segments) layer.line(x0, y0, x1, y1, '#000000', thick);
  return new Mask(width, height, (x, y) => layer.get(x, y) !== null);
}

/**
 * A shape drawn the house way in one call: outline, bevelled fill, optional chrome rim.
 * @param pic the Pix
 * @param mask the shape
 * @param base the fill colour (TONES)
 * @param rim px of chrome rim (0 = none)
 * @param stops the rim's stops
 */
export function badgePart(pic, mask, base, rim = 0, stops = CHROME) {
  plate(pic, mask, rim, rampOf(base), stops);
}

/**
 * A board's plate: the whole 312 x 42 picture with a chrome rim, a dark outline and a bevelled
 * fill of the brand colour; the caller draws into the returned inner area.
 * @param base the fill colour
 * @param stops the rim's stops
 * @returns { pic, inner } the picture and the mask of the fill area
 */
export function boardPlate(base, stops = CHROME) {
  const pic = new Pix(312, 42), whole = boxMask(312, 42, 0, 0, 312, 42, 3);
  plate(pic, whole.eroded(1), 2, rampOf(base), stops);
  return { pic, inner: whole.eroded(5) };
}


/**
 * The field of a box sticker (a dark or coloured plate the art sits on); a die-cut sticker has no
 * field, so this draws nothing when the picture is marked shaped (pic.shaped).
 * @param pic the Pix
 * @param ramp the field's rampOf() ramp
 */
export function fieldPlate(pic, ramp) {
  if (!pic.shaped) plate(pic, boxMask(pic.width, pic.height, 0, 0, pic.width, pic.height, 1), 0, ramp);
}

/**
 * The thin coloured rim inside a box sticker's field (nothing on a die-cut sticker).
 * @param pic the Pix
 * @param colour '#rrggbb'
 */
export function fieldRim(pic, colour) {
  if (!pic.shaped) outline(pic, boxMask(pic.width, pic.height, 1, 1, pic.width - 2, pic.height - 2, 0), colour);
}

// the white of a die-cut sticker's cut border
export const CUT_WHITE = '#f6f8fa';

/**
 * Makes a die-cut sticker: the art on a see-through ground gets a 1 px white cut border all round
 * its outline (8 neighbours, so corners are round), like a real sticker cut to the shape of the
 * thing on it. The picture grows by 1 px on every side to hold the border.
 * @param pic the Pix with the art (see-through where there is none)
 * @returns a new Pix 2 px wider and taller
 */
export function dieCut(pic) {
  const out = new Pix(pic.width + 2, pic.height + 2);
  const has = (x, y) => x >= 0 && y >= 0 && x < pic.width && y < pic.height && pic.cells[y * pic.width + x] !== null;
  for (let y = -1; y <= pic.height; y++) {
    for (let x = -1; x <= pic.width; x++) {
      if (has(x, y)) out.set(x + 1, y + 1, pic.cells[y * pic.width + x]);
      else if ([-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => has(x + dx, y + dy)))) out.set(x + 1, y + 1, CUT_WHITE);
    }
  }
  return out;
}
