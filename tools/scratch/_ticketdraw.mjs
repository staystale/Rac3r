// _ticketdraw.mjs - pictures of the POLICE TICKETS list (0, 1, 4, 10) and the rep warnings and
// career over card BEFORE they are built: node only, the game's fonts, colours, ticket and trophy art.
//   node tools/scratch/_ticketdraw.mjs [outdir]
import { writeFileSync, mkdirSync } from 'node:fs';
import { Pen, lineHeight, measure, wrap } from './_nodetext.mjs';
import { encodePng } from '../lib/png.mjs';
for (const name of ['TROPHYSET', 'TROPHYHOME', 'STORYEVENTS']) process.env[name] = '1';
globalThis.location = { search: '' };
const { SPRITES, INK } = await import('../../src/menu/roomart.ts');
const { trophyEvents } = await import('../../src/story/trophyplace.ts');
const { MENU_COL } = await import('../../src/menu/palette.ts');
const OUT = process.argv[2] || 'C:/Users/Admin/Desktop/G/_n46-pics';
mkdirSync(OUT, { recursive: true });
const SIZES = [[390, 660], [844, 390]], DPR = 2;
const FG = MENU_COL.fg, DIM = MENU_COL.dim, BAD = MENU_COL.bad, GOLD = MENU_COL.gold, TITLE = MENU_COL.title;

const TICKETS = [
  ['SPEED CAMERA 112 MPH', '', 'THE MILK RUN', 'SUMMER DAY 3, YEAR 1', 520],
  ['BUSTED 3 STARS', 'SPEEDING, HIT A CAR, CAUSED A PILE-UP', 'POST-PUB DRIVERS', 'SUMMER DAY 2, YEAR 1', 2000],
  ['SPEED CAMERA 74 MPH', '', 'SUNDAY DRIVERS', 'SUMMER DAY 1, YEAR 1', 140],
  ['BUSTED 1 STAR', 'DID NOT INDICATE', 'LEARNER DRIVERS', 'SPRING DAY 7, YEAR 1', 400],
  ['SPEED CAMERA 131 MPH', '', 'BOY RACER NIGHT', 'SPRING DAY 7, YEAR 1', 710],
  ['SPEED CAMERA 98 MPH', '', 'BOY RACER NIGHT', 'SPRING DAY 7, YEAR 1', 380],
  ['BUSTED 2 STARS', 'SPEEDING', 'THE STAG DO', 'SPRING DAY 5, YEAR 1', 750],
  ['SPEED CAMERA 88 MPH', '', 'MARKET DAY', 'SPRING DAY 4, YEAR 1', 280],
  ['BUSTED 1 STAR', 'FLASHED YOUR LIGHTS AT PEOPLE', 'XMAS SHOPPERS', 'SPRING DAY 2, YEAR 1', 350],
  ['SPEED CAMERA 71 MPH', '', 'FIRST RUN', 'SPRING DAY 1, YEAR 1', 110],
];
const sprite = (pen, rows, left, top, scale, ink) => rows.forEach((row, line) => [...row].forEach((letter, col) => {
  if (ink[letter]) pen.rect(left + col * scale, top + line * scale, scale, scale, ink[letter]); }));
function box(pen, left, top, wide, high, fill, inner) {
  pen.rect(left, top, wide, high, '#000000'); pen.rect(left + 2, top + 2, wide - 4, high - 4, inner); pen.rect(left + 4, top + 4, wide - 8, high - 8, fill);
}
function button(pen, label, left, top, wide, isGo) {
  const high = 48, [light, middle, low, base] = MENU_COL.button[isGo ? 'hot' : 'dull'].shades;
  pen.rect(left + 4, top + 4, wide, high, '#000000'); pen.rect(left, top, wide, high, '#000000');
  pen.rect(left + 2, top + 2, wide - 4, high - 4, middle); pen.rect(left + 2, top + 2, wide - 4, 2, light);
  pen.rect(left + 2, top + high - 10, wide - 4, 8, low); pen.rect(left + 2, top + high - 4, wide - 4, 2, base);
  pen.text(label, left + 16, top + (high - lineHeight('head', 16)) / 2, 'head', 16, isGo ? MENU_COL.button.hot.ink : FG, { spacing: 0.02 });
}
function strip(pen, wide, isWide, rep) {
  const cells = [['MONEY', '£1,240'], ['REP', String(rep)], ['LOAN', 'NONE']], each = isWide ? wide / 5 : wide / 3;
  const cell = (key, value, left, top, w, h) => { pen.rect(left, top, w, h, '#000000'); pen.rect(left + 2, top + 2, w - 4, h - 6, '#2c2128');
    pen.text(key, left + 10, top + 5, 'head', 10, DIM, { spacing: 0.1 }); pen.text(value, left + 10, top + 18, 'head', 17, FG, { spacing: 0.04 }); };
  cells.forEach(([key, value], i) => cell(key, value, 6 + i * each, 6, each - 8, 48));
  if (isWide) { cell('SUMMER DAY 3', '14:20', 6 + 3 * each, 6, each - 8, 48); cell('NAME', 'G', 6 + 4 * each, 6, each - 8, 48); }
  else { cell('SUMMER DAY 3', '14:20', 6, 57, wide / 2 - 8, 42); cell('NAME', 'G', 6 + wide / 2, 57, wide / 2 - 12, 42); }
}
function backdrop(wide, high, rep) { const pen = new Pen(wide, high, DPR, '#1c2a1c'); strip(pen, wide, wide > high, rep); return pen; }
const save = (pen, name) => { writeFileSync(`${OUT}/${name}.png`, encodePng(pen.width, pen.height, Buffer.from(pen.data.buffer))); console.log(name); };

