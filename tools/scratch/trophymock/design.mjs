// design.mjs - THE TROPHY SET (a DESIGN MOCK, nothing in the game uses it): one trophy per event
// kind in src/story/events.ts (grass, hill, rally, rx, folk, circuit) plus the street race, each
// in 3rd, 2nd and 1st, in two sizes. Drawn as pixel data the way src/menu/trophy.ts holds its cup
// (a letter a pixel), but BUILT here from little shape tables so the three places of one event
// stay one design: 3rd the plain form, 2nd adds handles / flanking pieces and laurel sprigs, 1st
// is taller on a stepped plinth, wreathed, crowned with a topper and glinting.
// node tools/scratch/trophymock/build.mjs writes trophydata.mjs (the pictures' data) from this.
//
// Letters: k outline, m/h/d the place's metal (middle, light side, dark side), b/B plinth,
// w/p cream, g/G green, n/N wood and mud, r/R red, o orange, t/T tyre, y yellow (lamps).
// The light comes from the LEFT, as in trophy.ts.

export const PAL = {
  k: '#1a1218', b: '#4a3440', B: '#7a5868', w: '#f6eee6', p: '#c4b6aa', g: '#4cae52', G: '#267a36',
  n: '#a8703a', N: '#5e3a1c', r: '#e0463c', R: '#8e2a24', o: '#ff8a2a', t: '#2c2c38', T: '#585872',
  y: '#ffd84a' };
// by place: the metal, its light side, its dark side (the game's cup colours)
export const METALS = {
  1: { m: '#ffc928', h: '#fff0a0', d: '#c07c10' }, 2: { m: '#c4ccd8', h: '#ffffff', d: '#7c8698' },
  3: { m: '#d08444', h: '#f4b880', d: '#8c4c20' } };

export const KINDS = ['grass', 'hill', 'rally', 'rx', 'folk', 'circuit', 'street'];
export const NAMES = { grass: 'THE GOLDEN WELLY', hill: 'THE PEAK', rally: 'THE PLATE SHIELD',
  rx: 'THE MUD TYRE', folk: 'THE DENTED PAN', circuit: 'THE CLASSIC CUP', street: 'THE CONE' };
export const SIZES = { big: { w: 40, h: 40, cx: 20, scale: 3 },
  small: { w: 15, h: 12, cx: 7, scale: 2 } };

class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.c = Array.from({ length: h }, () => Array(w).fill(' ')); }
  set(x, y, ch) { x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y][x] = ch; }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? ' ' : this.c[y][x]; }
  rect(x, y, w, h, ch) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, ch); }
  // paint over what is already there (keeps the silhouette)
  over(x, y, w, h, ch) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (this.get(x + i, y + j) !== ' ') this.set(x + i, y + j, ch); } }
  rows() { return this.c.map((row) => row.join('')); }
}

// a hard dark rim round a layer (8 neighbours), laid over what is underneath, then the layer
function layer(main, draw) {
  const tmp = new Grid(main.w, main.h);
  draw(tmp);
  for (let y = 0; y < main.h; y++) for (let x = 0; x < main.w; x++) {
    if (tmp.get(x, y) !== ' ') continue;
    let near = false;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (tmp.get(x + i, y + j) !== ' ') near = true;
    if (near) main.set(x, y, 'k');
  }
  for (let y = 0; y < main.h; y++) for (let x = 0; x < main.w; x++) {
    if (tmp.get(x, y) !== ' ') main.set(x, y, tmp.get(x, y));
  }
}

// light on the left, dark on the right: the first and last cells of each run
const LIGHT = { m: 'h', t: 'T', b: 'B' }, DARK = { m: 'd', g: 'G', w: 'p', r: 'R', n: 'N', o: 'r' };
function shade(g, wide) {
  for (let y = 0; y < g.h; y++) {
    let x = 0;
    while (x < g.w) {
      const ch = g.get(x, y);
      if (ch === ' ') { x++; continue; }
      let end = x;
      while (g.get(end + 1, y) === ch) end++;
      const len = end - x + 1, band = ch === 'm' && len >= 16 && wide ? 2 : 1;
      if (len >= 3) {
        for (let i = 0; i < band; i++) {
          if (LIGHT[ch]) g.set(x + i, y, LIGHT[ch]);
          if (DARK[ch]) g.set(end - i, y, DARK[ch]);
        }
      }
      x = end + 1;
    }
  }
}

// span tables: a number = a centred width of metal; [w, 'ch'] a centred width of another letter;
// {l, r, ch} the columns from the centre
function spans(g, cx, top, table) {
  table.forEach((item, row) => {
    let l, r, ch = 'm';
    if (typeof item === 'number') { l = -Math.floor(item / 2); r = l + item - 1; }
    else if (Array.isArray(item)) { l = -Math.floor(item[0] / 2); r = l + item[0] - 1; ch = item[1]; }
    else { l = item.l; r = item.r; ch = item.ch || 'm'; }
    for (let x = cx + l; x <= cx + r; x++) g.set(x, top + row, ch);
  });
}
function disc(g, cx, cy, rad, ch) {   // a filled circle about (cx, cy), cell centres
  for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
    if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) g.set(x, y, ch);
  }
}
function ring(g, cx, cy, rx, ry, thick, ch) {
  for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    const inner = ((x - cx) / (rx - thick)) ** 2 + ((y - cy) / (ry - thick)) ** 2;
    if (d <= 1 && inner >= 1) g.set(x, y, ch);
  }
}
function pic(g, x0, y0, rows, map) {   // a little picture, '.' nothing
  rows.forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== '.' && c !== ' ') g.set(x0 + i, y0 + j, map[c] || c);
  }));
}

// the digits, 3 x 5
const DIGITS = {
  1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '###', '..#', '###'] };
let noNumber = false;   // the diamond has no number: its plinth says LAST TO 1ST
function digit(g, place, x, y, scale) {
  if (noNumber) return;
  DIGITS[place].forEach((row, j) => [...row].forEach((c, i) => {
    if (c === '#') g.rect(x + i * scale, y + j * scale, scale, scale, 'k');
  }));
}
// a cream plate behind the number (big only)
function plate(g, place, x, y, w = 10, h = 14) {
  if (noNumber) return;
  g.rect(x, y, w, h, 'k'); g.rect(x + 1, y + 1, w - 2, h - 2, 'w');
  g.rect(x + w - 2, y + 1, 1, h - 2, 'p'); g.rect(x + 1, y + h - 2, w - 2, 1, 'p');
  digit(g, place, x + 2, y + 2, 2);
}

// ---------------------------------------------------------------- BIG bodies (20 rows tall)
// each: draw(g, cx, top, place) paints the body (behind-the-body parts are in ears / topper)
const bigBody = {
  circuit(g, cx, top, place) {
    spans(g, cx, top, [18, 18, 18, 18, 18, 18, 18, 18, 18, 16, 14, 12, 8, 6, 6, 6, 12, 12,
      [16, 'b'], [16, 'b']]);
    shade(g, true);
    digit(g, place, cx - 3, top + 2, 2);
  },
  hill(g, cx, top, place) {
    // one steep peak: straight stepped slopes, a snow cap with a jagged edge, a zig-zag lane
    spans(g, cx, top, Array.from({ length: 20 }, (_, r) => 2 + 2 * Math.floor(r * 0.55)));
    for (let r = 0; r < 4; r++) g.over(cx - 12, top + r, 24, 1, 'w');
    for (let x = cx - 12; x < cx + 12; x++) {
      if ((x + 1) % 3 !== 0) g.over(x, top + 4, 1, 1, 'w');
      if ((x + 1) % 4 === 0) g.over(x, top + 5, 1, 2, 'w');
    }
    shade(g, true);
    for (const [dx, dy] of [[1, 6], [0, 7], [-1, 7], [-2, 8], [-1, 8], [0, 8]]) g.over(cx + dx, top + dy, 1, 1, 'N');
    for (const [dx, dy] of [[-9, 18], [8, 17]]) g.over(cx + dx, top + dy, 2, 1, 'g');
    digit(g, place, cx - 3, top + 9, 2);
  },
  rally(g, cx, top, place) {
    spans(g, cx, top, [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 18, 16, 14, 10, 6, 2]);
    shade(g, true);
    plate(g, place, cx - 5, top + 3);
    g.rect(cx - 8, top + 2, 1, 1, 'k'); g.rect(cx + 7, top + 2, 1, 1, 'k');
  },
  rx(g, cx, top, place) {
    disc(g, cx - 0.5, top + 9.5, 10, 't');
    for (let y = top; y < top + 20; y++) for (let x = cx - 11; x < cx + 11; x++) {
      if (g.get(x, y) === 't' && (x + 2 * y) % 4 === 0) g.set(x, y, 'T');
    }
    disc(g, cx - 0.5, top + 9.5, 7.2, 'm');
    shade(g, true);
    g.rect(cx + 6, top + 14, 2, 2, 'n'); g.rect(cx + 8, top + 12, 1, 1, 'n'); g.rect(cx - 9, top + 15, 2, 1, 'n');
    digit(g, place, cx - 3, top + 5, 2);
  },
  folk(g, cx, top, place) {
    const L = -11, R = 8;
    spans(g, cx, top, [{ l: L, r: R }, ...Array(16).fill({ l: L + 1, r: R - 1 }), { l: L + 2, r: R - 2 },
      { l: L + 3, r: R - 3 }, { l: L + 4, r: R - 4 }]);
    g.rect(cx + 8, top + 3, 6, 3, 'n');   // the long wooden handle
    shade(g, true);
    g.rect(cx - 9, top + 9, 2, 2, 'd'); g.rect(cx - 8, top + 11, 1, 1, 'd'); g.rect(cx - 10, top + 9, 1, 1, 'k');
    g.set(cx - 8, top, ' '); g.set(cx - 7, top, ' ');   // the dent in the rim
    g.set(cx - 8, top + 1, 'd'); g.set(cx - 7, top + 1, 'd');
    g.set(cx + 9, top + 4, 'N');
    digit(g, place, cx - 4, top + 5, 2);
  },
  grass(g, cx, top, place) {
    const o = -4;   // the boot sits left so the toe balances
    const rows = [];
    rows.push({ l: o - 7, r: o + 6 }, { l: o - 7, r: o + 6 });
    for (let i = 0; i < 11; i++) rows.push({ l: o - 6, r: o + 5 });
    rows.push({ l: o - 6, r: o + 7 }, { l: o - 6, r: o + 8 }, { l: o - 6, r: o + 11 },
      { l: o - 6, r: o + 12 }, { l: o - 6, r: o + 12 });
    rows.push({ l: o - 6, r: o + 12, ch: 'N' }, { l: o - 6, r: o + 12, ch: 'N' });
    spans(g, cx, top, rows);
    shade(g, true);
    g.over(cx + o - 7, top + 1, 14, 1, 'd'); g.over(cx + o - 7, top, 1, 1, 'h');
    g.rect(cx + 5, top + 15, 2, 1, 'n'); g.rect(cx + 7, top + 16, 3, 1, 'n'); g.rect(cx + 6, top + 17, 1, 1, 'n');
    plate(g, place, cx - 9, top + 3);
  },
  street(g, cx, top, place) {
    spans(g, cx, top, [...Array.from({ length: 18 }, (_, r) => 6 + Math.round(r * 0.78)), [22, 'b'], [22, 'b']]);
    // reflective bands, a flat cap on the tip
    for (const [r0, r1] of [[1, 2], [14, 16]]) {
      for (let r = r0; r <= r1; r++) {
        const w = 6 + Math.round(r * 0.78), l = -Math.floor(w / 2);
        g.over(cx + l, top + r, w, 1, 'w');
      }
    }
    shade(g, true);
    digit(g, place, cx - 3, top + 4, 2);
  },
};
// where the number sits on each body (rows from the top), for the checks and the small version
export const WREATH = { circuit: 12, hill: 13, rally: 12, rx: 13, folk: 13, grass: 12, street: 13 };

