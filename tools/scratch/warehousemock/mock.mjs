// mock.mjs - DESIGN MOCK of the Story TYRE SHOP as a warehouse (not in the game). Real data (cars.ts,
// tyreuse.ts), real stack sprites (render/tyresprite.ts), real menu + tyre-screen styles.
// Open /tools/scratch/warehousemock/index.html?realtyres=1&tyrebrand=1 on the game server.
import { TYRES, TYRE_BRANDS, TYRE_SURFS, ROSTER, tyreFits } from '/src/cars.ts';
import { USE_CONDITIONS, USE_WORDS, USE_SURFACES, usesOf } from '/src/tyreuse.ts';
import { tyreSprite } from '/src/render/tyresprite.ts';
import { treadOf } from '/src/render/treadlook.ts';
import { fittedBrandColour } from '/src/render/tyrebrand.ts';
import { drawStackShadow } from '/src/render/stackshadow.ts';
import { MENU_PIXEL_CSS } from '/src/menu/pixelstyle.ts';
import { CSS } from '/src/menu/style.ts';
import { ensureTyreStyle, shapeOf } from '/src/menu/tyrestyle.ts';

const U = 3;            // css px per art px
const CELL = 17;        // art px a stack's cell
const sheet = document.createElement('style');
sheet.textContent = CSS + MENU_PIXEL_CSS;
document.head.prepend(sheet);
ensureTyreStyle();

// ---- data ----
const CARS = ['wrz-awd', 'hatch-rwd', 'fjord-fiestah', 'saloon-rwd']
  .map((id) => ROSTER.find((row) => row.id === id)).filter(Boolean);
const COND = Object.fromEntries(USE_CONDITIONS.map((each) => [each.id, each]));
// where a tyre stands: the first of these it is made for (a tyre is in ONE bay)
const HOME_ORDER = ['snow', 'wet', 'mix', 'gravel', 'mud', 'sand', 'dirt', 'dry'];
const homeOf = (tyre) => { const uses = usesOf(tyre.id); return HOME_ORDER.find((use) => uses.includes(use)) || 'dry'; };
const BAYS = [
  { id: 'dry', words: 'DRY', buttons: ['dry'], colour: COND.dry.colour },
  { id: 'wet', words: 'WET', buttons: ['wet'], colour: COND.wet.colour },
  { id: 'gravel', words: 'GRAVEL + DIRT', buttons: ['gravel', 'dirt'], colour: COND.gravel.colour },
  { id: 'mud', words: 'MUD', buttons: ['mud'], colour: COND.mud.colour },
  { id: 'sand', words: 'SAND', buttons: ['sand'], colour: COND.sand.colour },
  { id: 'snow', words: 'SNOW', buttons: ['snow'], colour: COND.snow.colour },
  { id: 'mix', words: 'MIXED', buttons: ['mix'], colour: COND.mix.colour }];
for (const bay of BAYS) bay.tyres = TYRES.filter((tyre) => (homeOf(tyre) === 'dirt' ? 'gravel' : homeOf(tyre)) === bay.id);
const SHORT = { tomson: 'M. TOMSON', goodwrench: 'BF WRENCH', goodyeah: 'GOOD YEAH', yokohammer: 'YOKOHAMMER' };
const brandOf = (id) => TYRE_BRANDS.find((each) => each.id === id);
// SAMPLE only: SPUM's four part-worn sets today
const USED = [['road-sport', 0.35], ['mud-plugger', 0.3], ['kum-wet', 0.12], ['pre-spun', 0.62]].map(([id, wear]) => {
  const tyre = TYRES.find((each) => each.id === id);
  return { id, wear, price: Math.max(5, Math.round(tyre.price * 0.8 * (1 - wear) / 5) * 5) };
});

const st = { car: 1, pick: null, used: null, brand: 'all', money: 4200, scrollBay: 'dry' };
const q = new URLSearchParams(location.search);

