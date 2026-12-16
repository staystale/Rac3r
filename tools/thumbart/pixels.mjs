// tools/thumbart/pixels.mjs - a tiny pixel canvas for the hand-made level thumbnails: every
// call sets whole pixels in flat colours (no blending, no smoothing), so a picture is a few
// deliberate shapes. A shape drawn through outlined() gets a 1 px dark rim, as the owner's
// painted icons have.

/**
 * Colour text to RGB.
 * @param hex '#rrggbb'
 * @returns [r, g, b]
 */
export function rgbOf(hex) {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
}

/** A width x height grid of colours (null = nothing there). */
export class Pix {
  /**
   * @param width px
   * @param height px
   */
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.cells = new Array(width * height).fill(null);
  }

  /**
   * One pixel (off the picture is ignored).
   * @param x px
   * @param y px
   * @param colour '#rrggbb'
   */
  set(x, y, colour) {
    const px = Math.round(x), py = Math.round(y);
    if (px >= 0 && py >= 0 && px < this.width && py < this.height) {
      this.cells[py * this.width + px] = colour;
    }
  }

  /**
   * The colour at a pixel.
   * @param x px
   * @param y px
   * @returns the colour or null
   */
  get(x, y) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return null;
    return this.cells[y * this.width + x];
  }

  /**
   * A filled rectangle.
   * @param x left px
   * @param y top px
   * @param w width px
   * @param h height px
   * @param colour colour
   */
  rect(x, y, w, h, colour) {
    for (let row = 0; row < h; row++) {
      for (let col = 0; col < w; col++) this.set(x + col, y + row, colour);
    }
  }

  /**
   * A line of whole pixels, `thick` px wide (Bresenham, the brush a square).
   * @param x0 start px
   * @param y0 start px
   * @param x1 end px
   * @param y1 end px
   * @param colour colour
   * @param thick brush px
   */
  line(x0, y0, x1, y1, colour, thick = 1) {
    let x = Math.round(x0), y = Math.round(y0);
    const endX = Math.round(x1), endY = Math.round(y1);
    const dx = Math.abs(endX - x), dy = -Math.abs(endY - y);
    const stepX = x < endX ? 1 : -1, stepY = y < endY ? 1 : -1;
    let error = dx + dy;
    const half = Math.floor((thick - 1) / 2);
    for (;;) {
      this.rect(x - half, y - half, thick, thick, colour);
      if (x === endX && y === endY) break;
      const twice = 2 * error;
      if (twice >= dy) { error += dy; x += stepX; }
      if (twice <= dx) { error += dx; y += stepY; }
    }
  }

  /**
   * A thick path through points.
   * @param points [[x, y], ...]
   * @param colour colour
   * @param thick brush px
   */
  path(points, colour, thick = 1) {
    for (let i = 1; i < points.length; i++) {
      this.line(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1], colour, thick);
    }
  }

  /**
   * A filled ellipse.
   * @param cx centre px
   * @param cy centre px
   * @param rx radius px
   * @param ry radius px
   * @param colour colour
   */
  ellipse(cx, cy, rx, ry, colour) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) this.set(x, y, colour);
      }
    }
  }

  /**
   * A filled polygon (even-odd, sampled at pixel centres).
   * @param points [[x, y], ...]
   * @param colour colour
   */
  poly(points, colour) {
    const ys = points.map((point) => point[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const hits = [];
      for (let i = 0; i < points.length; i++) {
        const [ax, ay] = points[i], [bx, by] = points[(i + 1) % points.length];
        if ((ay <= y + 0.5) !== (by <= y + 0.5)) {
          hits.push(ax + (y + 0.5 - ay) / (by - ay) * (bx - ax));
        }
      }
      hits.sort((left, right) => left - right);
      for (let i = 0; i + 1 < hits.length; i += 2) {
        for (let x = Math.round(hits[i]); x < Math.round(hits[i + 1]); x++) this.set(x, y, colour);
      }
    }
  }

  /**
   * Draws a shape on a clear layer, then lays it on this picture with a 1 px rim.
   * @param draw takes the layer, draws the shape on it
   * @param rim the rim colour (null: no rim)
   */
  outlined(draw, rim) {
    const layer = new Pix(this.width, this.height);
    draw(layer);
    if (rim) {
      for (let y = 0; y < this.height; y++) {
        for (let x = 0; x < this.width; x++) {
          if (layer.get(x, y)) continue;
          const touches = layer.get(x - 1, y) || layer.get(x + 1, y) || layer.get(x, y - 1)
            || layer.get(x, y + 1);
          if (touches) this.set(x, y, rim);
        }
      }
    }
    this.blit(layer);
  }

  /**
   * Lays another picture's set pixels on this one.
   * @param layer a Pix of the same size
   */
  blit(layer) {
    for (let i = 0; i < layer.cells.length; i++) {
      if (layer.cells[i]) this.cells[i] = layer.cells[i];
    }
  }

  /**
   * RGBA bytes, each pixel `scale` x `scale` (crisp).
   * @param scale whole-number zoom
   * @returns { width, height, rgba }
   */
  toRgba(scale = 1) {
    const width = this.width * scale, height = this.height * scale;
    const rgba = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const colour = this.cells[Math.floor(y / scale) * this.width + Math.floor(x / scale)];
        const at = (y * width + x) * 4;
        const [red, green, blue] = colour ? rgbOf(colour) : [255, 0, 255];
        rgba[at] = red;
        rgba[at + 1] = green;
        rgba[at + 2] = blue;
        rgba[at + 3] = 255;
      }
    }
    return { width, height, rgba };
  }
}
