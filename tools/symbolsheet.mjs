// symbolsheet.mjs - the clear cards' symbol sheet as a PNG, drawn with node alone (no browser): every
// symbol of menu/symbols.ts named, at 4 and 8 screen pixels an art pixel, on the menu's dark.
// node tools/symbolsheet.mjs OUT.png
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { SYMBOL_NAMES, symbolPixels } from '../src/menu/symbols.ts';

const OUT = process.argv[2] || 'symbol-sheet.png';
const BACK = [12, 11, 16], CELL = [23, 20, 27], COLUMNS = 6, PAD = 12, SMALL = 4, BIG = 8;
const MAX_W = 19, CELL_W = MAX_W * (BIG + SMALL) + 3 * PAD, CELL_H = 15 * BIG + 2 * PAD;
const rows = Math.ceil(SYMBOL_NAMES.length / COLUMNS);
const width = COLUMNS * (CELL_W + PAD) + PAD, height = rows * (CELL_H + PAD) + PAD;
const image = Buffer.alloc(width * height * 3);
const put = (x, y, rgb) => { if (x >= 0 && y >= 0 && x < width && y < height) image.set(rgb, (y * width + x) * 3); };
const rgbOf = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) put(x, y, BACK);
SYMBOL_NAMES.forEach((name, index) => {
  const left = PAD + (index % COLUMNS) * (CELL_W + PAD), top = PAD + Math.floor(index / COLUMNS) * (CELL_H + PAD);
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) put(left + x, top + y, CELL);
  const pixels = symbolPixels(name);
  let at = left + PAD;
  for (const scale of [SMALL, BIG]) {
    const base = top + PAD + 15 * BIG - pixels.height * scale;
    pixels.colours.forEach((line, py) => line.forEach((colour, px) => {
      if (!colour) return;
      for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
        put(at + px * scale + dx, base + py * scale + dy, rgbOf(colour));
      }
    }));
    at += pixels.width * scale + PAD;
  }
});
const raw = Buffer.alloc((width * 3 + 1) * height);
for (let y = 0; y < height; y++) image.copy(raw, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3);
const crcTable = Array.from({ length: 256 }, (unused, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (buffer) => {
  let c = 0xffffffff;
  for (const byte of buffer) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
};
const header = Buffer.alloc(13);
header.writeUInt32BE(width, 0);
header.writeUInt32BE(height, 4);
header[8] = 8;
header[9] = 2;
writeFileSync(OUT, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header),
  chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('wrote', OUT, width + 'x' + height, SYMBOL_NAMES.length, 'symbols (names, left to right:', SYMBOL_NAMES.join(' ') + ')');