// ---- pixel font 3x5 ----
const F = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', '+': '000010111010000', '/': '001001010100100', '0': '111101101101111', '1': '010110010010111',
  '2': '110001010100111', '3': '110001010001110', '4': '101101111001001', '5': '111100110001110', '6': '011100111101111',
  '7': '111001010010010', '8': '111101111101111', '9': '111101111001110', ' ': '000000000000000' };
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
function text(g, str, x, y, scale, colour, worn = 0) {
  g.fillStyle = colour;
  for (const ch of str) {
    const bits = F[ch] || F[' '];
    for (let i = 0; i < 15; i += 1) {
      if (bits[i] !== '1' || rnd() < worn) continue;
      g.fillRect(x + (i % 3) * scale, y + Math.floor(i / 3) * scale, scale, scale);
    }
    x += 4 * scale;
  }
}
const textW = (str, scale) => str.length * 4 * scale - scale;

// ---- sprites ----
const cache = new Map();
const make = (key, size, paint) => {
  let sprite = cache.get(key + '|' + size);
  if (!sprite) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    paint(canvas.getContext('2d'), size);
    sprite = { c: canvas, size };
    cache.set(key + '|' + size, sprite);
  }
  return sprite;
};
const spriteOf = (tyre, wear) => tyreSprite(make, 'stack', { x: 0, y: 0, kind: 'tyrestack', down: 0, ang: 0, hx: 0, hy: 0,
  wear, brand: fittedBrandColour(tyre) ?? undefined, tread: treadOf(tyre) });

