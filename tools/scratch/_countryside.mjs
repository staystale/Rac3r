// _countryside.mjs - the transit countryside's two pictures as PNG files (no browser: the painter
// is plain code), and their size. node tools/scratch/_countryside.mjs [artPixels] -> out dir argv[3]
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { paintCountryside, paintClouds } from '../../src/game/countryside.ts';

const size = Number(process.argv[2]) || 450;
const out = process.argv[3] || new URL('./out/countryside/', import.meta.url).pathname
  .replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(out, { recursive: true });

/** A PNG of a pixel sheet (packed ABGR as the sheet holds them), the sheet twice wide. */
function png(sheet, twice) {
  const wide = sheet.size * (twice ? 2 : 1), rows = [];
  for (let y = 0; y < sheet.size; y++) {
    const row = Buffer.alloc(1 + wide * 4);
    for (let x = 0; x < wide; x++) {
      const pixel = sheet.pixels[y * sheet.size + (x % sheet.size)];
      row.writeUInt32LE(pixel >>> 0, 1 + x * 4);
    }
    rows.push(row);
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const head = Buffer.alloc(8), tail = Buffer.alloc(4);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4);
    tail.writeUInt32BE(crc(Buffer.concat([head.subarray(4), data])), 0);
    return Buffer.concat([head, data, tail]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(wide, 0);
  header.writeUInt32BE(sheet.size, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header),
    chunk('IDAT', deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))]);
}

const started = performance.now();
const field = paintCountryside(size);
console.log('fields', size, 'x', size, 'art px painted in', Math.round(performance.now() - started),
  'ms; canvas (twice wide) bytes', size * size * 2 * 4);
writeFileSync(out + 'fields.png', png(field, true));
const clouds = paintClouds(Math.round(size / 2));
writeFileSync(out + 'clouds.png', png(clouds, true));
console.log('written to', out);
