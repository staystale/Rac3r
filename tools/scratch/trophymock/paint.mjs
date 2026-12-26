// paint.mjs - draws trophy rows onto a canvas (browser). Shared by the sheet, cabinet and card.
import { PAL, METALS, SIZES } from './design.mjs';
import { TROPHY_DATA } from './trophydata.mjs';

/** A canvas of one trophy at a whole-pixel scale; trim crops the empty edge (feet stay put). */
export function trophyCanvas(kind, place, size, scale = SIZES[size].scale, trim = false, special = '') {
  const rows = special ? TROPHY_DATA[`${kind}.${size}`] : TROPHY_DATA[`${kind}.${place}.${size}`];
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

/** A diamond canvas at a frame: base, then the glass over it; fire tints stepped by shift, a glint band. */
export function diamondCanvas(id, scale, shift, band, isTimed = false) {
  const base = TROPHY_DATA[isTimed ? 'dia.base10.big' : 'dia.base.big'], inside = TROPHY_DATA[`dia.${id}*.big`], glass = TROPHY_DATA[`dia.${id}+.big`];
  let x0 = 99, x1 = 0, y0 = 99, y1 = 0;
  for (const set of [base, inside, glass]) set.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== ' ') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }));
  const canvas = document.createElement('canvas');
  canvas.width = x1 - x0 + 1; canvas.height = y1 - y0 + 1;
  canvas.style.cssText = `width:${canvas.width * scale}px;height:${canvas.height * scale}px;image-rendering:pixelated;display:block`;
  const ctx = canvas.getContext('2d'), fire = ['P', 'V', 'C', 'M', 'Y'], lit = 'uzvlqeajEWxPVCMYSFHJKQA', gold = { m: '#ffc928', h: '#fff0a0', d: '#c07c10' };
  for (const set of [base, inside, glass]) set.forEach((row, y) => [...row].forEach((ch, x) => {
    let c = ch;
    const n = fire.indexOf(c);
    if (n >= 0) c = fire[(n + shift) % 5];
    let ink = gold[c] || PAL[c];
    if (!ink) return;
    const away = Math.abs(x + y / 2 - band);
    if (set !== base && (set === inside ? gold[c] : lit.includes(c)) && away <= 1.6) ink = away <= 0.7 ? '#ffffff' : 'rgba(255,255,255,0.7)';
    if (false && set === glass && lit.includes(c) && away <= 1.6) ink = away <= 0.7 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.7)';
    ctx.fillStyle = ink; ctx.fillRect(x - x0, y - y0, 1, 1);
  }));
  return canvas;
}

/** A small diamond canvas: the plinth, its gold piece, the gem over it. */
export function smallDiamondCanvas(id, scale) {
  const sets = [TROPHY_DATA['dis.base.big'], TROPHY_DATA['dis.' + id + '*.big'], TROPHY_DATA['dis.' + id + '+.big']];
  const canvas = document.createElement('canvas');
  canvas.width = sets[0][0].length; canvas.height = sets[0].length;
  canvas.style.cssText = `width:${canvas.width * scale}px;height:${canvas.height * scale}px;image-rendering:pixelated;display:block`;
  const ctx = canvas.getContext('2d'), gold = { m: '#ffc928', h: '#fff0a0', d: '#c07c10' };
  for (const set of sets) set.forEach((row, y) => [...row].forEach((ch, x) => {
    const ink = gold[ch] || PAL[ch];
    if (ink) { ctx.fillStyle = ink; ctx.fillRect(x, y, 1, 1); }
  }));
  return canvas;
}