// ---- scenery helpers ----
const shade = (g, x, y, w, h) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 2, y + 2, w, h); };
const box = (g, x, y, w, h, top, side) => { shade(g, x, y, w, h); g.fillStyle = side; g.fillRect(x, y, w, h); g.fillStyle = top; g.fillRect(x, y, w, h - 1); };
function paintFloorBase(g, W, H) {
  seed = 11;
  const tones = ['#4a4850', '#4f4d56', '#45434b', '#4a4850'];
  for (let ty = 0; ty < H; ty += 8) for (let tx = 0; tx < W; tx += 8) {
    g.fillStyle = tones[Math.floor(rnd() * 4)]; g.fillRect(tx, ty, 8, 8);
  }
  g.fillStyle = '#3c3a42';
  for (let x = 0; x < W; x += 41) g.fillRect(x, 0, 1, H);
  for (let y = 0; y < H; y += 41) g.fillRect(0, y, W, 1);
  for (let i = 0; i < H / 9; i += 1) {   // oil stains and tyre marks
    const sx = Math.floor(rnd() * W), sy = Math.floor(rnd() * H);
    g.fillStyle = '#3f3d45';
    g.fillRect(sx, sy, 3 + Math.floor(rnd() * 5), 2 + Math.floor(rnd() * 3));
    g.fillStyle = '#37353d';
    g.fillRect(sx + 1, sy + 4, 1 + Math.floor(rnd() * 10), 1);
  }
}
function dashed(g, x, y, w, h, colour, worn) {
  g.fillStyle = colour;
  for (let i = 0; i < w; i += 1) if ((i % 6) < 4 && rnd() > worn) { g.fillRect(x + i, y, 1, 1); g.fillRect(x + i, y + h - 1, 1, 1); }
  for (let j = 0; j < h; j += 1) if ((j % 6) < 4 && rnd() > worn) { g.fillRect(x, y + j, 1, 1); g.fillRect(x + w - 1, y + j, 1, 1); }
}
function sideRack(g, x, y0, y1, w) {
  g.fillStyle = '#23212a'; g.fillRect(x, y0, w, y1 - y0);
  g.fillStyle = '#d9561f';
  for (let y = y0; y < y1; y += 22) g.fillRect(x, y, w, 1);
  g.fillRect(x, y0, 1, y1 - y0);
  for (let y = y0 + 3; y < y1 - 8; y += 22) { g.fillStyle = y % 3 ? '#8a6a44' : '#6a6e78'; g.fillRect(x + 1, y, w - 2, 7 + (y % 4)); }
}
function paintEntrance(g, W, lx, rx, E) {
  g.fillStyle = '#34313a'; g.fillRect(lx, 0, rx - lx, 12);   // back wall
  g.fillStyle = '#3d3a44';
  for (let y = 0; y < 12; y += 3) for (let x = lx + ((y / 3) % 2) * 3; x < rx; x += 6) g.fillRect(x, y, 5, 2);
  // roller door
  const dx = lx + 2;
  g.fillStyle = '#000'; g.fillRect(dx - 1, 0, 34, 13);
  g.fillStyle = '#8c909a'; g.fillRect(dx, 0, 32, 12);
  g.fillStyle = '#6e727c'; for (let y = 2; y < 12; y += 3) g.fillRect(dx, y, 32, 1);
  g.fillStyle = '#f2c21b'; for (let x = dx; x < dx + 32; x += 6) g.fillRect(x, 10, 3, 2);
  g.fillStyle = '#1d1f25'; g.fillRect(dx + 14, 9, 4, 1);
  // keep-clear hatching and the truck
  dashed(g, dx - 1, 14, 34, 34, '#c9a21b', 0.15);
  g.fillStyle = '#c9a21b';
  for (let i = 0; i < 30; i += 5) for (let k = 0; k < 4; k += 1) g.fillRect(dx + 2 + i + k, 38 + k * -1 + 6, 1, 1);
  // pallet truck: handle at top, two forks down
  shade(g, dx + 11, 20, 8, 22);
  g.fillStyle = '#d6a10f'; g.fillRect(dx + 11, 22, 8, 6);
  g.fillStyle = '#b81c1c'; g.fillRect(dx + 13, 17, 4, 4);
  g.fillStyle = '#23212a'; g.fillRect(dx + 14, 21, 2, 1);
  g.fillStyle = '#8c909a'; g.fillRect(dx + 11, 28, 2, 14); g.fillRect(dx + 17, 28, 2, 14);
  g.fillStyle = '#5b5f69'; g.fillRect(dx + 11, 41, 2, 1); g.fillRect(dx + 17, 41, 2, 1);
  // counter with till and gauge
  const cx = dx + 38;
  box(g, cx, 14, 34, 9, '#9a6a3a', '#6a4528');
  g.fillStyle = '#23212a'; g.fillRect(cx + 3, 15, 8, 5);
  g.fillStyle = '#3ad07a'; g.fillRect(cx + 4, 16, 6, 2);
  g.fillStyle = '#d8d8e0'; g.fillRect(cx + 16, 16, 3, 3);   // tyre gauge
  g.fillStyle = '#b81c1c'; g.fillRect(cx + 24, 16, 6, 4);   // a ledger
  text(g, 'PAY HERE', cx + 2, 25, 1, '#d8d8e0', 0);
  // the rest of the back wall: racking with boxes (more of it when the screen is wide)
  for (let x = cx + 38; x + 14 <= rx - 48; x += 16) { box(g, x, 2, 14, 8, '#8a6a44', '#5e4630'); box(g, x + 3, 4, 8, 5, '#a9855a', '#6a4e32'); }
}
function paintCage(g, x, y) {
  // a wire cage: 2 x 2 stacks, a sign hung over it
  shade(g, x, y, 40, 40);
  g.fillStyle = '#31303a'; g.fillRect(x, y, 40, 40);
  g.fillStyle = '#6a6e78';
  for (let i = 0; i < 40; i += 4) { g.fillRect(x + i, y, 1, 40); g.fillRect(x, y + i, 40, 1); }
  g.fillStyle = '#4a4850'; g.fillRect(x + 2, y + 2, 36, 36);
  g.fillStyle = '#8c909a'; g.fillRect(x, y, 40, 2); g.fillRect(x, y + 38, 40, 2); g.fillRect(x, y, 2, 40); g.fillRect(x + 38, y, 2, 40);
  g.fillStyle = '#0c0b10'; g.fillRect(x - 1, y - 9, 42, 8);
  g.fillStyle = '#ff5a1a'; g.fillRect(x - 1, y - 9, 42, 1);
  text(g, 'USED TODAY', x + 1, y - 7, 1, '#f6eee6', 0);
}