// ---------------------------------------------------------------- BIG ears (2nd, 1st) and toppers
const bigEars = {
  circuit(g, cx, top, place) {
    const big = place === 1;
    ring(g, cx - 11, top + 5, big ? 5 : 4, big ? 6 : 5, 2, 'm');
    ring(g, cx + 10, top + 5, big ? 5 : 4, big ? 6 : 5, 2, 'm');
    shade(g, false);
  },
  hill(g, cx, top, place) {
    // a smaller peak behind, a pine each side
    const rows = place === 1 ? 15 : 12, base = top + 19;
    spans(g, cx + 12, base - rows + 1, Array.from({ length: rows }, (_, r) => 2 + 2 * Math.floor(r * 0.55)));
    g.over(cx + 11, base - rows + 1, 2, 2, 'w');
    shade(g, false);
    const h = place === 1 ? 10 : 8;
    for (const x of [cx - 15, cx + 17]) {
      for (let r = 0; r < h - 1; r++) g.rect(x - Math.min(1 + Math.floor(r / 2), 3), base - h + r, 2 * Math.min(1 + Math.floor(r / 2), 3) + 1, 1, 'g');
      g.rect(x, base - 1, 1, 2, 'N');
    }
  },
  rally(g, cx, top, place) {
    const lamp = (x, y) => { disc(g, x, y, 2.6, 'y'); g.over(x - 1, y - 1, 1, 1, 'w'); };
    if (place === 2) { lamp(cx - 6, top - 3); lamp(cx + 5, top - 3); }
    else { lamp(cx - 10, top - 3); lamp(cx - 3.5, top - 3); lamp(cx + 3, top - 3); lamp(cx + 9.5, top - 3); }
  },
  rx(g, cx, top, place) {
    const flag = (px, dir) => {
      g.rect(px, top + (place === 1 ? 2 : 5), 1, place === 1 ? 17 : 14, 'N');
      const fx = dir < 0 ? px - 4 : px + 1, fy = top + (place === 1 ? 2 : 5);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) g.set(fx + i, fy + j, ((i >> 1) + (j >> 1)) % 2 ? 'k' : 'w');
    };
    flag(cx - 12, -1); flag(cx + 11, 1);
  },
  folk(g, cx, top) {
    g.rect(cx - 17, top + 3, 6, 3, 'n');   // the second handle
    g.set(cx - 12, top + 4, 'N');
  },
  grass(g, cx, top, place) {
    const o = -3;
    ring(g, cx + o - 7, top + 3, 3, 3.5, 1.5, 'n');
    ring(g, cx + o + 6, top + 3, 3, 3.5, 1.5, 'n');
  },
  street(g, cx, top, place) {
    for (const side of [-1, 1]) {
      const c = cx + side * 12 - (side > 0 ? 1 : 0), h = place === 1 ? 11 : 9;
      spans(g, c, top + 18 - h, Array.from({ length: h }, (_, r) => 2 + Math.floor(r * 0.8)));
      g.over(c - 1, top + 18 - h + 3, 3, 1, 'w');
    }
    shade(g, false);
  },
};
const star7 = ['....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.'];
const bigTop = {
  circuit(g, cx, top) { pic(g, cx - 5, top - 7, star7, { '#': 'm' }); },
  hill(g, cx, top) {
    g.rect(cx - 1, top - 9, 1, 11, 'N');
    pic(g, cx, top - 9, ['rrrrrr', 'rrrrrR', 'rrrrR.', 'rrR...'], { r: 'r', R: 'R' });
  },
  rally(g, cx, top) {},   // its lamps are in ears
  rx(g, cx, top) { pic(g, cx - 5, top - 7, star7, { '#': 'm' }); },
  folk(g, cx, top) {
    g.rect(cx + 1, top - 7, 2, 8, 'n'); g.rect(cx + 3, top - 8, 4, 4, 'n');
    g.rect(cx + 4, top - 6, 2, 1, 'N');
    pic(g, cx - 7, top - 7, ['.p.', 'p..', '.p.', '..p'], {});
    pic(g, cx - 3, top - 5, ['p.', '.p', 'p.'], {});
  },
  grass(g, cx, top) {
    const x = cx - 4;
    g.rect(x, top - 5, 1, 6, 'g');
    g.set(x - 1, top - 3, 'g'); g.set(x + 1, top - 2, 'g'); g.set(x - 2, top - 2, 'g'); g.set(x + 2, top - 1, 'g');
    for (const [dx, dy] of [[0, -7], [-2, -6], [2, -6], [-1, -4], [1, -4]]) g.rect(x + dx - 1, top + dy, 2, 2, 'w');
    g.rect(x - 1, top - 6, 2, 2, 'y');
  },
  street(g, cx, top) {
    pic(g, cx - 3, top - 4, ['.rrrr.', 'rrrrrr', 'rrrrrr'], { r: 'o' });
    g.over(cx - 3, top - 3, 1, 1, 'y');
    for (const [dx, dy] of [[-6, -5], [5, -5], [-7, -2], [6, -2]]) g.rect(cx + dx, top + dy, 2, 1, 'y');
  },
};

// ---------------------------------------------------------------- SMALL bodies (7 rows tall)
const smallBody = {
  circuit(g, cx, top, place) {
    spans(g, cx, top, [9, 9, 9, 9, 7, 5, 3]); shade(g, false);
    digit(g, place, cx - 1, top + 1, 1);
  },
  hill(g, cx, top, place) {
    spans(g, cx, top, [3, 5, 7, 9, 11, 13, 13]);
    g.over(cx - 1, top, 3, 1, 'w'); g.over(cx - 2, top + 1, 5, 1, 'w'); shade(g, false);
    digit(g, place, cx - 1, top + 2, 1);
  },
  rally(g, cx, top, place) {
    spans(g, cx, top, [9, 9, 9, 9, 7, 5, 1]); shade(g, false);
    digit(g, place, cx - 1, top + 1, 1);
  },
  rx(g, cx, top, place) {
    spans(g, cx, top, [[5, 't'], [7, 't'], [7, 't'], [7, 't'], [7, 't'], [7, 't'], [5, 't']]);
    g.over(cx - 2, top + 1, 5, 5, 'm'); shade(g, false);
    for (const [dx, dy] of [[-3, 1], [3, 2], [-3, 4], [3, 5], [-1, 0], [1, 6]]) g.over(cx + dx, top + dy, 1, 1, 'T');
    digit(g, place, cx - 1, top + 1, 1);
    g.set(cx + 3, top + 5, 'n');
  },
  folk(g, cx, top, place) {
    const c = cx - 1;
    spans(g, c, top, [9, 9, 9, 9, 9, 9, 7]); shade(g, false);
    g.rect(c + 5, top + 1, 3, 2, 'n');
    g.set(c - 3, top, ' '); g.set(c - 3, top + 1, 'd');
    digit(g, place, c - 1, top + 1, 1);
  },
  grass(g, cx, top, place) {
    const c = cx - 2;
    spans(g, c, top, [7, 5, 5, 5, 5, { l: -2, r: 6 }, { l: -2, r: 6, ch: 'N' }]);
    shade(g, false);
    digit(g, place, c - 1, top + 1, 1);
  },
  street(g, cx, top, place) {
    spans(g, cx, top, [3, 5, 5, 5, 7, 7, 9]);
    g.over(cx - 1, top, 3, 1, 'w'); g.over(cx - 3, top + 5, 7, 1, 'w'); shade(g, false);
    digit(g, place, cx - 1, top + 1, 1);
  },
};
const smallEars = {
  circuit(g, cx, top) {
    for (const [dx, dy] of [[-5, 1], [-6, 1], [-6, 2], [-6, 3], [-5, 3]]) { g.set(cx + dx, top + dy, 'm'); g.set(cx - dx, top + dy, 'm'); }
  },
  hill(g, cx, top) { pic(g, cx - 7, top + 4, ['.m', 'mm'], {}); pic(g, cx + 6, top + 4, ['m.', 'mm'], {}); },
  rally(g, cx, top, place) { g.rect(cx - 3, top - 2, 2, 2, 'y'); g.rect(cx + 2, top - 2, 2, 2, 'y'); },
  rx(g, cx, top) { g.rect(cx + 5, top, 1, 7, 'N'); g.rect(cx + 6, top, 2, 2, 'w'); g.set(cx + 7, top + 1, 'k'); },
  folk(g, cx, top) { g.rect(cx - 7, top + 1, 2, 2, 'n'); },
  grass(g, cx, top) { ring(g, cx - 4, top + 1, 2, 2, 1, 'n'); },
  street(g, cx, top) { spans(g, cx - 6, top + 4, [1, 3, 3]); g.set(cx - 6, top + 5, 'w'); spans(g, cx + 6, top + 4, [1, 3, 3]); g.set(cx + 6, top + 5, 'w'); },
};
const smallTop = {
  circuit(g, cx, top) { pic(g, cx - 2, top - 3, ['..#..', '#####', '.###.'], { '#': 'm' }); },
  hill(g, cx, top) { g.rect(cx - 1, top - 4, 1, 4, 'N'); pic(g, cx, top - 4, ['rr', 'rR'], {}); },
  rally(g, cx, top) {},
  rx(g, cx, top) { pic(g, cx - 2, top - 3, ['..#..', '#####', '.###.'], { '#': 'm' }); },
  folk(g, cx, top) { g.rect(cx + 2, top - 3, 1, 3, 'n'); g.rect(cx + 2, top - 4, 2, 1, 'n'); g.set(cx - 2, top - 2, 'p'); g.set(cx - 1, top - 3, 'p'); },
  grass(g, cx, top) { g.set(cx - 2, top - 2, 'g'); g.set(cx - 2, top - 1, 'g'); g.rect(cx - 3, top - 4, 2, 2, 'w'); g.set(cx - 2, top - 3, 'y'); },
  street(g, cx, top) { pic(g, cx - 1, top - 2, ['rrr', 'rrr'], { r: 'o' }); g.set(cx - 3, top - 1, 'y'); g.set(cx + 3, top - 1, 'y'); },
};

