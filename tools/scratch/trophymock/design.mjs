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
