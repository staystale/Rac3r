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
  constructor(canvas) { this.canvas = canvas; this.globalAlpha = 1; this.fillStyle = '#000'; this.ox = 0; this.oy = 0; this.stack = []; }
  translate(x, y) { this.ox += x; this.oy += y; }
  save() { this.stack.push([this.ox, this.oy]); }
  restore() { [this.ox, this.oy] = this.stack.pop(); }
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
    left = Math.round(left + this.ox); top = Math.round(top + this.oy); wide = Math.round(wide); high = Math.round(high);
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

const set = await import('../../src/menu/trophyset.ts');
const place = await import('../../src/story/trophyplace.ts');
const layout = await import('../../src/menu/roomlayout.ts');
const art = await import('../../src/menu/roomart.ts');

// a 3x5 pixel font for the mock's words (the real screens use the game's own font)
const FONT = {
  A: ['###', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['###', '#..', '#..', '#..', '###'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['###', '#..', '#.#', '#.#', '###'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..#', '..#', '..#', '#.#', '###'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'], N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['###', '#.#', '#.#', '#.#', '###'], P: ['###', '#.#', '###', '#..', '#..'],
  Q: ['###', '#.#', '#.#', '###', '..#'], R: ['###', '#.#', '##.', '#.#', '#.#'],
  S: ['###', '#..', '###', '..#', '###'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#.#', '#.#', '###', '###', '#.#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'],
  4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'],
  6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
  '-': ['...', '...', '###', '...', '...'], ' ': ['...', '...', '...', '...', '...'],
  '.': ['...', '...', '...', '.#.', '...'], '\'': ['.#.', '.#.', '...', '...', '...'],
  ',': ['...', '...', '...', '.#.', '#..'], '›': ['#..', '.#.', '..#', '.#.', '#..'],
  '◀': ['..#', '.##', '###', '.##', '..#'], '·': ['...', '...', '.#.', '...', '...'] };
const LADDER = ['caravan', 'flat', 'terrace', 'semi', 'detached', 'mansion', 'carstle'];
const ADV = (size) => 3 * size + 1;
function words(dst, text, left, top, size, colour, maxWide) {
  const x = dst.getContext(); x.fillStyle = colour;
  let at = left;
  for (const letter of text.toUpperCase()) {
    const glyph = FONT[letter] ?? FONT[' '];
    if (maxWide && at + 3 * size > left + maxWide) break;
    glyph.forEach((line, row) => [...line].forEach((cell, col) => {
      if (cell === '#') x.fillRect(at + col * size, top + row * size, size, size);
    }));
    at += ADV(size);
  }
}
// breaks a text into lines of whole words, each at most `chars` letters
function wrap(text, chars) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const last = lines.length - 1;
    if (!lines[last] || (lines[last] + ' ' + word).length <= chars) lines[last] = (lines[last] ? lines[last] + ' ' : '') + word;
    else lines.push(word);
  }
  return lines;
}
const centred = (dst, text, middle, top, size, colour) => words(dst, text, Math.round(middle - text.length * ADV(size) / 2), top, size, colour);

// one room as a phone shows it: the picture whole, and the part a screen shows
function renderRoom(id, size, won, tickets = 0, count = 16) {
  const SCALE = 2, events = place.trophyEvents().slice(0, count);
  const pic = layout.layoutRoom(id, { widthPx: size.width, heightPx: size.height, scale: SCALE },
    { count: events.length, tickets });
  const out = make(pic.width * SCALE, pic.height * SCALE);
  put(out, pic.canvas, 0, 0, SCALE);
  const look = art.lookOfHome(id);
  // the title board's words
  centred(out, look.title, pic.width, 20, 5, look.plaque.ink);
  wrap(look.words, Math.floor((pic.width * 2 * 0.88) / ADV(2))).forEach((line, row) => {
    centred(out, line, pic.width, 53 + row * 13, 2, look.plaque.ink);
  });
  events.forEach((event, index) => {
    const slot = pic.slots[index], rank = [1, 2, 3, 1, 3, 2][index % 6], isWon = index < won;
    const isDia = isWon && index % 5 === 0;
    const cup = (isDia ? set.makeSmallDiamondCanvas(event.id, 1) : undefined)
      ?? set.makeTrophyCanvas(set.artKeyFor(event.id, event.kind, rank), rank, 1, !isWon);
    if (cup) {
      if (!isWon) {
        // (the page dims a trophy not won with a CSS filter: brightness .5, mostly grey)
        for (let at = 0; at < cup.data.length; at += 4) {
          const grey = (cup.data[at] + cup.data[at + 1] + cup.data[at + 2]) / 3 * 0.5;
          cup.data[at] = cup.data[at + 1] = cup.data[at + 2] = grey;
        }
      }
      const shade = make(cup.width, cup.height), sx = shade.getContext();
      for (let py = 0; py < cup.height; py++) for (let px = 0; px < cup.width; px++) {
        if (cup.data[(py * cup.width + px) * 4 + 3] > 40) { sx.fillStyle = 'rgba(0,0,0,0.4)'; sx.fillRect(px, py, 1, 1); }
      }
      const left = slot.col * SCALE - cup.width * SCALE / 2, top = slot.feet * SCALE - cup.height * SCALE;
      put(out, shade, left + 2, top + 2, SCALE);
      put(out, cup, left, top, SCALE);
    }
    // the plaque: the whole name in two short lines
    const lines = wrap(event.name, Math.floor(slot.plaqueWide * SCALE / ADV(2)) - 1);
    const first = slot.plaqueTop * SCALE + Math.round((12 * SCALE - lines.length * 11) / 2);
    lines.forEach((line, row) => centred(out, line, slot.col * SCALE, first + row * 11, 2, look.plaque.ink));
  });
  // the words on the tickets' plaque
  const plaque = pic.ticketPlaque;
  const text = tickets === 0 ? 'NO TICKETS. YET.' : tickets + ' POLICE TICKET' + (tickets === 1 ? '' : 'S');
  centred(out, text, (plaque.col + plaque.wide / 2) * SCALE, plaque.row * SCALE + 5, 2, look.plaque.ink);
  return { out, pic, look };
}
// the screen: the top of the picture and the foot bar (LICENCES, BACK)
function screenOf(room, size) {
  const view = make(size.width, size.height);
  const x = view.getContext();
  for (let py = 0; py < size.height; py++) for (let px = 0; px < size.width; px++) {
    const at = (py * room.out.width + px) * 4;
    x.fillStyle = `rgba(${room.out.data[at]},${room.out.data[at + 1]},${room.out.data[at + 2]},${room.out.data[at + 3] / 255})`;
    x.fillRect(px, py, 1, 1);
  }
  rect(view, 0, size.height - 48, size.width, 48, 'rgba(12,10,16,.92)');
  rect(view, 8, size.height - 40, size.width / 2 - 12, 32, '#3a3038');
  rect(view, size.width / 2 + 4, size.height - 40, size.width / 2 - 12, 32, '#3a3038');
  words(view, 'LICENCES · LAPS ›', 16, size.height - 30, 2, '#f6eee6');
  words(view, '◀ BACK', size.width / 2 + 12, size.height - 30, 2, '#f6eee6');
  return view;
}
const UP = { width: 390, height: 660 }, WIDE = { width: 844, height: 390 };
const only = process.argv[3] ? process.argv[3].split(',') : LADDER;
for (const id of only) {
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) for (const won of [4, 12]) {
    const room = renderRoom(id, size, won, tag === 'up' ? 5 : 1);
    writeFileSync(`${OUT}/room-${id}-${tag}-${won}-screen.png`, png(screenOf(room, size)));
    writeFileSync(`${OUT}/room-${id}-${tag}-${won}-whole.png`, png(room.out));
  }
}
// the tickets: the seven homes with 5, and the caravan with none and with 10, the top of each room
{
  const tiles = [...LADDER.map((id) => [id, 5]), ['caravan', 0], ['caravan', 1], ['caravan', 10]];
  const high = 330, strips = make(5 * 392 + 4, 2 * (high + 4), '#222');
  tiles.forEach(([id, count], index) => {
    const room = renderRoom(id, UP, 8, count, 8);
    const x = strips.getContext(), left = 2 + (index % 5) * 392, top = 2 + Math.floor(index / 5) * (high + 4);
    for (let py = 0; py < high; py++) for (let px = 0; px < 390; px++) {
      const at = (py * room.out.width + px) * 4;
      x.fillStyle = `rgba(${room.out.data[at]},${room.out.data[at + 1]},${room.out.data[at + 2]},1)`;
      x.fillRect(left + px, top + py, 1, 1);
    }
  });
  writeFileSync(`${OUT}/sheet-tickets.png`, png(strips));
}
// the seven rooms in the ladder's order, each with its name, all with the same 8 trophies
{
  const sheet = make(only.length * 394 + 4, 664, '#222');
  only.forEach((id, index) => put(sheet, screenOf(renderRoom(id, UP, 8, 0, 8), UP), 2 + index * 394, 2, 1));
  writeFileSync(`${OUT}/sheet-all-rooms.png`, png(sheet));
}
// ACCOLADES, the full screen grid: fits every piece in its cell
function drawGrid(won, size) {
  const out = make(size.width, size.height, '#14161b'), isWide = size.width > size.height;
  const events = place.trophyEvents();
  const roomPx = size.width - 24 - 28, columns = Math.max(4, Math.floor((roomPx + 4) / ([62, 88][isWide ? 1 : 0] + 4)));
  const cellPx = (roomPx - 4 * (columns - 1)) / columns, scale = Math.max(1, Math.floor((cellPx - 8) / 44));
  const cellHigh = 44 * scale + 34, left = 12 + 14;
  rect(out, 12, 66, size.width - 24, size.height - 76, 'rgba(12,11,16,.95)');
  words(out, 'ACCOLADES', left, 76, 3, '#ff7a2a');
  words(out, won + ' OF ' + events.length + ' WON - TAP ONE', left, 100, 2, '#b3a39b');
  events.forEach((event, index) => {
    const rank = [1, 2, 3, 1, 3, 2][index % 6], isWon = index < won, isDia = isWon && index % 5 === 0;
    const px = left + (index % columns) * (cellPx + 4), py = 124 + Math.floor(index / columns) * (cellHigh + 4);
    rect(out, px, py, cellPx, cellHigh, '#000');
    rect(out, px + 2, py + 2, cellPx - 4, cellHigh - 4, 'rgba(12,10,16,.9)');
    const cup = (isDia ? set.makeSmallDiamondCanvas(event.id, 1) : undefined)
      ?? set.makeTrophyCanvas(set.artKeyFor(event.id, event.kind, rank), rank, 1, !isWon);
    if (cup) {
      if (!isWon) for (let at = 0; at < cup.data.length; at += 4) {
        const grey = (cup.data[at] + cup.data[at + 1] + cup.data[at + 2]) / 3 * 0.5;
        cup.data[at] = cup.data[at + 1] = cup.data[at + 2] = grey;
      }
      put(out, cup, px + Math.round((cellPx - cup.width * scale) / 2), py + cellHigh - 24 - cup.height * scale, scale);
    }
    words(out, isDia ? 'DIA' : isWon ? 'P' + rank : '-', px + cellPx / 2 - 8, py + cellHigh - 18, 2, isWon ? '#ffc928' : '#5a4e4a');
  });
  return out;
}
for (const [tag, size] of [['up', UP], ['wide', WIDE]]) for (const won of [4, 16]) {
  writeFileSync(`${OUT}/accolades-${won}-${tag}.png`, png(drawGrid(won, size)));
}
console.log('written to', OUT, 'trophy events:', place.trophyEvents().length);
process.exit(0);