// ---------------------------------------------------------------- plinth, wreath, glint
function bigPlinth(g, cx, place) {
  const H = g.h;
  if (place === 3) {
    g.rect(cx - 10, H - 4, 20, 4, 'b'); g.rect(cx - 10, H - 4, 20, 1, 'B');
  } else if (place === 2) {
    g.rect(cx - 12, H - 5, 24, 5, 'b'); g.rect(cx - 12, H - 5, 24, 1, 'm'); g.rect(cx - 12, H - 4, 24, 1, 'B');
  } else {
    // three steps, the top one trimmed in metal with a star plate
    g.rect(cx - 18, H - 3, 36, 3, 'b'); g.rect(cx - 18, H - 3, 36, 1, 'B');
    g.rect(cx - 15, H - 6, 30, 3, 'b'); g.rect(cx - 15, H - 6, 30, 1, 'B');
    g.rect(cx - 12, H - 9, 24, 3, 'b'); g.rect(cx - 12, H - 9, 24, 1, 'm'); g.rect(cx - 12, H - 8, 24, 1, 'm');
    g.rect(cx - 3, H - 7, 6, 1, 'm');
  }
  shade(g, true);
}
const BIG_PLINTH_H = { 3: 4, 2: 5, 1: 9 };
// a laurel branch each side, curving up from the plinth round the trophy: a stem and leaves that
// touch (a thick curved band), mirrored. 2nd gets a short sprig, 1st a long branch and berries
function bigWreath(g, cx, place, rad, floorY) {
  const last = place === 1 ? 1.5 : 0.8, spread = rad + 3, rise = place === 1 ? 17 : 10;
  let count = 0;
  for (let phi = 0.1; phi <= last; phi += 0.045) {
    const px = spread * Math.sin(phi), py = floorY - 2 - rise * (1 - Math.cos(phi)) * (place === 1 ? 1 : 1.3);
    count++;
    for (const side of [-1, 1]) {
      const x = Math.round(cx - 0.5 + side * px), y = Math.round(py);
      g.set(x, y, 'G');
      if (count % 2) { g.rect(x - (side < 0 ? 2 : 0), y - 1, 3, 2, 'g'); g.set(x - side, y, 'G'); }
      else { g.rect(x + (side < 0 ? 0 : -2), y, 3, 2, 'g'); g.set(x + side, y + 1, 'G'); }
      if (place === 1 && count % 5 === 0) g.set(x + side * 2, y, 'r');
    }
  }
}
function smallPlinth(g, cx, place) {
  const H = g.h, w = place === 3 ? 9 : place === 2 ? 11 : 13;
  g.rect(cx - Math.floor(w / 2), H - 2, w, 2, 'b');
  g.rect(cx - Math.floor(w / 2), H - 2, w, 1, place === 3 ? 'B' : 'm');
}
function smallWreath(g, cx, place) {
  const H = g.h;
  const spots = place === 1 ? [[-6, -3], [-6, -4], [-7, -5], [6, -3], [6, -4], [7, -5]] : [[-6, -3], [6, -3]];
  spots.forEach(([dx, dy]) => g.set(cx + dx, H + dy, 'g'));
}
// short yellow rays round a winner, behind everything
function rays(g, cx, cy) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, r0 = 17, r1 = i % 2 ? 19 : 21;
    for (let r = r0; r <= r1; r += 1) g.set(Math.round(cx - 0.5 + Math.cos(a) * r * 1.0), Math.round(cy + Math.sin(a) * r * 0.9), 'y');
  }
}
function glint(g, cx, top, size) {
  const star = (x, y, r) => {
    g.set(x, y, 'w');
    for (let i = 1; i <= r; i++) { g.set(x - i, y, 'w'); g.set(x + i, y, 'w'); g.set(x, y - i, 'w'); g.set(x, y + i, 'w'); }
  };
  if (size === 'big') { star(cx - 16, top + 1, 2); star(cx + 15, top + 8, 2); star(cx + 11, top - 5, 1); star(cx - 12, top + 17, 1); } else { star(cx - 6, top + 1, 1); }
}

// ---------------------------------------------------------------- THE KIT: one centre piece per event
// Shared parts (plinths, laurel, rays, wear, shine, number plates, star topper, rosette) are above
// and below; an event only adds its CENTRE PIECE here: a body drawn in a 22 x 20 box at (cx, top)
// with its number on it. EVENT_PIECE names which piece each Story event uses.
function carve(g, cells) { for (const [x, y] of cells) g.set(x, y, ' '); }
function mark(g, cells, ch) { for (const [x, y] of cells) if (g.get(x, y) !== ' ') g.set(x, y, ch); }
function ell(g, cx, cy, rx, ry, ch) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) g.set(x, y, ch);
  }
}
export const EVENT_PIECE = {
  'mud-monday': 'grass', 'banger-bash': 'banger', 'squalls-sprint': 'squalls', 'hilltop-hustle': 'hilltop',
  'sheep-stages': 'sheep', 'forest-fastlane': 'pine', 'folk-friday': 'folk', 'folk-sunday-cup': 'cloche',
  'club-cross-cup': 'rx', 'cheap-hatch-cup': 'hatch', 'supermini-series': 'supermini',
  'hot-hatch-trophy': 'chilli', 'saloon-series': 'tin', 'big-hatch-challenge': 'bags',
  'badge-sports-cup': 'badge', 'van-cup': 'mug' };
export const EVENT_NAMES = { 'mud-monday': 'MUD MONDAY · THE GOLDEN WELLY', 'banger-bash': 'BANGER BASH · THE SILENCER',
  'squalls-sprint': 'SQUALLS SPRINT · PEAK AND RAIN', 'hilltop-hustle': 'HILLTOP HUSTLE · THE WINDING ROAD',
  'sheep-stages': 'SHEEP STAGES · THE GOLDEN SHEEP', 'forest-fastlane': 'FOREST FAST LANE · THE PINE',
  'folk-friday': 'FOLK FRIDAY · THE DENTED PAN', 'folk-sunday-cup': 'FOLK SUNDAY · THE ROAST',
  'club-cross-cup': 'CLUB CROSS · THE MUD TYRE', 'cheap-hatch-cup': 'CHEAP HATCH · THE HATCHBACK',
  'supermini-series': 'SUPERMINI · TINY CAR, HUGE CUP', 'hot-hatch-trophy': 'HOT HATCH · THE CHILLI',
  'saloon-series': 'TIN-TOP · THE TIN CAN', 'big-hatch-challenge': 'BIG HATCH · THE SHOPPING',
  'badge-sports-cup': 'BADGE SPORTS · THE WINGED BADGE', 'van-cup': 'VAN CUP · THE MUG OF TEA' };

