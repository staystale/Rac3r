// paint.mjs - draws trophy rows onto a canvas (browser). Shared by the sheet and the cabinet.
import { PAL, METALS, SIZES } from './design.mjs';
import { TROPHY_DATA } from './trophydata.mjs';

/** A canvas of one trophy at a whole-pixel scale. */
export function trophyCanvas(kind, place, size, scale = SIZES[size].scale) {
  const rows = TROPHY_DATA[`${kind}.${place}.${size}`];
  const canvas = document.createElement('canvas');
  canvas.width = rows[0].length; canvas.height = rows.length;
  canvas.style.cssText = `width:${canvas.width * scale}px;height:${canvas.height * scale}px;`
    + 'image-rendering:pixelated;flex:none;display:block';
  const ctx = canvas.getContext('2d'), ink = { ...PAL, ...METALS[place] };
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ink[ch]) { ctx.fillStyle = ink[ch]; ctx.fillRect(x, y, 1, 1); }
  }));
  return canvas;
}
