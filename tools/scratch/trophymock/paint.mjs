// paint.mjs - draws trophy rows onto a canvas (browser). Shared by the sheet, cabinet and card.
import { PAL, METALS, SIZES } from './design.mjs';
import { TROPHY_DATA } from './trophydata.mjs';

/** A canvas of one trophy at a whole-pixel scale; trim crops the empty edge (feet stay put). */
export function trophyCanvas(kind, place, size, scale = SIZES[size].scale, trim = false) {
  const rows = TROPHY_DATA[`${kind}.${place}.${size}`];
  let x0 = 0, x1 = rows[0].length - 1, y0 = 0, y1 = rows.length - 1;
  if (trim) {
    const used = (y, x) => rows[y][x] !== ' ';
    x0 = rows[0].length; x1 = 0; y0 = rows.length; y1 = 0;
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (c !== ' ') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }));
  }
  const canvas = document.createElement('canvas');
  canvas.width = x1 - x0 + 1; canvas.height = y1 - y0 + 1;
  canvas.style.cssText = `width:${canvas.width * scale}px;height:${canvas.height * scale}px;`
    + 'image-rendering:pixelated;flex:none;display:block';
  const ctx = canvas.getContext('2d'), ink = { ...PAL, ...METALS[place] };
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ink[ch] && x >= x0 && x <= x1 && y >= y0 && y <= y1) {
      ctx.fillStyle = ink[ch]; ctx.fillRect(x - x0, y - y0, 1, 1);
    }
  }));
  return canvas;
}