// ---- layout ----
// one bay: header, then its brands side by side on pallets, wrapping at the bay's width
function placeBay(bay, left, cols, y, out) {
  y += 14;
  const groups = [];
  for (const brand of TYRE_BRANDS) {
    const list = bay.tyres.filter((tyre) => tyre.brand === brand.id).sort((a, b) => a.price - b.price);
    if (list.length) groups.push({ brand, list });
  }
  let col = 0;
  for (const group of groups) {
    const rest = group.list.slice();
    let first = true;
    while (rest.length) {
      if (col >= cols || (first && rest.length <= cols && col + rest.length > cols)) { col = 0; y += 28; }
      const take = Math.min(rest.length, cols - col), part = rest.splice(0, take);
      const x0 = left + col * CELL;
      out.tapes.push({ x: x0, y: y + 18, w: take * CELL, brand: group.brand, first, y0: y });
      part.forEach((tyre, n) => out.items.push({ tyre, x: x0 + n * CELL + CELL / 2, y: y + CELL / 2 + 1, bay: bay.id }));
      col += take; first = false;
    }
  }
  return y + 28 + 10;
}
function layout(W) {
  const wide = W > 200;
  const LW = wide ? 15 : 4, RW = 4;
  const lx = LW, rx = W - RW, E = 70;
  const out = { items: [], tapes: [] }, bays = [];
  let y = E + 2;
  const per = wide ? 2 : 1, span = Math.floor((rx - lx - 2) / per);
  for (let n = 0; n < BAYS.length; n += per) {
    let end = y;
    for (let k = 0; k < per && n + k < BAYS.length; k += 1) {
      const cols = Math.floor((span - 2) / CELL), x = lx + 1 + k * span;
      const left = x + 1 + Math.floor((span - 2 - cols * CELL) / 2);
      const after = placeBay(BAYS[n + k], left, cols, y, out);
      bays.push({ bay: BAYS[n + k], y, h: after - y, x, w: span - 1, left });
      end = Math.max(end, after);
    }
    for (const entry of bays.slice(-per)) entry.h = end - entry.y;
    y = end;
  }
  return { W, H: y + 24, LW, RW, lx, rx, E, items: out.items, tapes: out.tapes, bays, wide };
}
let L = null;
const scale = () => Math.floor(innerWidth / U);

