// draw.mjs - tiny raster for the Turini rework pictures (no deps): roads as thick lines, marks, digits.
import { encodePng } from '../../../lib/png.mjs';
import { writeFileSync } from 'node:fs';
const FONT = { '0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001010010','8':'111101111101111','9':'111101111001111','-':'000000111000000','m':'000111111101101','.':'000000000000010',' ':'000000000000000','A':'010101111101101','B':'110101110101110','C':'011100100100011','D':'110101101101110','E':'111100110100111','F':'111100110100100','G':'011100101101011','H':'101101111101101','S':'011100010001110','T':'111010010010010','R':'110101110110101','O':'010101101101010','N':'101111111111101','W':'101101101111101','e':'000111111100011','x':'000101010101101','k':'101110100110101','/':'001001010100100',':':'000010000010000' };
export class Canvas {
  constructor(w, h, bg = [250, 250, 247]) { this.w = w; this.h = h; this.px = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) { this.px.set([...bg, 255], i * 4); } }
  dot(x, y, r, c, a = 1) { const x0 = Math.max(0, Math.floor(x - r)), x1 = Math.min(this.w - 1, Math.ceil(x + r)), y0 = Math.max(0, Math.floor(y - r)), y1 = Math.min(this.h - 1, Math.ceil(y + r));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const dd = Math.hypot(i + .5 - x, j + .5 - y); const cov = Math.max(0, Math.min(1, r - dd + .5)) * a; if (cov <= 0) continue; const o = (j * this.w + i) * 4; for (let k = 0; k < 3; k++) this.px[o + k] = this.px[o + k] * (1 - cov) + c[k] * cov; } }
  line(pts, wpx, c, a = 1) { const r = wpx / 2; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / Math.max(0.5, r * 0.5))); for (let s = 0; s <= n; s++) this.dot(ax + (bx - ax) * s / n, ay + (by - ay) * s / n, r, c, a); } }
  ring(x, y, r, wpx, c) { const n = Math.ceil(r * 6) + 12; const p = []; for (let i = 0; i <= n; i++) p.push([x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r]); this.line(p, wpx, c); }
  rect(x, y, w, h, c, a = 1) { for (let j = Math.max(0, y | 0); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x | 0); i < Math.min(this.w, x + w); i++) { const o = (j * this.w + i) * 4; for (let k = 0; k < 3; k++) this.px[o + k] = this.px[o + k] * (1 - a) + c[k] * a; } }
  text(str, x, y, sc, c) { let cx = x; for (const ch of String(str)) { const g = FONT[ch] || FONT[ch.toUpperCase()] || FONT[' ']; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === '1') this.rect(cx + i * sc, y + j * sc, sc, sc, c); cx += 4 * sc; } return cx; }
  blit(src, ox, oy) { for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) { const X = i + ox, Y = j + oy; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue; const s = (j * src.w + i) * 4, o = (Y * this.w + X) * 4; for (let k = 0; k < 3; k++) this.px[o + k] = src.px[s + k]; } }
  save(path) { writeFileSync(path, encodePng(this.w, this.h, this.px.length === this.w * this.h * 4 ? Buffer.from(this.px) : this.px)); }
}
// view: maps world m to px
export function view(bbox, w, h, pad = 20) { const sx = (w - 2 * pad) / (bbox.x1 - bbox.x0), sy = (h - 2 * pad) / (bbox.y1 - bbox.y0), s = Math.min(sx, sy);
  const ox = pad + ((w - 2 * pad) - (bbox.x1 - bbox.x0) * s) / 2, oy = pad + ((h - 2 * pad) - (bbox.y1 - bbox.y0) * s) / 2;
  return { s, map: (p) => [ox + (p[0] - bbox.x0) * s, oy + (p[1] - bbox.y0) * s] }; }
export const bboxOf = (pts, pad = 0) => ({ x0: Math.min(...pts.map((p) => p[0])) - pad, x1: Math.max(...pts.map((p) => p[0])) + pad, y0: Math.min(...pts.map((p) => p[1])) - pad, y1: Math.max(...pts.map((p) => p[1])) + pad });
