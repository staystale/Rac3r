// _roomdraw.mjs - draws the trophy rooms and the ACCOLADES grid WITHOUT a browser: a tiny canvas
// stand-in (flat pixel buffer, fillRect with alpha, pattern fill) lets menu/roomart.ts and the
// trophy art of menu/trophyset.ts paint into memory; the layout round them is a rough of the real
// screens (no text). node tools/scratch/_roomdraw.mjs [outdir]
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
for (const pair of ['trophyset=1', 'trophyhome=1', 'storyevents=1']) {
  const [name, value] = pair.split('=');
  process.env[name.toUpperCase()] = value;
}
const OUT = process.argv[2] || 'C:/Users/Admin/Desktop/G/_n36-pics';
mkdirSync(OUT, { recursive: true });

function parse(colour) {
  if (colour[0] === '#') {
    const hex = colour.length === 4 ? [...colour.slice(1)].map((c) => c + c).join('') : colour.slice(1);
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16), 1];
  }
  const parts = colour.match(/[\d.]+/g).map(Number);
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
}
class Ctx {
  constructor(canvas) { this.canvas = canvas; this.globalAlpha = 1; this.fillStyle = '#000'; }
  blend(px, py, rgba, alpha) {
    const c = this.canvas;
    if (px < 0 || py < 0 || px >= c.width || py >= c.height) return;
    const at = (py * c.width + px) * 4, d = c.data, a = alpha * rgba[3] * this.globalAlpha;
    const da = d[at + 3] / 255, oa = a + da * (1 - a);
    if (oa <= 0) return;
    for (let k = 0; k < 3; k++) d[at + k] = (rgba[k] * a + d[at + k] * da * (1 - a)) / oa;
    d[at + 3] = oa * 255;
  }
  fillRect(left, top, wide, high) {
    left = Math.round(left); top = Math.round(top); wide = Math.round(wide); high = Math.round(high);
    const style = this.fillStyle;
    if (typeof style === 'object') {
      const tile = style.canvas;
      for (let py = top; py < top + high; py++) for (let px = left; px < left + wide; px++) {
        const at = ((py % tile.height + tile.height) % tile.height * tile.width + ((px % tile.width) + tile.width) % tile.width) * 4;
        this.blend(px, py, [tile.data[at], tile.data[at + 1], tile.data[at + 2], tile.data[at + 3] / 255], 1);
      }
      return;
    }
    const rgba = parse(style);
    for (let py = top; py < top + high; py++) for (let px = left; px < left + wide; px++) this.blend(px, py, rgba, 1);
  }
  clearRect(left, top, wide, high) { const c = this.canvas; for (let py = top; py < top + high; py++) for (let px = left; px < left + wide; px++) { const at = (py * c.width + px) * 4; c.data.fill(0, at, at + 4); } }
  createPattern(canvas) { return { canvas }; }
}
class Canvas {
  constructor() { this.width = 0; this.height = 0; this.style = {}; this.d = null; }
  get data() { if (!this.d) this.d = new Uint8ClampedArray(this.width * this.height * 4); return this.d; }
  getContext() { return new Ctx(this); }
}
globalThis.document = { createElement: () => new Canvas() };
globalThis.location = { search: '' };

function crc32(buf) {
  let crc = ~0;
  for (const byte of buf) { crc ^= byte; for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1)); }
  return ~crc >>> 0;
}
function png(canvas) {
  const { width, height, data } = canvas;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let row = 0; row < height; row++) { raw[row * (width * 4 + 1)] = 0; Buffer.from(data.buffer, row * width * 4, width * 4).copy(raw, row * (width * 4 + 1) + 1); }
  const chunk = (type, body) => { const out = Buffer.alloc(12 + body.length); out.writeUInt32BE(body.length, 0); out.write(type, 4); body.copy(out, 8); out.writeUInt32BE(crc32(out.subarray(4, 8 + body.length)), 8 + body.length); return out; };
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const make = (width, height, fill) => { const c = new Canvas(); c.width = width; c.height = height; if (fill) { const x = c.getContext(); x.fillStyle = fill; x.fillRect(0, 0, width, height); } return c; };
// copies src onto dst scaled by an integer, at a place
function put(dst, src, left, top, scale) {
  const x = dst.getContext();
  for (let py = 0; py < src.height; py++) for (let px = 0; px < src.width; px++) {
    const at = (py * src.width + px) * 4;
    if (!src.data[at + 3]) continue;
    x.fillStyle = `rgba(${src.data[at]},${src.data[at + 1]},${src.data[at + 2]},${src.data[at + 3] / 255})`;
    x.fillRect(left + px * scale, top + py * scale, scale, scale);
  }
}
const rect = (dst, left, top, wide, high, colour) => { const x = dst.getContext(); x.fillStyle = colour; x.fillRect(left, top, wide, high); };

const room = await import('../../src/menu/roomart.ts');
const set = await import('../../src/menu/trophyset.ts');
const place = await import('../../src/story/trophyplace.ts');