// ---- the floor ----
const pickedItem = () => L.items.find((item) => item.tyre === st.pick);
function paintFloor() {
  const cv = document.getElementById('floor');
  L = layout(scale());
  cv.width = L.W; cv.height = L.H;
  cv.style.width = L.W * U + 'px'; cv.style.height = L.H * U + 'px';
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  paintFloorBase(g, L.W, L.H);
  seed = 5;
  sideRack(g, 0, 12, L.H - 12, L.LW);
  sideRack(g, L.W - L.RW, 12, L.H - 12, L.RW);
  g.fillStyle = '#23212a'; g.fillRect(0, L.H - 12, L.W, 12);
  for (let x = 6; x < L.W - 10; x += 22) box(g, x, L.H - 11, 16, 8, '#8a6a44', '#5e4630');
  paintEntrance(g, L.W, L.lx, L.rx, L.E);
  paintCage(g, L.rx - 42, 26);
  USED.forEach((set, n) => { set.x = L.rx - 42 + 3 + (n % 2) * 18 + 8; set.y = 26 + 3 + Math.floor(n / 2) * 18 + 8; });
  g.fillStyle = '#c9a21b';
  dashed(g, L.lx, L.E - 2, L.rx - L.lx, 1, '#c9a21b', 0.2);
  for (const bay of L.bays) {
    const b = bay.bay;
    text(g, b.words, bay.left, bay.y + 1, 2, b.id === 'mud' ? '#a87a4a' : b.colour, 0);
    const label = String(bay.bay.tyres.length);
    text(g, label, bay.x + bay.w - 3 - textW(label, 1), bay.y + 6, 1, '#f6eee6', 0);
    g.fillStyle = b.colour; for (let x = bay.left; x < bay.x + bay.w - 2; x += 3) g.fillRect(x, bay.y + 11, 2, 1);
    dashed(g, bay.x, bay.y - 3, bay.w, bay.h - 4, '#8a7a2a', 0.25);
  }
  const car = CARS[st.car];
  const dimmed = (tyre) => !tyreFits(tyre, car) || (st.brand !== 'all' && tyre.brand !== st.brand);
  for (const tape of L.tapes) {   // pallets and brand tape
    g.fillStyle = '#6b4a2c'; g.fillRect(tape.x, tape.y0 + 2, tape.w - 1, 17);
    g.fillStyle = '#82603a';
    for (let x = tape.x; x < tape.x + tape.w - 1; x += 5) g.fillRect(x, tape.y0 + 2, 3, 17);
    g.fillStyle = '#4d3520'; g.fillRect(tape.x, tape.y0 + 17, tape.w - 1, 2);
    g.fillStyle = tape.brand.col; g.fillRect(tape.x, tape.y + 1, tape.w - 1, 5);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(tape.x, tape.y + 5, tape.w - 1, 1);
  }
  const stacks = L.items.map((item) => ({ ...item, wear: 0, kind: 'new' }));
  for (const set of USED) stacks.push({ tyre: TYRES.find((each) => each.id === set.id), x: set.x, y: set.y, wear: set.wear, kind: 'used', set });
  for (const item of stacks) {
    const tyre = item.tyre, sprite = spriteOf(tyre, item.wear), isPick = st.pick === tyre && (item.kind === 'new') || (st.used && item.set === st.used);
    const bad = item.kind === 'new' && dimmed(tyre);
    const raise = isPick ? 3 : 0, cx = Math.round(item.x), cy = Math.round(item.y);
    g.save();
    g.translate(cx, cy);
    if (bad) g.globalAlpha = 0.55;
    drawStackShadow(g, 1, isPick ? 3 + 3 : 3);
    g.restore();
    g.fillStyle = '#1d1f25';
    for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) if (dx * dx + dy * dy <= 5) g.fillRect(cx + dx - (isPick ? 1 : 0) - 0, cy + dy - raise, 1, 1);
    g.save();
    if (bad) g.filter = 'grayscale(1) brightness(.8)';
    g.drawImage(sprite.c, Math.round(cx - sprite.size / 2) - (isPick ? 1 : 0), Math.round(cy - sprite.size / 2) - raise);
    g.restore();
    if (bad && item.kind === 'new') {   // a small red cross in the corner: does not fit
      g.fillStyle = '#ff3a2a';
      for (let i = 0; i < 4; i += 1) { g.fillRect(cx + 4 + i, cy - 8 + i, 1, 1); g.fillRect(cx + 7 - i, cy - 8 + i, 1, 1); }
    }
  }
  paintHits();
}
function paintHits() {
  const host = document.getElementById('hits');
  host.style.cssText = `width:${L.W * U}px;height:${L.H * U}px`;
  host.innerHTML = '';
  const add = (cls, x, y, w, h, extra) => { const el = document.createElement(cls === 'tape' ? 'div' : 'button'); el.className = cls === 'tape' ? 'tape' : 'stk'; el.style.cssText = `left:${x * U}px;top:${y * U}px;width:${w * U}px;height:${h * U}px`; Object.assign(el, extra); host.appendChild(el); return el; };
  for (const item of L.items) {
    const el = add('stk', item.x - CELL / 2, item.y - CELL / 2 - 1, CELL, CELL + 2, { ariaLabel: item.tyre.name });
    el.onclick = () => pickTyre(item.tyre);
  }
  USED.forEach((set) => { const el = add('stk', set.x - 9, set.y - 9, 18, 18, { ariaLabel: 'used ' + set.id }); el.onclick = () => pickUsed(set); });
  for (const tape of L.tapes) {
    const el = add('tape', tape.x, tape.y + 0.4, tape.w - 1, 5);
    el.style.background = 'none';
    const name = SHORT[tape.brand.id] || tape.brand.name, room = tape.w * U - 5;
    el.style.fontSize = Math.max(10, Math.min(14, Math.floor(room / (name.length * 0.44)))) + 'px';
    el.textContent = name;
    if (st.brand !== 'all' && tape.brand.id !== st.brand) el.classList.add('dim');
  }
}