const pieceBody = {
  banger(g, cx, top, place) {
    // a straight exhaust box with a stub in and one tail pipe puffing smoke
    g.rect(cx - 6, top, 2, 4, 'N'); g.rect(cx + 3, top, 2, 4, 'N');   // hanger straps
    g.rect(cx - 17, top + 8, 7, 3, 'm');   // the pipe in
    g.rect(cx + 10, top + 8, 7, 3, 'm'); g.rect(cx + 16, top + 7, 3, 5, 'd');   // the tail pipe, flared
    spans(g, cx, top + 3, Array(14).fill({ l: -11, r: 10 }));
    shade(g, true);
    g.over(cx - 9, top + 4, 1, 12, 'd'); g.over(cx + 8, top + 4, 1, 12, 'd');
    for (const [x, y, r] of [[17, 4, 1.8], [19, 1, 2.4]]) ell(g, cx + x, top + y, r, r, 'T');
    digit(g, place, cx - 3, top + 5, 2);
  },
  sheep(g, cx, top, place) {
    for (const [x, y] of [[-7, 3], [0, 2], [7, 3], [-7, 9], [0, 9], [7, 9]]) ell(g, cx + x, top + y + 2, 5.6, 5.6, 'm');
    for (const x of [-7, -2, 3, 7]) g.rect(cx + x, top + 16, 2, 4, 'N');
    ell(g, cx + 12, top + 9, 3.4, 4, 'N'); g.rect(cx + 14, top + 5, 2, 3, 'N');
    shade(g, true);
    g.set(cx + 13, top + 8, 'w');
    digit(g, place, cx - 3, top + 3, 2);
  },
  pine(g, cx, top, place) {
    spans(g, cx, top, [2, 4, 6, 8, 10, 12, 8, 10, 12, 14, 16, 18, 12, 14, 16, 18, 20, 22, [4, 'N'], [4, 'N']]);
    shade(g, true);
    digit(g, place, cx - 3, top + 7, 2);
  },
  hilltop(g, cx, top, place) {
    const half = (r) => Math.round(11 * Math.pow((r + 1) / 20, 0.55));
    spans(g, cx, top, Array.from({ length: 20 }, (_, r) => ({ l: -half(r), r: half(r) - 1 })));
    shade(g, true);
    // the winding road: a dark, wide zig-zag above the number
    const bend = [[-1, 1], [-4, 3], [3, 5], [-5, 7], [3, 8], [-1, 9]];
    for (let i = 0; i + 1 < bend.length; i++) {
      const [x0, y0] = bend[i], [x1, y1] = bend[i + 1], steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let t = 0; t <= steps; t++) {
        const x = Math.round(x0 + ((x1 - x0) * t) / steps), y = Math.round(y0 + ((y1 - y0) * t) / steps);
        g.over(cx + x, top + y, 2, 1, 'N');
      }
    }
    digit(g, place, cx - 3, top + 10, 2);
  },
  cloche(g, cx, top, place) {
    spans(g, cx, top, [4, 4, ...Array.from({ length: 13 }, (_, i) => 2 * Math.round(10 * Math.sqrt(1 - ((14 - (i + 2)) / 12.5) ** 2))), 22, 24, 8, 8, 12]);
    shade(g, true);
    g.over(cx - 12, top + 16, 24, 1, 'd');
    digit(g, place, cx - 3, top + 4, 2);
  },
  hatch(g, cx, top, place) {
    spans(g, cx, top, [{ l: -6, r: 2 }, { l: -7, r: 4 }, { l: -8, r: 6 }, { l: -10, r: 9 }, { l: -11, r: 11 }, { l: -11, r: 11 }, { l: -11, r: 11 }]);
    g.over(cx - 6, top + 1, 12, 2, 'w'); g.over(cx - 1, top + 1, 1, 2, 'k');
    g.over(cx - 11, top + 4, 2, 1, 'r'); g.over(cx + 10, top + 4, 2, 1, 'y');
    spans(g, cx, top + 9, Array(11).fill(14));
    shade(g, true);
    for (const x of [-6, 6]) { ell(g, cx + x - 0.5, top + 6, 2.4, 2.4, 't'); g.set(cx + x - 1, top + 5, 'T'); }
    digit(g, place, cx - 3, top + 9, 2);
  },
  supermini(g, cx, top, place) {
    spans(g, cx, top, [6, 10, 12, 12, 12, 12, [22, 'd'], 20, 20, 20, 18, 18, 18, 16, 14, 12, 10, 4, 4, [12, 'b']]);
    g.over(cx - 3, top + 1, 6, 2, 'w'); g.over(cx, top + 1, 1, 2, 'k');
    shade(g, true);
    for (const x of [-5, 3]) g.rect(cx + x, top + 4, 3, 2, 't');
    g.over(cx - 11, top + 6, 22, 1, 'm');
    digit(g, place, cx - 3, top + 7, 2);
  },
  chilli(g, cx, top, place) {
    const P0 = [-4, 7], P1 = [-4, 24], P2 = [12, 13];
    for (let i = 0; i <= 80; i++) {
      const t = i / 80, u = 1 - t;
      const x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1];
      ell(g, cx + x, top + y, 6 - 4.8 * t, 6 - 4.8 * t, 'm');
    }
    shade(g, true);
    ell(g, cx - 4, top + 1.6, 7, 2.2, 'g'); g.rect(cx - 8, top, 5, 1, 'G');
    digit(g, place, cx - 7, top + 4, 2);
  },
  tin(g, cx, top, place) {
    spans(g, cx, top, [20, 18, 18, ...Array(14).fill(18), 18, 20, 20]);
    shade(g, true);
    g.over(cx - 9, top + 1, 18, 1, 'd'); g.over(cx - 9, top + 17, 18, 1, 'd');
    g.rect(cx - 4, top + 1, 8, 1, 'k');
    plate(g, place, cx - 5, top + 3);
  },
  bags(g, cx, top, place) {
    ring(g, cx - 5, top + 3.5, 3.5, 4, 1.3, 'N'); ring(g, cx + 3, top + 4, 4.5, 5, 1.3, 'N');
    spans(g, cx, top + 5, Array(15).fill({ l: -12, r: -1, ch: 'n' }));
    spans(g, cx, top + 6, [...Array(8).fill({ l: -4, r: 9 }), ...Array(6).fill({ l: -5, r: 10 }), { l: -5, r: 10 }].slice(0, 14));
    shade(g, true);
    digit(g, place, cx - 1, top + 8, 2);
  },
  badge(g, cx, top, place) {
    const rows = [[6, 18], [7, 17], [8, 15], [9, 13], [10, 12], [11, 11], [12, 10]];
    for (const [r, len] of rows) {
      g.rect(cx - len, top + r, len, 1, 'm'); g.rect(cx, top + r, len, 1, 'm');
      if (r % 2 === 0) { g.set(cx - len, top + r, ' '); g.set(cx + len - 1, top + r, ' '); }
    }
    ell(g, cx - 0.5, top + 9.5, 8.2, 8.2, 'm');
    shade(g, true);
    for (let y = top; y < top + 20; y++) for (let x = cx - 9; x < cx + 9; x++) {
      const d = Math.hypot(x - (cx - 0.5), y - (top + 9.5));
      if (d > 6.6 && d < 7.6) g.set(x, y, 'd');
    }
    digit(g, place, cx - 3, top + 5, 2);
  },
  mug(g, cx, top, place) {
    ring(g, cx + 8.5, top + 11, 5, 4.5, 2, 'm');
    spans(g, cx, top + 4, [{ l: -9, r: 8 }, ...Array(15).fill({ l: -8, r: 7 })]);
    shade(g, true);
    g.over(cx - 8, top + 5, 16, 1, 'N');
    digit(g, place, cx - 3, top + 7, 2);
  },
  squalls(g, cx, top, place) {
    bigBody.hill(g, cx, top, place);
    for (const [x, y, r] of [[-6, 2, 3.2], [-1, 0.5, 4], [5, 2, 3.4], [1, 3, 4]]) ell(g, cx + x, top + y, r + 1, r + 1, 'k');
    for (const [x, y, r] of [[-6, 2, 3.2], [-1, 0.5, 4], [5, 2, 3.4], [1, 3, 4]]) ell(g, cx + x, top + y, r, r, 'T');
    for (const [x, y] of [[-3, 0], [-2, 0], [3, 1], [4, 1]]) g.set(cx + x, top + y, 'p');
    for (const [x, y] of [[-8, 7], [-6, 9], [-9, 11], [8, 7], [6, 10], [9, 12], [-7, 13], [7, 14]]) g.rect(cx + x, top + y, 1, 2, 's');
  },
};
Object.assign(bigBody, pieceBody);
PAL.s = '#58c4f0';
// the centre pieces' own toppers and ears (default: the star topper and the 2nd-place rosette)
Object.assign(bigTop, {
  squalls(g, cx, top) { disc(g, cx + 11, top - 3, 3.2, 'y'); for (const [x, y] of [[-3, 0], [3, -1], [0, -3], [3, 3]]) g.set(cx + 11 + x * 2, top - 3 + y * 2, 'y'); },
  pine(g, cx, top) { pic(g, cx - 5, top - 7, star7, { '#': 'm' }); },
  mug(g, cx, top) { for (const x of [-3, 2]) for (let i = 0; i < 6; i++) g.set(cx + x + (i % 2) * 1, top - 1 - i, 'p'); },
  cloche(g, cx, top) { for (const x of [-4, 2, 7]) for (let i = 0; i < 5; i++) g.set(cx + x + (i % 2), top - 1 - i, 'p'); },
  chilli(g, cx, top) { pic(g, cx - 12, top - 6, star7, { '#': 'm' }); },
});
function rosette(g, cx) {
  // a whole rosette on the plinth front: a red disc with a yellow eye and two tails
  ell(g, cx + 9, g.h - 3.5, 1.9, 1.9, 'r'); g.set(cx + 9, g.h - 4, 'y');
  g.rect(cx + 8, g.h - 2, 1, 2, 'R'); g.rect(cx + 10, g.h - 2, 1, 2, 'R');
}
// wear for a 3rd: the same generic marks on every piece, plus its own damage
const pieceWear = {
  banger(g, cx, top) { mark(g, [[cx + 5, top + 12], [cx + 6, top + 12], [cx + 6, top + 13]], 'd'); g.rect(cx - 6, top + 14, 2, 2, 'k'); carve(g, [[cx + 14, top + 16], [cx + 14, top + 17]]); mark(g, [[cx - 10, top + 9]], 'R'); },
  sheep(g, cx, top) { mark(g, [[cx - 8, top + 12], [cx - 7, top + 13], [cx + 5, top + 14], [cx + 6, top + 14]], 'n'); carve(g, [[cx + 7, top + 19], [cx + 7, top + 18]]); },
  pine(g, cx, top) { carve(g, [[cx - 1, top], [cx, top]]); mark(g, [[cx + 5, top + 12], [cx + 6, top + 13], [cx + 7, top + 14]], 'k'); },
  hilltop(g, cx, top) { mark(g, [[cx - 5, top + 3], [cx - 5, top + 4], [cx - 4, top + 5]], 'k'); g.rect(cx + 6, top + 16, 2, 1, 'k'); },
  cloche(g, cx, top) { carve(g, [[cx - 2, top], [cx - 1, top]]); mark(g, [[cx + 6, top + 6], [cx + 7, top + 7], [cx + 7, top + 8], [cx - 8, top + 12], [cx - 8, top + 13]], 'd'); },
  hatch(g, cx, top) { mark(g, [[cx - 2, top + 1], [cx - 1, top + 2]], 'k'); mark(g, [[cx + 7, top + 5], [cx + 8, top + 5], [cx + 9, top + 6]], 'R'); g.set(cx - 6, top + 7, 'k'); },
  supermini(g, cx, top) { carve(g, [[cx + 2, top + 3], [cx + 3, top + 3], [cx + 2, top + 4], [cx + 3, top + 4]]); mark(g, [[cx + 7, top + 7], [cx + 8, top + 8]], 'd'); },
  chilli(g, cx, top) { mark(g, [[cx + 7, top + 16], [cx + 8, top + 15], [cx - 9, top + 10], [cx - 9, top + 11]], 'd'); carve(g, [[cx - 8, top], [cx - 7, top]]); },
  tin(g, cx, top) { mark(g, [[cx + 8, top + 2], [cx + 7, top + 3], [cx + 8, top + 4], [cx - 9, top + 18], [cx - 8, top + 18]], 'R'); mark(g, [[cx + 6, top + 14], [cx + 7, top + 15]], 'd'); },
  bags(g, cx, top) { mark(g, [[cx + 7, top + 10], [cx + 8, top + 11], [cx + 7, top + 12], [cx + 8, top + 13]], 'k'); mark(g, [[cx - 9, top + 12], [cx - 8, top + 13]], 'N'); },
  badge(g, cx, top) { carve(g, [[cx - 18, top + 6], [cx - 17, top + 6], [cx - 17, top + 7], [cx - 16, top + 7]]); mark(g, [[cx + 5, top + 4], [cx + 6, top + 5]], 'd'); },
  mug(g, cx, top) { carve(g, [[cx + 5, top + 4], [cx + 6, top + 4]]); mark(g, [[cx + 5, top + 8], [cx + 5, top + 9], [cx + 6, top + 10], [cx + 6, top + 11]], 'k'); mark(g, [[cx - 7, top + 16], [cx - 6, top + 17]], 'N'); },
  squalls(g, cx, top) { carve(g, [[cx + 9, top + 14], [cx + 10, top + 15]]); mark(g, [[cx + 3, top + 12], [cx + 4, top + 13]], 'k'); },
};
function wearBig(g, kind, cx, top) {
  (bigWear[kind] || pieceWear[kind] || (() => {}))(g, cx, top);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.get(x, y) === 'h') g.set(x, y, 'm');
  for (const [x, y] of [[cx + 5, top + 5], [cx + 6, top + 6], [cx + 7, top + 7], [cx - 8, top + 15], [cx - 7, top + 15], [cx - 7, top + 16]]) if (g.get(x, y) === 'm') g.set(x, y, 'd');
  const py = g.h - 4;
  carve(g, [[cx + 8, py], [cx + 9, py], [cx + 9, py + 1]]);
  mark(g, [[cx + 7, py], [cx + 7, py + 1], [cx + 8, py + 1]], 'k');
  g.set(cx - 7, py + 2, 'k');
}
const bigWear = {
  grass(g, cx, top) {
    mark(g, [[cx + 5, top + 14], [cx + 5, top + 15], [cx + 6, top + 16]], 'k');
    g.rect(cx + 6, top + 14, 4, 3, 'p'); mark(g, [[cx + 6, top + 14], [cx + 9, top + 14], [cx + 6, top + 16], [cx + 9, top + 16]], 'k');
  },
  hill(g, cx, top) {
    mark(g, [[cx + 3, top + 4], [cx + 3, top + 5], [cx + 4, top + 6], [cx + 4, top + 7], [cx + 5, top + 8], [cx + 5, top + 9]], 'k');
    carve(g, [[cx, top - 1], [cx - 1, top - 1]]);
  },
  rally(g, cx, top) {
    carve(g, [[cx + 9, top], [cx + 8, top], [cx + 9, top + 1], [cx + 9, top + 2]]);
    g.rect(cx + 6, top + 17, 2, 2, 'k'); mark(g, [[cx + 5, top + 17], [cx + 5, top + 18], [cx + 8, top + 17], [cx + 6, top + 19]], 'R');
  },
  rx(g, cx, top) {
    for (let y = top; y < top + 20; y++) for (let x = cx - 11; x < cx + 11; x++) if (g.get(x, y) === 'T') g.set(x, y, 't');
    g.rect(cx - 9, top + 12, 2, 2, 'p'); g.set(cx - 9, top + 12, 'k'); g.set(cx - 8, top + 13, 'k');
  },
  folk(g, cx, top) {
    carve(g, [[cx + 4, top], [cx + 5, top], [cx + 5, top + 1]]);
    mark(g, [[cx + 5, top + 8], [cx + 6, top + 8], [cx + 6, top + 9], [cx + 5, top + 14], [cx + 6, top + 14]], 'd'); g.rect(cx + 4, top + 16, 2, 2, 'k');
  },
  circuit(g, cx, top) {
    for (let y = top + 13; y <= top + 17; y++) for (let x = cx + 7; x >= cx - 7; x--) {
      if (g.get(x, y) !== ' ') g.set(x + 1, y, g.get(x, y));
      g.set(x, y, ' ');
    }
  },
  street(g, cx, top) {
    for (let x = cx - 9; x <= cx + 9; x++) for (const dy of [14, 15]) if (g.get(x, top + dy) !== ' ' && (x + dy) % 3 !== 0) g.set(x, top + dy, 'k');
    carve(g, [[cx - 3, top - 1], [cx - 2, top - 1]]);
  },
};
// 1st: polished as anything: broad bright bands and a hard white streak down the lit side
function shineBig(g, cx, top) {
  for (let y = top - 9; y < g.h - 9; y++) {
    let x = 0;
    while (x < g.w) {
      const ch = g.get(x, y);
      if (ch !== 'm' && ch !== 'h') { x++; continue; }
      let end = x;
      while (g.get(end + 1, y) === 'm' || g.get(end + 1, y) === 'h') end++;
      const len = end - x + 1;
      if (len >= 4) {
        g.set(x, y, 'h'); g.set(x + 1, y, 'h');
        if (len >= 7 && (y + 2) % 5 < 3) g.set(x + 2, y, 'w');
        if (len >= 7 && (y + 2) % 5 < 2) g.set(x + 3, y, 'w');
        if (len >= 9) g.set(end - 2, y, 'h');
      }
      x = end + 1;
    }
  }
}

// ---------------------------------------------------------------- one trophy
/**
 * Draws one trophy.
 * @param {string} kind an event kind of KINDS
 * @param {number} place 1, 2 or 3
 * @param {'big'|'small'} size which size
 * @returns {string[]} the rows, a letter a pixel (m h d are the place's metal)
 */
export function trophy(kind, place, size) {
  const S = SIZES[size], g = new Grid(S.w, S.h), cx = S.cx, big = size === 'big';
  if (big) {
    const top = S.h - BIG_PLINTH_H[place] - 20;
    if (place === 1) rays(g, cx, top + 9);
    layer(g, (t) => bigPlinth(t, cx, place));
    if (place < 3) layer(g, (t) => bigWreath(t, cx, place, WREATH[kind] || 13, S.h - BIG_PLINTH_H[place]));
    if (place < 3 && bigEars[kind]) layer(g, (t) => bigEars[kind](t, cx, top, place));
    if (place === 1) layer(g, (t) => (bigTop[kind] || bigTop.circuit)(t, cx, top));
    layer(g, (t) => bigBody[kind](t, cx, top, place));
    if (place === 2 && !bigEars[kind]) layer(g, (t) => rosette(t, cx, place));
    if (place === 3) wearBig(g, kind, cx, top);
    if (place === 1) { shineBig(g, cx, top); glint(g, cx, top, 'big'); }
    if (place === 2) { g.set(cx - 12, top + 1, 'w'); g.set(cx - 13, top + 1, 'w'); g.set(cx - 12, top, 'w'); g.set(cx - 12, top + 2, 'w'); }
  } else {
    const top = S.h - 2 - 7;
    layer(g, (t) => smallPlinth(t, cx, place));
    if (place < 3) layer(g, (t) => smallWreath(t, cx, place));
    if (place < 3) layer(g, (t) => smallEars[kind](t, cx, top, place));
    if (place === 1) layer(g, (t) => smallTop[kind](t, cx, top));
    layer(g, (t) => smallBody[kind](t, cx, top, place));
    if (place === 1) glint(g, cx, top, 'small');
    if (place === 3) { for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.get(x, y) === 'h') g.set(x, y, 'm'); g.set(cx + 3, top + 2, 'd'); }
  }
  return g.rows();
}

