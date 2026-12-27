// _nodetext.mjs - the game's own menu faces drawn WITHOUT a browser: reads assets/fonts/*.woff2 with
// node's brotli, fills the outlines (nonzero winding) into an RGBA buffer. For node-drawn pictures
// of a screen before it is built. measure() and Pen.text() take CSS px; the buffer is SCALE times that.
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

const TAGS = 'cmap head hhea hmtx maxp name OS/2 post cvt_ fpgm glyf loca prep CFF_ VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB'.split(' ');
const FOLDER = new URL('../../assets/fonts/', import.meta.url);

function reader(buf, at = 0) {
  return { buf, at, u8() { return buf[this.at++]; }, i16() { const v = buf.readInt16BE(this.at); this.at += 2; return v; },
    u16() { const v = buf.readUInt16BE(this.at); this.at += 2; return v; }, u32() { const v = buf.readUInt32BE(this.at); this.at += 4; return v; },
    b128() { let v = 0; for (let i = 0; i < 5; i++) { const b = this.u8(); v = v * 128 + (b & 127); if (!(b & 128)) return v; } throw new Error('b128'); },
    u255() { const c = this.u8(); if (c === 253) return this.u16(); if (c === 255) return this.u8() + 253; if (c === 254) return this.u8() + 506; return c; } };
}

function loadFont(file) {
  const raw = readFileSync(new URL(file, FOLDER)), head = reader(raw, 12), count = head.u16();
  head.at = 20; const packed = head.u32(); head.at = 48;
  const tables = {}; let from = 0;
  for (let i = 0; i < count; i++) {
    const flags = head.u8(), known = flags & 63, version = flags >> 6;
    let tag = TAGS[known];
    if (known === 63) { tag = raw.toString('latin1', head.at, head.at + 4); head.at += 4; }
    const size = head.b128(), isGlyf = tag === 'glyf' || tag === 'loca';
    const isPacked = isGlyf ? version === 0 : version !== 0;
    const length = isPacked ? head.b128() : size;
    tables[tag] = { from, length, isPacked }; from += length;
  }
  const body = brotliDecompressSync(raw.subarray(head.at, head.at + packed));
  const table = (tag) => body.subarray(tables[tag].from, tables[tag].from + tables[tag].length);
  const units = table('head').readUInt16BE(18), hhea = table('hhea');
  const font = { units, asc: hhea.readInt16BE(4) / units, desc: -hhea.readInt16BE(6) / units, gap: hhea.readInt16BE(8) / units };
  const metrics = hhea.readUInt16BE(34), hmtx = table('hmtx');
  font.advance = (glyph) => { const i = Math.min(glyph, metrics - 1); return hmtx.readUInt16BE(tables.hmtx.isPacked ? 1 + i * 2 : i * 4) / units; };
  if (!tables.glyf.isPacked) throw new Error('plain glyf not handled');
  font.glyphs = readGlyphs(table('glyf'));
  font.cmap = readCmap(table('cmap'));
  return font;
}

function readCmap(buf) {
  const map = new Map();
  for (let i = 0; i < buf.readUInt16BE(2); i++) {
    const at = buf.readUInt32BE(4 + i * 8 + 4);
    if (buf.readUInt16BE(at) !== 4) continue;
    const segs = buf.readUInt16BE(at + 6) / 2, ends = at + 14, starts = ends + segs * 2 + 2, deltas = starts + segs * 2, offs = deltas + segs * 2;
    for (let s = 0; s < segs; s++) {
      const end = buf.readUInt16BE(ends + s * 2), start = buf.readUInt16BE(starts + s * 2), delta = buf.readUInt16BE(deltas + s * 2), off = buf.readUInt16BE(offs + s * 2);
      for (let c = start; c <= end && c < 65535; c++) {
        let g = off ? buf.readUInt16BE(offs + s * 2 + off + (c - start) * 2) : c;
        if (off && !g) continue;
        g = (g + delta) & 65535; if (g) map.set(c, g);
      }
    }
  }
  return map;
}

// (a composite glyph is not drawn, but its bytes must be stepped over: flags, glyph, offsets, scale)
function skipComposite(parts, coords) {
  let flags = 32, hasCode = false;
  while (flags & 32) { flags = parts.u16(); parts.at += 2 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 64 ? 4 : flags & 128 ? 8 : 0); hasCode ||= !!(flags & 256); }
  if (hasCode) coords.u255();
}