// ---- panels ----
const money = (n) => '£' + n.toLocaleString('en-GB');
const worn = (w) => (w < 0.9 ? 'SLOW' : w > 1.1 ? 'FAST' : 'NORMAL');
const punct = (p) => (p < 0.9 ? 'RARE' : p > 1.1 ? 'OFTEN' : 'NORMAL');
const scoreOf = (grip) => Math.max(0, Math.min(100, Math.round((grip - 0.4) / 1.4 * 100)));
function noFitWhy(tyre, car) {
  if (!tyre.fits.includes(car.cls) && !(tyre.cars || []).includes(car.id)) return 'FOR ' + tyre.fits.slice(0, 2).join(' + ').toUpperCase() + ' CARS';
  return 'WRONG RIM SIZE';
}
function topHtml(isTall) {
  const car = CARS[st.car];
  const head = `<div class="hd"><span class="ttl">TYRE SHOP</span><button class="car" data-act="car" aria-label="Change car">${car.name.toUpperCase()} ▸</button><span class="s gold">${money(st.money)}</span></div>`;
  const tyre = st.used ? TYRES.find((each) => each.id === st.used.id) : st.pick;
  if (!tyre) {
    const bay = L.bays.find((each) => each.bay.id === st.scrollBay) || L.bays[0];
    return `<div>${head}<div class="s" style="margin-top:6px">${bay.bay.words}: ${bay.bay.tyres.length} TYRES · TAP A STACK</div></div>`;
  }
  const brand = brandOf(tyre.brand), fits = tyreFits(tyre, car), uses = usesOf(tyre.id), best = uses.flatMap((use) => USE_SURFACES[use] || []);
  const also = uses.map((use) => USE_WORDS[use]).join(', ');
  const wearTxt = (st.used ? ` · ${Math.round(st.used.wear * 100)}% WORN` : '') + (fits ? '' : ' · <span class="dn">NO FIT</span>');
  const bars = TYRE_SURFS.map(([key, words], index) => {
    const value = scoreOf(tyre.grip[key]), isBest = best.includes(index);
    return `<div class="bar${isBest ? ' best' : ''}"><span class="l">${words}</span><span class="v">${value}</span><div class="trk"><i style="width:${Math.max(2, value)}%;background:${isBest ? '#4fd8ff' : '#b3a39b'}"></i></div></div>`;
  }).join('');
  const heat = tyre.opt || [65, 110], price = st.used ? st.used.price : Math.max(30, tyre.price);
  const fx = [['WEARS', worn(tyre.wearK ?? 1)], ['PUNCTURES', punct(tyre.punct ?? 1)], ['BEST HEAT', `${heat[0]}-${heat[1]}°`], ['PRICE', `<span class="gold">${money(price)}</span>`]]
    .map(([a, b]) => `<div><span class="s">${a}</span><b>${b}</b></div>`).join('');
  const name = `<div>${head}<div class="nm"><span class="br" style="background:${brand.col}">${brand.name}</span><span>${tyre.name.toUpperCase()}</span></div>`
    + `<div class="s"><span class="for">FOR ${also}</span>${wearTxt}</div>`
    + (fits || !isTall ? '' : `<div class="s dn">${noFitWhy(tyre, car)}</div>`)
    + (isTall ? `<div class="s note" style="min-height:19px">${tyre.note || ''}</div>` : '') + '</div>';
  return name + `<div class="bars">${bars}</div><div class="fx">${fx}</div>`;
}
function botHtml(isTall) {
  const car = CARS[st.car];
  const tyre = st.used ? TYRES.find((each) => each.id === st.used.id) : st.pick;
  const brands = ['all', ...new Set(L.bays.flatMap((bay) => bay.bay.id === st.scrollBay ? bay.bay.tyres.map((each) => each.brand) : []))];
  const brand = st.brand === 'all' ? null : brandOf(st.brand);
  const cond = USE_CONDITIONS.filter((each) => each.id !== 'all').map((each) => {
    const bay = BAYS.find((entry) => entry.buttons.includes(each.id));
    const here = bay.id === st.scrollBay;
    return `<button data-cond="${each.id}" class="${here ? 'on' : ''}" style="--c:${each.colour}" aria-pressed="${here}">${each.words}</button>`;
  }).join('');
  const fits = !tyre || tyreFits(tyre, car);
  const price = tyre ? (st.used ? st.used.price : Math.max(30, tyre.price)) : 0;
  const act = !tyre ? '<button class="go" disabled>BUY</button>' : !fits ? '<button class="go" disabled>NO FIT</button>'
    : price > st.money ? '<button class="go" disabled>TOO DEAR</button>' : `<button class="go" data-act="buy">BUY ${money(price)}</button>`;
  const stepper = `<div class="st"><button data-brand="-1" aria-label="Previous brand">◀</button><div><span class="s">BRAND</span><br><span style="color:${brand ? brand.col : '#f6eee6'}">${brand ? brand.name : isTall ? 'ALL BRANDS' : 'ALL'}</span></div><button data-brand="1" aria-label="Next brand">▶</button></div>`;
  const used = `<button class="used${st.used ? ' on' : ''}" data-act="used">USED TODAY</button>`;
  const back = `<button style="flex:0 0 ${isTall ? 88 : 40}px" data-act="back">${isTall ? '◀ BACK' : '◀'}</button>`;
  if (isTall) return `<div class="cond">${cond}</div><div class="row">${stepper}${used}</div><div class="row">${act}${back}</div>`;
  return `<div class="cond">${cond}</div><div class="row" style="align-items:stretch"><div style="flex:0 0 190px">${stepper}</div>${used}${act}${back}</div>`;
}
const BRANDS_IN = () => ['all', ...new Set((L.bays.find((each) => each.bay.id === st.scrollBay) || L.bays[0]).bay.tyres.map((each) => each.brand))];
function panels() {
  const isTall = innerWidth <= innerHeight, shape = shapeOf(isTall);
  const top = document.getElementById('top'), bot = document.getElementById('bot'), scroll = document.getElementById('scroll');
  top.className = 'tpn top ' + shape; bot.className = 'tpn bot ' + shape;
  top.innerHTML = topHtml(isTall); bot.innerHTML = botHtml(isTall);
  if (!isTall && !(st.pick || st.used)) top.style.gridTemplateColumns = '1fr'; else top.style.gridTemplateColumns = '';
  const a = top.getBoundingClientRect(), b = bot.getBoundingClientRect();
  scroll.style.top = a.bottom + 'px'; scroll.style.bottom = innerHeight - b.top + 'px';
  window.__mid = Math.round(b.top - a.bottom);
}
function sync() { paintFloor(); panels(); }
function bayAt() {
  const sc = document.getElementById('scroll'), probe = (sc.scrollTop + sc.clientHeight * 0.3) / U;
  let found = BAYS[0].id;
  let best = -1;
  for (const bay of L.bays) if (bay.y - 4 <= probe && bay.y > best) { found = bay.bay.id; best = bay.y; }
  return found;
}
function pickTyre(tyre) { st.pick = tyre; st.used = null; panels(); paintFloor(); const item = pickedItem(); keepVisible(item.y); }
function pickUsed(set) { st.used = set; st.pick = null; paintFloor(); panels(); keepVisible(set.y); }
function keepVisible(artY) {
  const sc = document.getElementById('scroll'), y = artY * U;
  if (y - 40 < sc.scrollTop || y + 60 > sc.scrollTop + sc.clientHeight) sc.scrollTop = Math.max(0, y - sc.clientHeight / 2);
  st.scrollBay = bayAt(); panels();
}
function jump(condId) {
  const bay = L.bays.find((each) => each.bay.buttons.includes(condId));
  document.getElementById('scroll').scrollTop = Math.max(0, (bay.y - 6) * U);
  st.scrollBay = bay.bay.id; st.brand = 'all'; paintFloor(); panels();
}
document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const d = button.dataset;
  if (d.cond) jump(d.cond);
  else if (d.brand) {
    const list = BRANDS_IN(), now = list.indexOf(st.brand);
    st.brand = list[(now + +d.brand + list.length) % list.length];
    const first = L.items.find((item) => item.bay === st.scrollBay && (st.brand === 'all' || item.tyre.brand === st.brand));
    paintFloor();
    if (first && st.brand !== 'all') pickTyre(first.tyre); else panels();
  } else if (d.act === 'car') { st.car = (st.car + 1) % CARS.length; paintFloor(); panels(); }
  else if (d.act === 'used') { document.getElementById('scroll').scrollTop = 0; st.scrollBay = 'dry'; st.pick = null; pickUsed(USED[0]); }
});
document.getElementById('scroll').addEventListener('scroll', () => { const bay = bayAt(); if (bay !== st.scrollBay) { st.scrollBay = bay; panels(); } });
addEventListener('resize', sync);
window.mock = { fits: tyreFits, st, sync, panels, jump, pickTyre, pickUsed, TYRES, BAYS, CARS, USED, L: () => L,
  scrollTo(y) { document.getElementById('scroll').scrollTop = y; st.scrollBay = bayAt(); panels(); },
  state(patch) { Object.assign(st, patch); paintFloor(); panels(); } };
await document.fonts.ready;
sync();
window.__ready = true;