/**
 * One EVENT's trophy: its centre piece in the shared kit; the small one is the simple cup.
 * @param {string} id a Story event id of EVENT_PIECE
 * @param {number} place 1, 2 or 3
 * @param {'big'|'small'} size which size
 * @returns {string[]} the rows
 */
export function eventTrophy(id, place, size) {
  return size === 'small' ? trophy('circuit', place, 'small') : trophy(EVENT_PIECE[id], place, 'big');
}

// ---------------------------------------------------------------- THE DIAMOND (one per event)
// The event's own gold centre piece BIG (its 1st's silhouette doubled, outlined, two-tone) with
// ONE BIG CUT GEM that is part of it (the gem bursts from the welly, is the sheep's fleece, the
// tyre's hub, takes the tea's place in the mug ...), on a gold three-step plinth with ice trim,
// in a gold laurel under a crown, with long white and short rainbow rays, a halo and sparkles.
// The gem is computed: table, a crown of 5 facets, a girdle, a pavilion of 5 triangles to the
// culet and a row of short triangles under the girdle, each a flat polygon of ice at 12-55 %,
// neighbours differing, light upper left, deeper blue lower right. THREE layers: base (rays,
// halo, laurel, plinth, words, crown, sparkles), inside (the gold piece) and glass (gem and
// facets, drawn over both).
export const DIAMOND_IDS = Object.keys(EVENT_PIECE);
export const TIMED_IDS = ['squalls-sprint', 'hilltop-hustle', 'sheep-stages', 'forest-fastlane'];
export const DIAMOND_SIZE = { w: 64, h: 76, cx: 32, scale: 3 };
PAL.u = 'rgba(240,252,255,0.80)'; PAL.v = 'rgba(255,255,255,0.46)'; PAL.z = 'rgba(205,240,255,0.66)';
PAL.l = 'rgba(190,232,255,0.36)'; PAL.q = 'rgba(150,222,255,0.46)'; PAL.e = 'rgba(120,208,250,0.62)';
PAL.a = 'rgba(90,182,242,0.52)'; PAL.j = 'rgba(70,162,236,0.76)'; PAL.I = '#c9f1ff';
export const GLASS_TONES = ['u', 'z', 'v', 'l', 'q', 'e', 'a', 'j'];
PAL.E = 'rgba(255,255,255,0.95)'; PAL.W = '#ffffff'; PAL.x = '#6fc6f2';
PAL.U = 'rgba(111,198,242,0.10)'; PAL.X = 'rgba(111,198,242,0.17)'; PAL.Z = 'rgba(111,198,242,0.25)';
PAL.L = 'rgba(255,194,230,0.35)'; PAL.O = 'rgba(166,255,214,0.35)';
PAL.P = '#ffc2e6'; PAL.V = '#c7a6ff'; PAL.C = '#8ef0ff'; PAL.M = '#a6ffd6'; PAL.Y = '#ffe9a0';
export const FIRE = ['P', 'V', 'C', 'M', 'Y'];
const LETTERS = {
  L: ['#..', '#..', '#..', '#..', '###'], A: ['.#.', '#.#', '###', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  O: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  0: ['###', '#.#', '#.#', '#.#', '###'], '%': ['#.#', '..#', '.#.', '#..', '#.#'],
  C: ['###', '#..', '#..', '#..', '###'], E: ['###', '#..', '###', '#..', '###'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'] };
function words(g, text, x, y, ch) {
  [...text].forEach((c, n) => {
    if (c === ' ') return;
    LETTERS[c].forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') g.set(x + n * 4 + i, y + j, ch); }));
  });
}
function polyFill(g, pts, ch) {
  const ys = pts.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], py = y + 0.5;
      if ((y0 <= py && y1 > py) || (y1 <= py && y0 > py)) xs.push(x0 + ((py - y0) / (y1 - y0)) * (x1 - x0));
    }
    xs.sort((m, n) => m - n);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.5); x < xs[k + 1] - 0.5 + 1e-9; x++) g.set(x, y, ch);
  }
}
function line(g, x0, y0, x1, y1, ch) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) g.set(Math.floor(x0 + ((x1 - x0) * i) / steps), Math.floor(y0 + ((y1 - y0) * i) / steps), ch);
}
// the cut gem of width w, table row y0, centred on cx, into the glass layer
function gemAt(g, cx, y0, w) {
  const k = w / 44, T = [-11, -3.67, 3.67, 11].map((d) => [cx + d * k, y0]);
  const G = [-22, -13.2, -4.4, 4.4, 13.2, 22].map((d) => [cx + d * k, y0 + 9 * k]), C = [cx, y0 + 38 * k];
  const A = [0, 1, 2, 3, 4].map((i) => [(G[i][0] + G[i + 1][0]) / 2, y0 + 15 * k]);
  const crown = [[T[0], G[0], G[1]], [T[0], T[1], G[2], G[1]], [T[1], T[2], G[3], G[2]], [T[2], T[3], G[4], G[3]], [T[3], G[5], G[4]]];
  const facets = [...crown, ...[0, 1, 2, 3, 4].map((i) => [G[i], G[i + 1], C]), ...[0, 1, 2, 3, 4].map((i) => [G[i], G[i + 1], A[i]])];
  const tones = [];
  const shares = (p, q) => p.filter((u) => q.some((v) => v[0] === u[0] && v[1] === u[1])).length >= 2;
  facets.forEach((poly, n) => {
    const mx = poly.reduce((t, p) => t + p[0], 0) / poly.length, my = poly.reduce((t, p) => t + p[1], 0) / poly.length;
    let tone = Math.max(0, Math.min(7, Math.round(((((mx - cx) / (22 * k)) + ((my - y0) / (38 * k))) / 2 + 0.5) * 7 + (n % 2 ? 1 : -1))));
    const taken = facets.slice(0, n).map((q, m) => (shares(poly, q) ? tones[m] : -1));
    while (taken.includes(tone)) tone = (tone + 1) % 8;
    tones.push(tone);
  });
  facets.forEach((poly, n) => polyFill(g, poly, GLASS_TONES[tones[n]]));
  polyFill(g, facets[11], 'L'); polyFill(g, facets[13], 'O');
  g.rect(Math.round(T[0][0]) + 1, y0, Math.max(4, Math.round(22 * k) - 1), Math.max(1, Math.round(2 * k)), 'u');
  for (const poly of facets) for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    line(g, p[0], p[1], q[0], q[1], 'E');
  }
  if (k >= 0.55) {
    [[T[1], G[2], 'P'], [T[2], G[3], 'Y'], [G[1], C, 'M'], [G[3], C, 'C'], [G[4], C, 'P']].forEach(([p, q, ch], n) => {
      line(g, p[0] + (n % 2 ? 1 : -1), p[1], q[0] + (n % 2 ? 1 : -1), q[1], ch);
    });
  }
  line(g, T[0][0], y0, T[3][0], y0, 'W');
  line(g, T[0][0], y0, G[0][0], y0 + 9 * k, 'W'); line(g, G[0][0], y0 + 9 * k, C[0], C[1], 'W');
  line(g, T[3][0], y0, G[5][0], y0 + 9 * k, 'x'); line(g, G[5][0], y0 + 9 * k, C[0], C[1], 'x');
  line(g, G[0][0], y0 + 9 * k, G[5][0], y0 + 9 * k, 'E');
}
// a tiny cut diamond (rain, puffs, the kitchen's sparkle) of radius r
function miniGem(g, x, y, r) {
  for (let j = -r; j <= r; j++) {
    const half = r - Math.abs(j);
    for (let i = -half; i <= half; i++) g.set(x + i, y + j, i === -half || i === half || Math.abs(j) === r ? 'W' : (i + j) % 2 ? 'z' : 'u');
  }
}
// ---- the sixteen centre pieces, drawn at 34 to 40 px at the 1-pixel grain (not doubled): each
// into the inside layer (gold, outlined, two-tone), the gem and the glass parts into the glass layer
// the plinth words in one place (the owner is still deciding what counts as last)
export const DIAMOND_WORDS = { grid: 'BACK TO 1ST', timed: '10% CLEAR' };
PAL.S = 'rgba(255,255,255,0.75)'; PAL.F = 'rgba(223,246,255,0.70)'; PAL.H = 'rgba(255,255,255,0.62)';
PAL.J = 'rgba(223,246,255,0.60)'; PAL.K = 'rgba(169,228,255,0.64)'; PAL.Q = 'rgba(169,228,255,0.68)'; PAL.A = 'rgba(111,198,242,0.62)';
// glass over gold is whiter: each tone's heavier twin (60 to 75 %)
const HEAVY = { z: 'F', v: 'H', l: 'J', q: 'K', e: 'Q', a: 'A', j: 'S' };
const goldLayer = (inside, draw) => layer(inside, (t) => { draw(t); });
const gem2 = (t, ch, f) => { for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (f(x, y)) t.set(x, y, ch); };
const inDisc = (cx, cy, r) => (x, y) => (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r;
// the glass of a silhouette (non-space cells of src), facets radiating from (cx, cy) round a bright table
function radiate(g, src, cx, cy, step, tableRx, tableRy) {
  const idOf = (x, y) => (src.get(x, y) === ' ' ? undefined : Math.floor(Math.atan2(y - cy, x - cx) / step));
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const id = idOf(x, y);
    if (id === undefined) continue;
    let ch = GLASS_TONES[((id % 8) + 8) % 8];
    const right = idOf(x + 1, y), down = idOf(x, y + 1);
    if ((right !== undefined && right !== id) || (down !== undefined && down !== id)) ch = (x * 5 + y) % 6 === 0 ? FIRE[(x + y) % 5] : 'E';
    if (((x + 0.5 - cx) / tableRx) ** 2 + ((y + 0.5 - cy) / tableRy) ** 2 <= 1) ch = ((x + 0.5 - cx) / tableRx) ** 2 + ((y + 0.5 - cy) / tableRy) ** 2 > 0.75 ? 'E' : 'u';
    if (idOf(x - 1, y) === undefined || idOf(x, y - 1) === undefined) ch = 'W';
    else if (right === undefined || down === undefined) ch = 'x';
    g.set(x, y, ch);
  }
}
const steam = (g, x, y, h, ch) => { for (let j = 0; j < h; j++) { g.set(x + (Math.floor(j / 2) % 2), y - j, ch); g.set(x + 1 + (Math.floor(j / 2) % 2), y - j, ch); } };
const flame = (g, x, y, h, ch) => { for (let j = 0; j < h; j++) { const w = j < h / 4 ? 1 : j < (3 * h) / 4 ? 3 : 2; for (let i = 0; i < w; i++) g.set(x + i - 1, y - j, ch); } };
const PIECES = {
  'mud-monday'(inside, glass) {
    goldLayer(inside, (t) => {
      t.rect(20, 22, 16, 24, 'm'); t.rect(18, 22, 20, 4, 'm');
      for (let y = 44; y <= 59; y++) t.rect(20, y, Math.min(33, 16 + (y - 43) * 2.4), 1, 'm');
      ell(t, 50, 55, 4, 4, 'm'); t.rect(20, 58, 33, 4, 'N');
      shade(t, true);
      t.rect(20, 32, 16, 4, 'd'); t.rect(28, 31, 4, 6, 'h'); t.rect(29, 33, 2, 2, 'k');   // strap and buckle
      t.rect(18, 22, 20, 1, 'h');
      for (let x = 21; x < 53; x += 3) t.set(x, 61, 'k');   // tread
      for (let x = 22; x < 52; x += 6) t.rect(x, 59, 2, 2, 'd');
      for (const [x, y, r] of [[44, 53, 2.2], [38, 56, 1.5], [49, 50, 1.4]]) ell(t, x, y, r, r, 'N');   // mud splash
      t.set(22, 40, 'h'); t.rect(22, 38, 1, 5, 'h');
    });
    gemAt(glass, 27, 9, 28);
  },
  'banger-bash'(inside, glass) {
    goldLayer(inside, (t) => {
      t.rect(13, 28, 6, 26, 'm'); t.rect(46, 28, 6, 26, 'm');   // end caps
      t.rect(21, 22, 3, 8, 'N'); t.rect(41, 22, 3, 8, 'N');   // hanger straps
      t.rect(3, 38, 11, 6, 'm'); t.rect(52, 38, 8, 6, 'm'); t.rect(57, 35, 5, 12, 'd');   // pipes, flared tail
      shade(t, true);
      t.rect(21, 52, 23, 2, 'd'); t.rect(21, 28, 23, 2, 'h');
      t.rect(15, 34, 2, 14, 'h'); t.rect(49, 34, 2, 14, 'd');
      for (const x of [16, 49]) { t.set(x, 31, 'k'); t.set(x, 51, 'k'); }
    });
    gemAt(glass, 32, 27, 34);
    for (const [x, y, r] of [[59, 30, 2], [60, 22, 3], [58, 12, 2]]) miniGem(glass, x, y, r);
  },
  'squalls-sprint'(inside, glass) {
    goldLayer(inside, (t) => {
      for (let y = 26; y <= 61; y++) { const h = 1 + (y - 26) * 0.66; t.rect(Math.round(32 - h), y, Math.round(2 * h), 1, 'm'); }
      shade(t, true);
      line(t, 26, 38, 20, 50, 'd'); line(t, 27, 38, 21, 50, 'd'); line(t, 38, 44, 45, 56, 'd'); line(t, 30, 52, 36, 59, 'd');
      t.rect(29, 28, 3, 3, 'w');
    });
    // the rain cloud above the gem's left shoulder, its rain in diamonds
    layer(inside, (t) => { for (const [x, y, r] of [[8, 17, 5], [14, 13, 6], [20, 17, 5], [14, 18, 6]]) ell(t, x, y, r, r - 1, 'T'); });
    gemAt(glass, 33, 13, 24);
    for (const [x, y] of [[6, 26], [11, 31], [17, 27], [9, 38], [15, 43], [50, 30], [55, 39], [48, 48], [44, 38]]) miniGem(glass, x, y, 2);
  },
  'hilltop-hustle'(inside, glass) {
    const half = (y) => Math.round(25 * Math.sqrt(Math.max(0, 1 - ((61 - y) / 37) ** 2)));
    goldLayer(inside, (t) => {
      for (let y = 25; y <= 61; y++) t.rect(32 - half(y), y, 2 * half(y), 1, 'm');
      shade(t, true);
      const bend = [[32, 60], [18, 54], [42, 48], [20, 42], [40, 36], [26, 31], [32, 27]];
      for (let i = 0; i + 1 < bend.length; i++) {
        const [x0, y0] = bend[i], [x1, y1] = bend[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + ((x1 - x0) * k) / n), y = Math.round(y0 + ((y1 - y0) * k) / n);
          t.rect(x - 1, y, 3, 1, 'I'); if (k % 3 === 0) t.set(x, y, 'W');
        }
      }
      for (const [x, y] of [[14, 56], [50, 54], [22, 46], [46, 44]]) t.rect(x, y, 3, 1, 'd');
    });
    gemAt(glass, 32, 11, 28);
  },
  'sheep-stages'(inside, glass) {
    // the fleece: a cloud outline of eight round bumps, cut into irregular triangles and kites
    const wool = new Grid(64, 76);
    const bumps = [];
    for (let k = 0; k < 8; k++) { const ang = (k / 8) * Math.PI * 2 + 0.2; bumps.push([29 + Math.cos(ang) * 17, 37 + Math.sin(ang) * 9.5, 7]); }
    for (const [x, y, r] of bumps) gem2(wool, 'm', inDisc(x, y, r));
    gem2(wool, 'm', (x, y) => ((x + 0.5 - 29) / 18) ** 2 + ((y + 0.5 - 37) / 10) ** 2 <= 1);
    // irregular triangles: a jittered lattice, each cell split into two
    const px = (i, j) => [4 + i * 9 + ((i * 7 + j * 3) % 4) - 2, 22 + j * 8 + ((i * 5 + j * 11) % 4) - 2];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
      const p00 = px(i, j), p10 = px(i + 1, j), p11 = px(i + 1, j + 1), p01 = px(i, j + 1);
      const tris = (i + j) % 2 ? [[p00, p10, p01], [p10, p11, p01]] : [[p00, p10, p11], [p00, p11, p01]];
      tris.forEach((tri, k) => {
        const my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, mx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
        const t = Math.max(0, Math.min(7, Math.round((((mx - 4) / 54) * 0.35 + ((my - 22) / 26) * 0.65) * 7 + (k ? 1 : -1) + ((i * 3 + j) % 3) - 1)));
        const part = new Grid(64, 76);
        polyFill(part, tri, GLASS_TONES[Math.min(7, my > 41 ? Math.max(t, 5) : t)]);
        for (let y = 0; y < 76; y++) for (let x = 0; x < 64; x++) if (part.get(x, y) !== ' ' && wool.get(x, y) !== ' ') glass.set(x, y, part.get(x, y));
        for (let e = 0; e < 3; e++) {
          const a2 = tri[e], b2 = tri[(e + 1) % 3], edge = new Grid(64, 76);
          line(edge, a2[0], a2[1], b2[0], b2[1], 'E');
          for (let y = 0; y < 76; y++) for (let x = 0; x < 64; x++) if (edge.get(x, y) !== ' ' && wool.get(x, y) !== ' ') glass.set(x, y, 'E');
        }
      });
    }
    for (let y = 0; y < 76; y++) for (let x = 0; x < 64; x++) {
      if (wool.get(x, y) === ' ') continue;
      const rim = wool.get(x - 1, y) === ' ' || wool.get(x, y - 1) === ' ' || wool.get(x + 1, y) === ' ' || wool.get(x, y + 1) === ' ';
      if (rim) glass.set(x, y, 'W');
    }
    for (const [x, y] of [[12, 30], [27, 44], [45, 32]]) glass.set(x, y, FIRE[(x >> 2) % 5]);
    // four thin gold legs with dark hooves, the far two darker; a smaller head in front, lower right
    for (const [x, tone] of [[18, 'd'], [34, 'd'], [13, 'm'], [40, 'm']]) layer(glass, (t) => { t.rect(x, 46, 3, 15, tone); t.rect(x, 59, 3, 2, 'k'); if (tone === 'm') t.rect(x, 46, 1, 13, 'h'); });
    layer(glass, (t) => {
      ell(t, 53, 47, 6, 5, 'm'); t.rect(55, 46, 9, 5, 'm'); t.rect(60, 47, 3, 3, 'd');
      ell(t, 49, 44, 2, 4, 'd');
      t.rect(49, 40, 4, 3, 'u'); t.rect(50, 39, 2, 1, 'W');
      t.rect(47, 44, 1, 6, 'h'); t.set(55, 44, 'k'); t.set(56, 44, 'k');
    });
  },
  'forest-fastlane'(inside, glass) {
    const tiers = [[32, 12, 22, 42, 30], [32, 22, 15, 49, 43], [32, 34, 8, 56, 56]];
    tiers.forEach(([ax, ay, l, r, by], n) => {
      const m = (l + r) / 2;
      const f = [[[ax, ay], [l, by], [m - 3, by]], [[ax, ay], [m - 3, by], [m + 3, by]], [[ax, ay], [m + 3, by], [r, by]]];
      f.forEach((poly, k) => polyFill(glass, poly, GLASS_TONES[(n * 2 + k * 3 + 1) % 8]));
      for (const poly of f) for (let i = 0; i < 3; i++) line(glass, poly[i][0], poly[i][1], poly[(i + 1) % 3][0], poly[(i + 1) % 3][1], 'E');
      line(glass, ax, ay, l - 2, by + 2, 'W'); line(glass, ax, ay, r + 2, by + 2, 'x');
      polyFill(glass, [[l - 2, by + 2], [l, by], [m - 8, by]], GLASS_TONES[(n + 4) % 8]); polyFill(glass, [[r + 2, by + 2], [r, by], [m + 8, by]], GLASS_TONES[(n + 6) % 8]);
      line(glass, l - 2, by + 2, m - 8, by, 'W'); line(glass, m - 8, by, m, by + 3, 'W'); line(glass, m, by + 3, m + 8, by, 'x'); line(glass, m + 8, by, r + 2, by + 2, 'x');
      line(glass, m - 2, by - 1, m - 6, by - 6, FIRE[n]); line(glass, m + 4, by - 1, m + 7, by - 6, FIRE[n + 2]);
    });
    goldLayer(inside, (t) => {
      t.rect(29, 56, 6, 6, 'N');
      ['....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.'].forEach((row, j) => [...row].forEach((c2, i) => { if (c2 === '#') t.set(27 + i, 4 + j, i < 4 ? 'h' : 'm'); }));
    });
  },
  'folk-friday'(inside, glass) {
    goldLayer(inside, (t) => {
      for (let y = 34; y <= 60; y++) { const k = y > 54 ? (y - 54) : 0; t.rect(12 + k, y, 32 - 2 * k, 1, 'm'); }
      t.rect(43, 38, 17, 6, 'N'); t.rect(58, 39, 3, 4, 'k');
      shade(t, true);
      t.rect(12, 34, 32, 2, 'h'); t.rect(14, 38, 2, 16, 'h'); t.rect(42, 38, 2, 16, 'd');
      for (const x of [45, 49]) t.set(x, 40, 'k');
      ell(t, 20, 49, 3, 2, 'd'); t.set(19, 49, 'k');   // the dent
      t.rect(46, 38, 12, 1, 'h');
    });
    gemAt(glass, 28, 13, 26);
    for (const x of [18, 24, 30, 36]) steam(glass, x, 10, 7, FIRE[(x >> 1) % 5]);
  },
  'folk-sunday-cup'(inside, glass) {
    goldLayer(inside, (t) => {
      ell(t, 31.5, 57, 28, 3, 'm'); t.rect(26, 59, 12, 3, 'm'); t.rect(18, 61, 28, 1, 'm');
      shade(t, true);
      t.rect(5, 56, 54, 1, 'h'); t.rect(26, 60, 12, 1, 'd');
    });
    // the lid: a dome with a rim and a round knob, tilted, held just above the gem
    layer(inside, (t) => {
      const ang = -0.22, ox = 32, oy = 20;
      const put = (x, y, ch) => {
        const dx = x - ox, dy = y - oy;
        t.set(Math.round(ox + dx * Math.cos(ang) - dy * Math.sin(ang)), Math.round(oy + dx * Math.sin(ang) + dy * Math.cos(ang)), ch);
      };
      for (let y = 9; y <= 20; y++) {
        const h = Math.round(15 * Math.sqrt(Math.max(0, 1 - ((20 - y) / 11.5) ** 2)));
        for (let x = 32 - h; x < 32 + h; x++) { put(x, y, 'm'); put(x + 0.5, y, 'm'); }
      }
      for (let x = 14; x < 50; x++) { put(x, 20, 'm'); put(x, 21, 'd'); }
      for (let y = 4; y <= 8; y++) for (let x = 29; x <= 34; x++) put(x, y, 'm');
      for (let x = 22; x < 29; x++) put(x, 12, 'h');
    });
    gemAt(glass, 32, 29, 28);
    for (const x of [22, 31, 40]) steam(glass, x, 27, 8, FIRE[(x >> 1) % 5]);
  },
  'club-cross-cup'(inside, glass) {
    goldLayer(inside, (t) => {
      gem2(t, 'T', inDisc(32, 41, 20.5)); gem2(t, 'T', inDisc(32, 41, 15));
      shade(t, true);
      gem2(t, 'm', (x, y) => ((x + 0.5 - 32) ** 2 + (y + 0.5 - 41) ** 2) <= 14 * 14 && ((x + 0.5 - 32) ** 2 + (y + 0.5 - 41) ** 2) > 11.6 * 11.6);
      gem2(t, 't', inDisc(32, 41, 11.6));
      for (let a = 0; a < 40; a++) { const ang = (a / 40) * Math.PI * 2; t.set(Math.round(32 + Math.cos(ang) * 19.5), Math.round(41 + Math.sin(ang) * 19.5), a % 2 ? 'k' : 'T'); }
      for (const [x, y, r] of [[18, 54, 2.5], [22, 58, 1.6], [14, 49, 1.4], [46, 56, 2]]) ell(t, x, y, r, r, 'N');
      for (let y = 29; y <= 53; y++) for (let x = 20; x <= 44; x++) if (((x + 0.5 - 32) ** 2 + (y + 0.5 - 41) ** 2) > 14 * 14 && ((x + 0.5 - 32) ** 2 + (y + 0.5 - 41) ** 2) <= 15 * 15 && t.get(x, y) === 'T') t.set(x, y, 'k');
    });
    gemAt(glass, 32, 30, 22);
  },
  'cheap-hatch-cup'(inside, glass) {
    goldLayer(inside, (t) => {
      polyFill(t, [[8, 56], [8, 49], [13, 46], [20, 42], [36, 42], [44, 47], [54, 50], [57, 56]], 'm');
      shade(t, true);
      polyFill(t, [[17, 46], [21, 43.5], [34, 43.5], [41, 48], [17, 48]], 'I');
      line(t, 29, 44, 29, 55, 'd'); line(t, 14, 49, 55, 50, 'h'); t.rect(9, 51, 3, 2, 'r'); t.rect(54, 51, 3, 2, 'y');
      for (const x of [16, 47]) { gem2(t, 'k', inDisc(x, 57, 5.5)); gem2(t, 'T', inDisc(x, 57, 3.6)); t.set(x, 57, 'w'); }
      t.rect(22, 52, 4, 1, 'k'); t.rect(34, 52, 4, 1, 'k');
    });
    line(inside, 21, 34, 15, 46, 'N'); line(inside, 22, 34, 16, 46, 'N'); line(inside, 36, 34, 42, 46, 'N'); line(inside, 35, 34, 41, 46, 'N');
    gemAt(glass, 28, 20, 24);
  },
  'supermini-series'(inside, glass) {
    goldLayer(inside, (t) => {
      for (let y = 40; y <= 54; y++) { const q = (y - 40) / 14, h = Math.round(22 - 8 * q * q * q); t.rect(32 - h, y, 2 * h, 1, 'm'); }
      t.rect(28, 54, 8, 4, 'm'); t.rect(20, 58, 24, 3, 'm');
      ring(t, 8.5, 45, 5, 6, 2, 'm'); ring(t, 55.5, 45, 5, 6, 2, 'm');
      shade(t, true);
      t.rect(12, 40, 40, 2, 'h'); t.rect(20, 60, 24, 1, 'h'); t.rect(28, 57, 8, 1, 'd');
    });
    // the tiny gold car stands on the gem's table, under the crown
    goldLayer(inside, (t) => {
      polyFill(t, [[25, 14], [28, 10], [36, 10], [39, 14], [40, 15], [24, 15]], 'm'); shade(t, false);
      t.rect(29, 11, 6, 2, 'I'); gem2(t, 'k', inDisc(28, 16, 2.4)); gem2(t, 'k', inDisc(36, 16, 2.4)); t.set(28, 16, 'w'); t.set(36, 16, 'w');
    });
    gemAt(glass, 32, 16, 32);
  },
  'hot-hatch-trophy'(inside, glass) {
    const body = new Grid(64, 76);
    const P0 = [23, 26], P1 = [21, 66], P2 = [58, 42];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120, u = 1 - t;
      const x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1];
      gem2(body, 'm', inDisc(x, y, 9.5 - 8 * t));
    }
    radiate(glass, body, 24, 36, 0.35, 5, 3);
    goldLayer(inside, (t) => {
      ell(t, 24, 22, 11, 4.5, 'm'); t.rect(19, 12, 4, 10, 'm'); t.rect(15, 11, 6, 3, 'm');
      shade(t, false);
    });
    for (const [x, y, h] of [[40, 40, 12], [47, 34, 14], [54, 32, 12], [60, 40, 9], [34, 44, 9]]) flame(glass, x, y, h, FIRE[(x >> 1) % 5]);
  },
  'saloon-series'(inside, glass) {
    goldLayer(inside, (t) => {
      t.rect(14, 30, 36, 30, 'm'); t.rect(12, 28, 40, 3, 'm'); t.rect(12, 59, 40, 3, 'm');
      shade(t, true);
      t.rect(14, 34, 36, 1, 'd'); t.rect(14, 56, 36, 1, 'd'); t.rect(14, 33, 36, 1, 'h'); t.rect(14, 55, 36, 1, 'h');
      t.rect(18, 37, 2, 17, 'h'); t.rect(44, 37, 2, 17, 'd');
      for (let y = 38; y < 53; y += 4) t.rect(26, y, 12, 1, 'd');   // the label's lines
      polyFill(t, [[10, 29], [3, 22], [5, 18], [16, 25]], 'm'); t.set(6, 20, 'h');
    });
    gemAt(glass, 32, 12, 28);
  },
  'big-hatch-challenge'(inside, glass) {
    layer(inside, (t) => { polyFill(t, [[6, 36], [28, 34], [31, 61], [8, 61]], 'n'); shade(t, false); t.rect(7, 40, 22, 1, 'N'); ring(t, 17, 33, 5, 6, 1.5, 'N'); });
    goldLayer(inside, (t) => {
      polyFill(t, [[24, 32], [52, 32], [54, 61], [26, 61]], 'm');
      shade(t, true);
      t.rect(24, 37, 29, 2, 'd'); t.rect(26, 33, 2, 26, 'h'); line(t, 40, 38, 44, 60, 'd');
      ring(t, 38, 30, 6, 7, 1.6, 'N');
      t.rect(30, 46, 12, 5, 'h'); t.rect(33, 47, 6, 3, 'k');
    });
    gemAt(glass, 38, 12, 26);
  },
  'badge-sports-cup'(inside, glass) {
    goldLayer(inside, (t) => {
      for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
        const x0 = 32 + side * 14, x1 = 32 + side * (28 + 5 - i * 1.5), y = 34 + i * 3.5;
        polyFill(t, [[x0, y + 3], [x1, y - 3 + i], [x1, y + 1 + i], [x0, y + 5]], 'm');
      }
      ring(t, 31.5, 41, 17, 17, 3, 'm');
      gem2(t, 'd', inDisc(31.5, 41, 13.4));
      shade(t, true);
      ['#.....#.....#', '##...###...##', '#############', '#############', '.###########.'].forEach((row, j) => [...row].forEach((c2, i) => { if (c2 === '#') t.set(25 + i, 20 + j, i < 4 ? 'h' : i > 8 ? 'd' : 'm'); }));
    });
    gemAt(glass, 32, 29, 28);
  },
  'van-cup'(inside, glass) {
    goldLayer(inside, (t) => {
      t.rect(14, 33, 32, 27, 'm'); t.rect(12, 30, 36, 4, 'm'); ring(t, 47, 45, 8, 9, 3, 'm');
      shade(t, true);
      t.rect(12, 30, 36, 1, 'h'); t.rect(14, 33, 32, 1, 'd'); t.rect(18, 36, 2, 20, 'w'); t.rect(21, 38, 1, 14, 'h');
      ['....#....', '...###...', '#########', '.#######.', '..#####..', '..#...#..', '.##...##.'].forEach((row, j) => [...row].forEach((c2, i) => { if (c2 === '#') { t.set(26 + i, 42 + j, 'd'); t.set(26 + i, 41 + j, 'h'); } }));
    });
    gemAt(glass, 30, 12, 32);
  },
};
export function diamondBase(isTimed) {
  const S = DIAMOND_SIZE, cx = S.cx, base = new Grid(S.w, S.h), midY = 41;
  noNumber = true;
  for (const [r, ch] of [[1.0, 'U'], [0.85, 'X'], [0.7, 'Z']]) {
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
      if (((x + 0.5 - cx) / (31 * r)) ** 2 + ((y + 0.5 - midY) / (30 * r)) ** 2 <= 1) base.set(x, y, ch);
    }
  }
  for (let i = 0; i < 40; i++) {
    const ang = (i / 40) * Math.PI * 2, long = i % 2 === 0, r0 = 22, r1 = long ? 37 : 32;
    const ch = long ? 'W' : FIRE[(i >> 1) % 5];
    for (let r = r0; r <= r1; r++) base.set(Math.round(cx - 0.5 + Math.cos(ang) * r * 0.9), Math.round(midY + Math.sin(ang) * r * 0.98), ch);
  }
  base.rect(0, midY + 8, S.w, 1, 'B');   // the shelf's back line, to be seen through the glass
  // a gold laurel: leaf pairs with a notch every 3 px, two branches curving up from the plinth
  layer(base, (t) => {
    for (let phi = 0.14; phi <= 1.95; phi += 0.11) {
      const px = 27.5 * Math.sin(phi), py = midY + 20 * Math.cos(phi) + 9;
      for (const side of [-1, 1]) {
        const x = Math.round(cx - 0.5 + side * px), y = Math.round(py);
        t.rect(x - (side < 0 ? 1 : 0), y - 1, 2, 2, 'm'); t.set(x - (side < 0 ? 1 : 0), y - 1, 'h');
        t.rect(x + side * 2 - (side < 0 ? 1 : 0), y - 3, 2, 2, 'm'); t.set(x + side * 2 + (side < 0 ? 0 : 1), y - 2, 'd');
      }
    }
  });
  layer(base, (t) => {
    t.rect(cx - 25, S.h - 8, 50, 8, 'm'); t.rect(cx - 25, S.h - 8, 50, 1, 'W'); t.rect(cx - 25, S.h - 7, 50, 1, 'h');
    t.rect(cx - 21, S.h - 11, 42, 3, 'm'); t.rect(cx - 21, S.h - 11, 42, 1, 'W'); t.rect(cx - 21, S.h - 10, 42, 1, 'h');
    t.rect(cx - 17, S.h - 14, 34, 3, 'm'); t.rect(cx - 17, S.h - 14, 34, 1, 'W'); t.rect(cx - 17, S.h - 13, 34, 1, 'h');
  });
  base.rect(cx - 24, S.h - 6, 48, 6, 'k');
  const text = isTimed ? DIAMOND_WORDS.timed : DIAMOND_WORDS.grid;
  words(base, text, cx - Math.floor((text.length * 4 - 1) / 2), S.h - 5, 'W');
  layer(base, (t) => {
    ['#.....#.....#', '##...###...##', '#############', '#############', '.###########.'].forEach((row, j) =>
      [...row].forEach((c, i) => { if (c === '#') t.set(cx - 6 + i, 3 + j, i < 4 ? 'h' : i > 8 ? 'd' : 'm'); }));
    t.set(cx, 6, 'W'); t.set(cx - 4, 6, 'P'); t.set(cx + 4, 6, 'C');
  });
  const star = (x, y, r) => { for (let i = -r; i <= r; i++) { base.set(x + i, y, 'W'); base.set(x, y + i, 'W'); } if (r > 2) { base.set(x - 1, y - 1, 'W'); base.set(x + 1, y + 1, 'W'); } };
  star(4, 20, 5); star(59, 50, 5);
  [[5, 36], [58, 24], [7, 52], [57, 12], [18, 8], [46, 6], [10, 62], [53, 64]].forEach(([x, y]) => star(x, y, 2));
  [[8, 30, 'P'], [55, 11, 'Y'], [6, 46, 'C'], [57, 34, 'M'], [22, 5, 'V'], [43, 3, 'C'], [11, 12, 'Y'], [52, 24, 'P'], [14, 58, 'M'], [50, 54, 'V'], [2, 40, 'Y'], [61, 40, 'C']].forEach(([x, y, ch]) => base.set(x, y, ch));
  noNumber = false;
  return base.rows();
}
export function diamondEvent(id) {
  const S = DIAMOND_SIZE, inside = new Grid(S.w, S.h), glass = new Grid(S.w, S.h);
  noNumber = true;
  PIECES[id](inside, glass);
  // glass over gold is whiter: the heavier twin of each tone
  for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
    if (inside.get(x, y) !== ' ' && HEAVY[glass.get(x, y)]) glass.set(x, y, HEAVY[glass.get(x, y)]);
  }
  noNumber = false;
  return { inside: inside.rows(), glass: glass.rows() };
}