// one room: the wall, the header (with its tickets), a plaque, a shelf of trophies and its plank
function drawRoom(look, tickets, width = 360) {
  const out = make(width, 270);
  const header = room.roomHeader(look, width, 3, tickets), tile = room.wallTile(look);
  for (let py = 0; py < out.height; py += 24 * 3) for (let px = 0; px < width; px += 24 * 3) put(out, tile, px, py, 3);
  put(out, header, 0, 0, 3);
  rect(out, 12, 108, width - 24, 40, 'rgba(12,10,16,.88)');
  rect(out, 12, 108, width - 24, 2, '#000'); rect(out, 12, 146, width - 24, 2, '#000');
  const shelf = look.shelf;
  rect(out, 12, 160, width - 24, 76, shelf.back);
  rect(out, 12, 160, width - 24, 2, shelf.frame); rect(out, 12, 160, 2, 76, shelf.frame); rect(out, width - 14, 160, 2, 76, shelf.frame);
  rect(out, 8, 232, width - 16, 12, shelf.frame); rect(out, 10, 234, width - 20, 8, shelf.plank);
  rect(out, 10, 234, width - 20, 3, shelf.plankLight); rect(out, 10, 239, width - 20, 3, shelf.plankDark);
  [['mud-monday', 'grass', 1], ['banger-bash', 'grass', 3], ['squalls-sprint', 'hill', 2]].forEach(([id, kind, rank], index) => {
    const cup = set.makeTrophyCanvas(set.artKeyFor(id, kind, rank), rank, 1, false);
    if (cup) put(out, cup, 30 + index * 104, 232 - cup.height * 2, 2);
  });
  const dim = set.makeTrophyCanvas(set.artKeyFor('van-cup', 'circuit', 3), 3, 1, true);
  return out;
}
const rooms = room.ROOMS;
const sheet = make(rooms.length * 366 + 6, 276, '#222');
rooms.forEach((look, index) => {
  const pic = drawRoom(look, 5);
  put(sheet, pic, 3 + index * 366, 3, 1);
  writeFileSync(`${OUT}/room-${look.id}.png`, png(pic));
});
writeFileSync(`${OUT}/sheet-all-rooms.png`, png(sheet));
// the tickets in every room: none, one, five
const strips = make(3 * 366 + 8, rooms.length * 108 + 8, '#222');
rooms.forEach((look, row) => [0, 1, 5].forEach((count, col) => {
  const header = room.roomHeader(look, 360, 3, count);
  put(strips, header, 4 + col * 366, 4 + row * 108, 3);
}));
writeFileSync(`${OUT}/sheet-tickets.png`, png(strips));
// ACCOLADES, the full screen grid, few won and many won, upright and wide
function drawGrid(won, width, height, columns) {
  const out = make(width, height, '#14161b');
  rect(out, 0, 0, width, 60, '#1c1a22');
  const events = place.trophyEvents();
  const left = Math.round((width - Math.min(width - 24, 720)) / 2) + 12, span = Math.min(width - 24, 720);
  rect(out, left - 12, 66, span + 0, height - 76, 'rgba(12,11,16,.95)');
  const cell = Math.floor((span - 24 + 4) / columns);
  events.forEach((event, index) => {
    const rank = [1, 2, 3, 1, 3, 2][index % 6], isWon = index < won, isDia = isWon && index % 5 === 0;
    const px = left + (index % columns) * cell, py = 120 + Math.floor(index / columns) * 74;
    rect(out, px, py, cell - 4, 70, 'rgba(12,10,16,.9)');
    rect(out, px, py, cell - 4, 2, '#000'); rect(out, px, py + 68, cell - 4, 2, '#000');
    const cup = (isDia ? set.makeSmallDiamondCanvas(event.id, 1) : undefined) ?? set.makeTrophyCanvas(set.artKeyFor(event.id, event.kind, rank), rank, 1, !isWon);
    if (cup && !isWon) {
      // (the page dims a trophy not won with a CSS filter: brightness .28, grey, 70 % opaque)
      for (let at = 0; at < cup.data.length; at += 4) {
        const grey = (cup.data[at] + cup.data[at + 1] + cup.data[at + 2]) / 3 * 0.28;
        cup.data[at] = cup.data[at + 1] = cup.data[at + 2] = grey;
        cup.data[at + 3] *= 0.7;
      }
    }
    if (cup) put(out, cup, px + Math.round((cell - 4 - cup.width * 2) / 2), py + 6, 2);
    rect(out, px + cell / 2 - 8, py + 58, 14, 4, isWon ? '#ffc928' : '#5a4e4a');
  });
  rect(out, left, 100, 140, 6, '#b3a39b');
  return out;
}
const up = (won) => drawGrid(won, 390, 660, 5), wide = (won) => drawGrid(won, 844, 390, 10);
const pair = make(390 * 2 + 20 + 844, 664, '#222');
put(pair, up(4), 3, 2, 1); put(pair, up(16), 399, 2, 1);
put(pair, wide(16), 800, 2, 1);
writeFileSync(`${OUT}/accolades-few-many.png`, png(pair));
writeFileSync(`${OUT}/accolades-few-up.png`, png(up(4)));
writeFileSync(`${OUT}/accolades-many-up.png`, png(up(16)));
writeFileSync(`${OUT}/accolades-many-wide.png`, png(wide(16)));
writeFileSync(`${OUT}/accolades-few-wide.png`, png(wide(4)));
console.log('written to', OUT, 'trophy events:', place.trophyEvents().length);
process.exit(0);
