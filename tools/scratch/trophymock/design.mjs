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
function digit(g, place, x, y, scale) {
  DIGITS[place].forEach((row, j) => [...row].forEach((c, i) => {
    if (c === '#') g.rect(x + i * scale, y + j * scale, scale, scale, 'k');
  }));
}
// a cream plate behind the number (big only)
function plate(g, place, x, y, w = 10, h = 14) {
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
    if (place < 3) layer(g, (t) => bigWreath(t, cx, place, WREATH[kind], S.h - BIG_PLINTH_H[place]));
    if (place < 3) layer(g, (t) => bigEars[kind](t, cx, top, place));
    if (place === 1) layer(g, (t) => bigTop[kind](t, cx, top));
    layer(g, (t) => bigBody[kind](t, cx, top, place));
    if (place === 1) glint(g, cx, top, 'big');
  } else {
    const top = S.h - 2 - 7;
    layer(g, (t) => smallPlinth(t, cx, place));
    if (place < 3) layer(g, (t) => smallWreath(t, cx, place));
    if (place < 3) layer(g, (t) => smallEars[kind](t, cx, top, place));
    if (place === 1) layer(g, (t) => smallTop[kind](t, cx, top));
    layer(g, (t) => smallBody[kind](t, cx, top, place));
    if (place === 1) glint(g, cx, top, 'small');
  }
  return g.rows();
}