/** One ticket's row; returns its height (pen null: only measures). */
function row(pen, ticket, left, top, wide) {
  const [what, why, where, when, fine] = ticket, inLeft = left + 10 + 27 + 10, room = wide - 47 - 10;
  const price = 'FINE £' + fine.toLocaleString('en-GB'), priceWide = measure(price, 'head', 13, 0.02);
  const heads = wrap(what, 'head', 14, room, 0.02), whys = why ? wrap(why, 'small', 17, room) : [];
  const wheres = wrap(where, 'small', 17, room - priceWide - 8);
  const high = 16 + heads.length * 18 + whys.length * 17 + wheres.length * 17 + 17;
  if (!pen) return high;
  box(pen, left, top, wide, high, '#17141b', '#3a2018');
  sprite(pen, SPRITES.ticket, left + 10, top + 9, 3, INK);
  let at = top + 8;
  for (const line of heads) { pen.text(line, inLeft, at, 'head', 14, FG, { spacing: 0.02, line: 18 }); at += 18; }
  for (const line of whys) { pen.text(line, inLeft, at, 'small', 17, GOLD, { line: 17 }); at += 17; }
  pen.text(price, left + wide - 10 - priceWide, at, 'head', 13, BAD, { spacing: 0.02, line: 17 });
  for (const line of wheres) { pen.text(line, inLeft, at, 'small', 17, DIM, { line: 17 }); at += 17; }
  pen.text(when, inLeft, at, 'small', 17, DIM, { line: 17 });
  return high;
}
function list(count, [wide, high]) {
  const isWide = wide > high, pen = backdrop(wide, high, 4), padTop = isWide ? 63 : 103, side = isWide ? 44 : 0;
  const left = side + 12, top = padTop + 12, outer = wide - side - 24, inner = outer - 32, held = TICKETS.slice(0, count);
  const columns = isWide ? 2 : 1, colWide = (inner - (columns - 1) * 8) / columns, heights = [];
  for (let i = 0; i < held.length; i += columns) heights.push(Math.max(...held.slice(i, i + columns).map((each) => row(null, each, 0, 0, colWide))));
  const lines = count ? heights.reduce((sum, each) => sum + each + 6, 0) : 60;
  const need = 16 + 20 + 10 + 18 + 10 + lines + 4 + 48 + 20, paneHigh = Math.min(need, high - padTop - 24);
  pen.rect(left + 6, top + 6, outer, paneHigh, '#000000', 0.6); box(pen, left, top, outer, paneHigh, '#0c0b10', '#3a2018');
  pen.clip = [left + 4, top + 4, left + outer - 4, top + paneHigh - 4];
  let at = top + 16;
  pen.text('POLICE TICKETS', left + 16, at, 'title', 15, TITLE, { shadow: [2, 2, '#000000'] }); at += 30;
  pen.text(count === 0 ? 'NO TICKETS. YET.' : count === 10 ? 'THE LAST 10, NEWEST FIRST' : 'NEWEST FIRST', left + 16, at, 'small', 18, DIM, { line: 18 }); at += 28;
  if (!count) { for (const line of wrap('GET CAUGHT BY A SPEED CAMERA OR THE POLICE ON A HIGHWAY AND THE TICKET IS PINNED UP HERE.', 'small', 18, inner)) { pen.text(line, left + 16, at, 'small', 18, FG, { line: 18 }); at += 18; } at = Math.max(at + 6, top + 74 + 60); }
  held.forEach((each, i) => { const col = i % columns; row(pen, each, left + 16 + col * (colWide + 8), at, colWide); if (col === columns - 1 || i === held.length - 1) at += heights[Math.floor(i / columns)] + 6; });
  button(pen, '◀ BACK', left + 16, at + 4, 110, false);
  save(pen, `tickets-${count}-${wide}x${high}`);
}
function warning(name, rep, title, words, label, [wide, high]) {
  const pen = backdrop(wide, high, rep); pen.rect(0, 0, wide, high, '#000000', 0.72);
  const cardWide = Math.min(420, wide - 32), room = cardWide - 48, texts = words.map((each) => wrap(each, 'small', 18, room)), heads = wrap(title, 'title', 20, room);
  const cardHigh = 48 + heads.length * 27 + 14 + texts.reduce((sum, each) => sum + each.length * 18 + 8, 0) + 10 + 48, left = (wide - cardWide) / 2, top = Math.round((high - cardHigh) / 2);
  pen.rect(left + 6, top + 6, cardWide, cardHigh, '#000000'); pen.rect(left, top, cardWide, cardHigh, TITLE); pen.rect(left + 4, top + 4, cardWide - 8, cardHigh - 8, '#3a2018'); pen.rect(left + 6, top + 6, cardWide - 12, cardHigh - 12, '#0c0b10');
  let at = top + 24;
  const middle = (line, face, size, col, high2, extra = {}) => { pen.text(line, left + (cardWide - measure(line, face, size)) / 2, at, face, size, col, { line: high2, ...extra }); at += high2; };
  heads.forEach((line) => middle(line, 'title', 20, TITLE, 27, { shadow: [2, 2, '#000000'] })); at += 14;
  texts.forEach((lines) => { lines.forEach((line) => middle(line, 'small', 18, FG, 18)); at += 8; });
  button(pen, label, left + 24, at + 10, cardWide - 48, true);
  save(pen, `${name}-${wide}x${high}`);
}
function over([wide, high]) {
  const isWide = wide > high, pen = new Pen(wide, high, DPR, '#0a090c'), side = isWide ? 44 : 0, left = side + 12, outer = isWide ? 720 : wide - 24, inner = outer - 32;
  const facts = [['TROPHIES WON', '3 OF ' + trophyEvents().length], ['BEST RESULT', 'P1 IN 2 EVENTS'], ['POLICE TICKETS (LAST 10)', '10'], ['MONEY LEFT', '£212'], ['CARS LEFT BEHIND', '2'], ['DAYS SINCE YOUR LICENCE', '41']];
  const columns = isWide ? 2 : 1, colWide = (inner - (columns - 1) * 24) / columns, words = wrap('YOUR REP HIT -10. EVEN THE BURGER VAN WON\'T SERVE YOU NOW.', 'small', 18, inner);
  const note = wrap('YOU KEEP YOUR LICENCES. THE REST IS HISTORY.', 'small', 18, inner);
  const rows = Math.ceil(facts.length / columns), paneHigh = 16 + 30 + words.length * 18 + 14 + rows * 26 + 10 + 40 + note.length * 18 + 10 + 48 + 20, top = Math.max(12, Math.round((high - paneHigh) / 2));
  box(pen, left, top, outer, paneHigh, '#0c0b10', '#3a2018');
  let at = top + 16;
  pen.text('CAREER OVER', left + 16, at, 'title', 15, TITLE, { shadow: [2, 2, '#000000'] }); at += 30;
  words.forEach((line) => { pen.text(line, left + 16, at, 'small', 18, FG, { line: 18 }); at += 18; }); at += 14;
  facts.forEach(([key, value], i) => { const x = left + 16 + (i % columns) * (colWide + 24), y = at + Math.floor(i / columns) * 26;
    pen.text(key, x, y, 'small', 18, DIM, { line: 22 }); pen.text(value, x + colWide - measure(value, 'head', 14, 0.02), y, 'head', 14, i === 2 ? BAD : i < 2 ? GOLD : FG, { spacing: 0.02, line: 22 });
    pen.rect(x, y + 23, colWide, 1, '#3a2018'); }); at += rows * 26 + 10;
  for (let i = 0; i < 10; i++) sprite(pen, SPRITES.ticket, left + 16 + i * 30, at, 2, INK); at += 40;
  note.forEach((line) => { pen.text(line, left + 16, at, 'small', 18, DIM, { line: 18 }); at += 18; });
  button(pen, 'START AGAIN ▶', left + 16, at + 10, inner, true);
  save(pen, `rep-3-career-over-${wide}x${high}`);
}
for (const size of SIZES) {
  for (const count of [0, 1, 4, 10]) list(count, size);
  warning('rep-1-below-zero', -3, 'REP BELOW ZERO', ['NOBODY KNEW YOUR NAME. NOW THEY DO, AND THEY CROSS THE ROAD.', 'YOUR REP IS -3. AT -10 YOUR CAREER IS OVER.'], 'FAIR ENOUGH ▶', size);
  warning('rep-2-last-chance', -9, 'LAST CHANCE', ['YOUR REP IS -9. LOSE ONE MORE POINT AND YOUR CAREER IS OVER.', 'DRIVE LIKE YOUR NAN IS IN THE BACK. WITH SOUP.'], 'NO PRESSURE ▶', size);
  over(size);
}