function readGlyphs(buf) {
  const top = reader(buf); top.u16(); top.u16();
  const total = top.u16(); top.u16();
  const sizes = Array.from({ length: 7 }, () => top.u32());
  let at = top.at; const streams = sizes.map((size) => { const s = reader(buf, at); at += size; return s; });
  const [contours, points, flags, coords, parts] = streams, out = [];
  for (let g = 0; g < total; g++) {
    const n = contours.i16(), shape = [];
    if (n < 0) skipComposite(parts, coords);
    if (n > 0) {
      const counts = Array.from({ length: n }, () => points.u255()); let x = 0, y = 0;
      for (const many of counts) {
        const line = [];
        for (let i = 0; i < many; i++) {
          const flag = flags.u8(), f = flag & 127, sx = (f & 1) ? 1 : -1, sy = (f & 2) ? 1 : -1; let dx = 0, dy = 0;
          if (f < 10) dy = sx * (((f & 14) << 7) + coords.u8());
          else if (f < 20) dx = sx * ((((f - 10) & 14) << 7) + coords.u8());
          else if (f < 84) { const b0 = f - 20, b1 = coords.u8(); dx = sx * (1 + (b0 & 48) + (b1 >> 4)); dy = sy * (1 + ((b0 & 12) << 2) + (b1 & 15)); }
          else if (f < 120) { const b0 = f - 84; dx = sx * (1 + (Math.floor(b0 / 12) << 8) + coords.u8()); dy = sy * (1 + (((b0 % 12) >> 2) << 8) + coords.u8()); }
          else if (f < 124) { const a = coords.u8(), b = coords.u8(), c = coords.u8(); dx = sx * ((a << 4) + (b >> 4)); dy = sy * (((b & 15) << 8) + c); }
          else { dx = sx * coords.u16(); dy = sy * coords.u16(); }
          x += dx; y += dy; line.push({ x, y, on: !(flag & 128) });
        }
        shape.push(line);
      }
      coords.u255();
    }
    out.push(shape);
  }
  return out;
}

const press = loadFont('press-start-2p.woff2'), vt = loadFont('vt323.woff2');
const silk7 = loadFont('silkscreen-700.woff2'), silk4 = loadFont('silkscreen-400.woff2');
// the faces of menu/pixelstyle.ts: which font a letter comes from, and its size-adjust
const FACES = {
  small: { base: vt, pick: (c) => (/[0-9]/.test(c) ? [silk7, 0.72] : c === '%' ? [press, 0.62] : [vt, 1]) },
  head: { base: silk7, pick: (c) => (c === '%' ? [press, 0.8] : [silk7, 1]) },
  thin: { base: silk4, pick: (c) => (c === '%' ? [press, 0.8] : [silk4, 1]) },
  title: { base: press, pick: (c) => (/[0-9]/.test(c) ? [silk7, 1] : [press, 1]) },
};
// arrows no face has: drawn as the phone's fallback would, a plain triangle
const ARROWS = { '◀': [[0.55, 0.05], [0.55, 0.65], [0.05, 0.35]], '▶': [[0.05, 0.05], [0.05, 0.65], [0.55, 0.35]] };

export function measure(text, face, size, spacing = 0) {
  let wide = 0;
  for (const c of text) {
    const [font, adjust] = FACES[face].pick(c), glyph = font.cmap.get(c.codePointAt(0));
    wide += (ARROWS[c] && !glyph ? 0.6 : font.advance(glyph ?? 0) * adjust) * size + spacing * size;
  }
  return wide;
}
/** Breaks a text into lines of whole words no wider than `wide`. */
export function wrap(text, face, size, wide, spacing = 0) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1], joined = last ? last + ' ' + word : word;
    if (!last || measure(joined, face, size, spacing) <= wide) lines[lines.length - 1] = joined; else lines.push(word);
  }
  return lines;
}
/** The natural height of a line, CSS px (line-height: normal). */
export const lineHeight = (face, size) => (FACES[face].base.asc + FACES[face].base.desc + FACES[face].base.gap) * size;

const rgb = (hex) => { const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };

/** An RGBA picture of wide x high CSS px at `scale` device px each. */
export class Pen {
  constructor(wide, high, scale, back) { this.scale = scale; this.width = wide * scale; this.height = high * scale; this.data = new Uint8ClampedArray(this.width * this.height * 4); this.clip = [0, 0, wide, high]; this.rect(0, 0, wide, high, back); }
  dot(px, py, col, alpha) {
    const [l, t, r, b] = this.clip, s = this.scale;
    if (px < l * s || py < t * s || px >= r * s || py >= b * s || alpha <= 0) return;
    const at = (py * this.width + px) * 4;
    for (let k = 0; k < 3; k++) this.data[at + k] = col[k] * alpha + this.data[at + k] * (1 - alpha);
    this.data[at + 3] = 255;
  }
  rect(left, top, wide, high, hex, alpha = 1) {
    const s = this.scale, col = rgb(hex);
    for (let py = Math.round(top * s); py < Math.round((top + high) * s); py++) for (let px = Math.round(left * s); px < Math.round((left + wide) * s); px++) this.dot(px, py, col, alpha);
  }
  fill(shape, hex) {
    const col = rgb(hex), SUB = 4, edges = [];
    for (const line of shape) line.forEach((from, i) => { const to = line[(i + 1) % line.length]; if (from[1] !== to[1]) edges.push([from, to]); });
    if (!edges.length) return;
    const xs = shape.flat().map((p) => p[0]), ys = shape.flat().map((p) => p[1]);
    const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let py = y0; py < y1; py++) {
      const cover = new Float32Array(x1 - x0);
      for (let sub = 0; sub < SUB; sub++) {
        const y = py + (sub + 0.5) / SUB, hits = [];
        for (const [a, b] of edges) if ((a[1] <= y) !== (b[1] <= y)) hits.push([a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), a[1] < b[1] ? 1 : -1]);
        hits.sort((a, b) => a[0] - b[0]); let wind = 0;
        hits.forEach(([x, way], i) => { wind += way; if (!wind || i + 1 >= hits.length) return; const end = hits[i + 1][0];
          for (let px = Math.floor(x); px < Math.ceil(end); px++) cover[px - x0] += Math.max(0, Math.min(px + 1, end) - Math.max(px, x)) / SUB; });
      }
      cover.forEach((share, i) => this.dot(x0 + i, py, col, Math.min(1, share)));
    }
  }
  /** Text with its line box's top at `top`; returns its width. */
  text(text, left, top, face, size, hex, { spacing = 0, line = 0, shadow = null } = {}) {
    if (shadow) this.text(text, left + shadow[0], top + shadow[1], face, size, shadow[2], { spacing, line });
    const base = FACES[face].base, natural = lineHeight(face, size), s = this.scale;
    const baseline = top + ((line || natural) - (base.asc + base.desc) * size) / 2 + base.asc * size; let x = left;
    for (const c of text) {
      const [font, adjust] = FACES[face].pick(c), glyph = font.cmap.get(c.codePointAt(0)), em = size * adjust;
      if (ARROWS[c] && !glyph) { this.fill([ARROWS[c].map(([ax, ay]) => [(x + ax * size) * s, (baseline - ay * size) * s])], hex); x += 0.6 * size; }
      else { if (!glyph) console.log('NO GLYPH', face, c);
        this.fill(font.glyphs[glyph ?? 0].map((line2) => flatten(line2).map((p) => [(x + p[0] / font.units * em) * s, (baseline - p[1] / font.units * em) * s])), hex); x += font.advance(glyph ?? 0) * em; }
      x += spacing * size;
    }
    return x - left;
  }
}
function flatten(points) {
  const full = [];
  points.forEach((p, i) => { const next = points[(i + 1) % points.length]; full.push(p); if (!p.on && !next.on) full.push({ x: (p.x + next.x) / 2, y: (p.y + next.y) / 2, on: true }); });
  const first = full.findIndex((p) => p.on), ring = [...full.slice(first), ...full.slice(0, first)], out = [];
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i]; if (p.on) { out.push([p.x, p.y]); continue; }
    const a = ring[i - 1], b = ring[(i + 1) % ring.length];
    for (const t of [0.25, 0.5, 0.75]) out.push([(1 - t) ** 2 * a.x + 2 * t * (1 - t) * p.x + t * t * b.x, (1 - t) ** 2 * a.y + 2 * t * (1 - t) * p.y + t * t * b.y]);
  }
  return out;
}