// ---------------------------------------------------------------- THE SMALL DIAMOND (the shelf)
// Drawn for its own size (48 x 56), not the big one made smaller: the event's gold piece at the
// 1st trophy's size, a simple gem of six facets on or in it, a two-step gold plinth. No rays,
// wreath or crown; the game gives it one glint now and then.
export const SMALL_SIZE = { w: 48, h: 56, cx: 24 };
// a simple gem: a table, a crown of three facets, a pavilion of three triangles
function gemSimple(g, cx, y0, w) {
  const q = w / 2, T = [[cx - q / 2, y0], [cx + q / 2, y0]], yg = y0 + w * 0.24, C = [cx, y0 + w * 0.88];
  const G = [[cx - q, yg], [cx - q / 3, yg], [cx + q / 3, yg], [cx + q, yg]];
  const facets = [[T[0], G[0], G[1]], [T[0], T[1], G[2], G[1]], [T[1], G[3], G[2]], [G[0], G[1], C], [G[1], G[2], C], [G[2], G[3], C]];
  const tones = ['u', 'e', 'z', 'a', 'v', 'j'];
  facets.forEach((poly, n) => polyFill(g, poly, tones[n]));
  g.rect(Math.round(T[0][0]), y0, Math.max(3, Math.round(q)), 1, 'u');
  for (const poly of facets) for (let i = 0; i < poly.length; i++) line(g, poly[i][0], poly[i][1], poly[(i + 1) % poly.length][0], poly[(i + 1) % poly.length][1], 'E');
  line(g, T[0][0], y0, G[0][0], yg, 'W'); line(g, G[0][0], yg, C[0], C[1], 'W'); line(g, T[0][0], y0, T[1][0], y0, 'W');
  line(g, T[1][0], y0, G[3][0], yg, 'x'); line(g, G[3][0], yg, C[0], C[1], 'x');
  line(g, G[1][0] + 1, yg, C[0], C[1], FIRE[Math.floor(w) % 5]);
}
// per event: how its native piece is edited and where the gem goes (centre x, table row, width), out coordinates
const SMALL = {
  'mud-monday': { gem: [20, 12, 18] },
  'banger-bash': { piece: 'banger', gem: [23, 29, 22] },
  'squalls-sprint': { piece: 'hill', gem: [24, 18, 16] },
  'hilltop-hustle': { gem: [24, 18, 16] },
  'sheep-stages': { bare: true, gem: [22, 30, 24] },
  'forest-fastlane': { gem: [24, 14, 16] },
  'folk-friday': { gem: [20, 15, 18] },
  'folk-sunday-cup': { platter: true, gem: [24, 27, 20] },
  'club-cross-cup': { hub: true, gem: [23.5, 33, 15] },
  'cheap-hatch-cup': { car: true, gem: [21, 25, 18] },
  'supermini-series': { cup: true, gem: [24, 20, 20] },
  'hot-hatch-trophy': { gem: [18, 14, 17] },
  'saloon-series': { gem: [24, 12, 20] },
  'big-hatch-challenge': { gem: [30, 16, 18] },
  'badge-sports-cup': { wings: true, gem: [24, 34, 18] },
  'van-cup': { gem: [23, 17, 20] },
};
export function smallDiamondBase() {
  const S = SMALL_SIZE, cx = S.cx, base = new Grid(S.w, S.h);
  layer(base, (t) => {
    t.rect(cx - 20, S.h - 4, 40, 4, 'm'); t.rect(cx - 20, S.h - 4, 40, 1, 'W'); t.rect(cx - 20, S.h - 3, 40, 1, 'h');
    t.rect(cx - 15, S.h - 7, 30, 3, 'm'); t.rect(cx - 15, S.h - 7, 30, 1, 'W'); t.rect(cx - 15, S.h - 6, 30, 1, 'h');
  });
  return base.rows();
}
// the small sheep: a faceted cloud fleece (cut into little irregular triangles), a gold head in
// front and four gold legs, about 34 x 26
function sheepSmall(glass) {
  const wool = new Grid(48, 56);
  for (let k = 0; k < 8; k++) { const ang = (k / 8) * Math.PI * 2 + 0.2; gem2(wool, 'm', inDisc(19 + Math.cos(ang) * 10, 37 + Math.sin(ang) * 5.5, 4.6)); }
  gem2(wool, 'm', (x, y) => ((x + 0.5 - 19) / 11) ** 2 + ((y + 0.5 - 37) / 6) ** 2 <= 1);
  const px = (i, j) => [5 + i * 5 + ((i * 7 + j * 3) % 3) - 1, 29 + j * 5 + ((i * 5 + j * 11) % 3) - 1];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
    const p00 = px(i, j), p10 = px(i + 1, j), p11 = px(i + 1, j + 1), p01 = px(i, j + 1);
    const tris = (i + j) % 2 ? [[p00, p10, p01], [p10, p11, p01]] : [[p00, p10, p11], [p00, p11, p01]];
    tris.forEach((tri, k) => {
      const my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      const part = new Grid(48, 56);
      polyFill(part, tri, GLASS_TONES[Math.min(7, Math.max(0, Math.round((my - 29) / 15 * 5) + (k ? 1 : 0) + ((i + j) % 3)))]);
      const edge = new Grid(48, 56);
      for (let e = 0; e < 3; e++) line(edge, tri[e][0], tri[e][1], tri[(e + 1) % 3][0], tri[(e + 1) % 3][1], 'E');
      for (let y = 0; y < 56; y++) for (let x = 0; x < 48; x++) {
        if (wool.get(x, y) === ' ') continue;
        if (edge.get(x, y) !== ' ') glass.set(x, y, 'E'); else if (part.get(x, y) !== ' ') glass.set(x, y, part.get(x, y));
      }
    });
  }
  for (let y = 0; y < 56; y++) for (let x = 0; x < 48; x++) {
    if (wool.get(x, y) === ' ') continue;
    if (wool.get(x - 1, y) === ' ' || wool.get(x, y - 1) === ' ' || wool.get(x + 1, y) === ' ' || wool.get(x, y + 1) === ' ') glass.set(x, y, 'W');
  }
  for (const [x, tone] of [[11, 'd'], [17, 'd'], [9, 'm'], [22, 'm']]) layer(glass, (t) => { t.rect(x, 41, 2, 8, tone); t.rect(x, 48, 2, 1, 'k'); });
  layer(glass, (t) => { ell(t, 34, 41, 3.6, 3, 'm'); t.rect(35, 41, 6, 3, 'm'); ell(t, 31, 38, 1.2, 2, 'd'); t.set(35, 40, 'k'); t.set(32, 36, 'u'); });
}
export function smallDiamond(id) {
  const S = SMALL_SIZE, spec = SMALL[id], inside = new Grid(S.w, S.h), glass = new Grid(S.w, S.h);
  noNumber = true;
  const nat = new Grid(40, 40);
  const kind = spec.piece ? spec.piece : EVENT_PIECE[id];
  if (spec.bare) {
    // (the sheep is drawn whole below)
  } else if (spec.platter) {
    spans(nat, 20, 15, [22, 24, 8, 8, 12]); shade(nat, true);
  } else if (spec.cup) {
    spans(nat, 20, 16, [20, 20, 20, 18, 18, 18, 16, 14, 12, 8, 4, 4, [12, 'b']]); shade(nat, true);
  } else if (spec.car) {
    spans(nat, 20, 12, [{ l: -6, r: 2 }, { l: -7, r: 4 }, { l: -8, r: 6 }, { l: -10, r: 9 }, { l: -11, r: 11 }, { l: -11, r: 11 }, { l: -11, r: 11 }]);
    nat.over(14, 13, 12, 2, 'w'); shade(nat, true);
    for (const x of [-6, 6]) { ell(nat, 20 + x - 0.5, 19, 2.4, 2.4, 't'); nat.set(20 + x - 1, 18, 'T'); }
  } else if (spec.wings) {
    for (const [r, len] of [[6, 14], [7, 13], [8, 12], [9, 11], [10, 10], [11, 9], [12, 8]]) {
      nat.rect(20 - len, 10 + r, len, 1, 'm'); nat.rect(20, 10 + r, len, 1, 'm');
      if (r % 2 === 0) { nat.set(20 - len, 10 + r, ' '); nat.set(20 + len - 1, 10 + r, ' '); }
    }
    shade(nat, true);
  } else {
    (diaSmallBody[kind] || bigBody[kind])(nat, 20, 10, 1);
    if (spec.hub) for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) if (nat.get(x, y) !== ' ' && Math.hypot(x - 19.5, y - 19.5) <= 7.4) nat.set(x, y, (x + y) % 5 ? 't' : 'T');
  }
  const dy = 20 + (spec.car ? 9 : spec.platter ? 10 : spec.wings ? 6 : 0);
  layer(inside, (t) => { for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) if (nat.get(x, y) !== ' ') t.set(x + 4, y + dy, nat.get(x, y)); });
  if (spec.cup) {
    // a tiny side-on gold car, 9 x 5, on the gem's table
    layer(inside, (t) => ['..mmmm...', '.mIIImm..', 'mmmmmmmmm', 'mmmmmmmmm', '.kk...kk.'].forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') t.set(20 + i, 15 + j, c); })));
  }
  if (spec.bare) sheepSmall(glass); else gemSimple(glass, spec.gem[0], spec.gem[1], spec.gem[2]);
  for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
    if (inside.get(x, y) !== ' ' && HEAVY[glass.get(x, y)]) glass.set(x, y, HEAVY[glass.get(x, y)]);
  }
  noNumber = false;
  return { inside: inside.rows(), glass: glass.rows() };
}
const diaSmallBody = {
  hill: (g, cx, top) => { bigBody.hill(g, cx, top, 1); },
};
// the cabinet's small gem icon: dim outline and a bright one (14 x 12)
export function gemIcon(isLit) {
  const g = new Grid(14, 12);
  const tone = isLit ? ['u', 'z', 'e'] : ['v', 'l', 'q'];
  polyFill(g, [[3, 1], [10, 1], [13, 4], [7, 11], [0, 4]], tone[1]);
  polyFill(g, [[3, 1], [10, 1], [8, 4], [5, 4]], tone[0]);
  polyFill(g, [[7, 11], [13, 4], [8, 4]], tone[2]);
  const ch = isLit ? 'W' : 'x';
  line(g, 3, 1, 10, 1, ch); line(g, 3, 1, 0, 4, ch); line(g, 10, 1, 13, 4, ch); line(g, 0, 4, 7, 11, ch); line(g, 13, 4, 7, 11, ch); line(g, 0, 4, 13, 4, ch);
  line(g, 5, 4, 7, 11, ch); line(g, 8, 4, 7, 11, ch); line(g, 3, 1, 5, 4, ch); line(g, 10, 1, 8, 4, ch);
  return g.rows();
}
