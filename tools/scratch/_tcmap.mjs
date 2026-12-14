// tools/scratch/_tcmap.mjs - TEST CENTRE plan pictures (docs/specs/test-centre.md): a top-down
// plan at game scale (metres), two layouts, the traffic flows, and the three parking moves.
// Writes SVG, then PNG through the system browser (take a slot: sh browser-slot.sh NAME first).
// Run: node tools/scratch/_tcmap.mjs <outdir>   (needs playwright; nothing is written into git)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const out = process.argv[2];
if (!out) throw new Error('usage: node tools/scratch/_tcmap.mjs <outdir>');
fs.mkdirSync(out, { recursive: true });

const C = {
  ground: '#86a876', road: '#454b57', line: '#e8e8e8', bay: '#f4f4f4', wet: '#5d7e9c',
  apron: '#5a606c', office: '#a8693a', cone: '#ff8a1c', text: '#111', lab: '#fff',
  loop1: '#ffd400', loop2: '#2ee6c8', loop3: '#ff5fb5', route: '#c01cff', hill: '#d9c27a',
};
const f = (n) => Math.round(n * 100) / 100;

/** SVG helpers, all in metres. */
class Pic {
  constructor(w, h, title, sub) {
    this.w = w; this.h = h; this.title = title; this.sub = sub; this.s = [];
  }
  add(x) { this.s.push(x); return this; }
  rect(x, y, w, h, fill, extra = '') {
    return this.add(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`);
  }
  circle(x, y, r, fill, extra = '') {
    return this.add(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${extra}/>`);
  }
  line(pts, w, col, extra = '') {
    const d = pts.map((p, i) => (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1])).join(' ');
    return this.add(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="butt" ${extra}/>`);
  }
  road(pts, w = 8) {
    this.line(pts, w, C.road);
    return this;
  }
  centre(pts) { return this.line(pts, 0.35, C.line, 'stroke-dasharray="3 3" opacity=".7"'); }
  text(x, y, t, size = 7, col = C.lab, extra = '') {
    return this.add(`<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${col}" font-weight="700" `
      + `font-family="Verdana,Arial,sans-serif" text-anchor="middle" stroke="#000" stroke-width="${size * 0.14}" `
      + `paint-order="stroke" ${extra}>${t}</text>`);
  }
  arrow(pts, w, col, extra = '') {
    this.line(pts, w, col, `${extra} marker-end="url(#ah-${col.slice(1)})"`);
  }
  svg(scale, legend) {
    const lh = legend.length * 9 + 8;
    const W = this.w * scale, H = (this.h + 22 + lh) * scale;
    const marks = Object.values(C).filter((v) => v.startsWith('#'))
      .map((c) => `<marker id="ah-${c.slice(1)}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="${c}"/></marker>`).join('');
    // 50 m grid ticks round the edge, scale bar
    let grid = '';
    const plain = this.plain;
    for (let x = 0; !plain && x <= this.w; x += 50) grid += `<path d="M${x} 0V${this.h}" stroke="#fff" stroke-opacity=".18" stroke-width=".3"/><text x="${x + 1}" y="${this.h - 1.5}" font-size="5" fill="#fff" font-family="Verdana" stroke="#000" stroke-width=".5" paint-order="stroke">${x}m</text>`;
    for (let y = 0; !plain && y <= this.h; y += 50) grid += `<path d="M0 ${y}H${this.w}" stroke="#fff" stroke-opacity=".18" stroke-width=".3"/><text x="1" y="${y + 5}" font-size="5" fill="#fff" font-family="Verdana" stroke="#000" stroke-width=".5" paint-order="stroke">${y}m</text>`;
    const bar = plain ? "" : `<path d="M${this.w - 70} ${this.h - 8}h50" stroke="#000" stroke-width="2"/><text x="${this.w - 45}" y="${this.h - 11}" font-size="6" font-weight="700" font-family="Verdana" text-anchor="middle" fill="#fff" stroke="#000" stroke-width=".8" paint-order="stroke">50 m</text>`;
    const leg = legend.map((l, i) => `<g transform="translate(3 ${this.h + 30 + i * 9})">${l[0]}<text x="26" y="2" font-size="${plain?2:6}" font-family="Verdana" fill="#eee">${l[1]}</text></g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${this.w} ${this.h + 22 + lh}">`
      + `<defs>${marks}</defs><rect width="100%" height="100%" fill="#14151b"/>`
      + `<text x="3" y="${plain?8:11}" font-size="${plain?3.2:10}" font-weight="700" font-family="Verdana" fill="#ff7a3c">${this.title}</text>`
      + `<text x="3" y="${plain?13:19}" font-size="${plain?1.7:5.5}" font-family="Verdana" fill="#ccc">${this.sub}</text>`
      + `<g transform="translate(0 22)"><rect width="${this.w}" height="${this.h}" fill="${C.ground}"/>${this.s.join('')}${grid}${bar}</g>${leg}</svg>`;
  }
}

/** A row of bays: n bays from (x,y), bay w x d, along x (dir 'h') or y ('v'). */
function bays(p, x, y, n, bw, bd, horizontal, fill = null) {
  for (let i = 0; i < n; i++) {
    const bx = horizontal ? x + i * bw : x, by = horizontal ? y : y + i * bw;
    const w = horizontal ? bw : bd, h = horizontal ? bd : bw;
    p.rect(bx, by, w, h, fill || 'none', `stroke="${C.bay}" stroke-width=".35"`);
  }
}
function roundabout(p, x, y, r = 12, label = '') {
  p.circle(x, y, r + 3.5, C.road);
  p.circle(x, y, r - 3.5, C.ground, 'stroke="#fff" stroke-width=".4"');
  p.circle(x, y, r, 'none', `stroke="${C.line}" stroke-width=".3" stroke-dasharray="2 2"`);
  if (label) p.text(x, y + 2, label, 6);
}
const rrect = (x0, y0, x1, y1, r) => {   // rounded-rect polyline, clockwise from top-left
  const pts = [];
  const arc = (cx, cy, a0) => { for (let i = 0; i <= 8; i++) { const a = a0 + (i / 8) * Math.PI / 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  arc(x0 + r, y0 + r, Math.PI); arc(x1 - r, y0 + r, Math.PI * 1.5);
  arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, Math.PI / 2);
  pts.push(pts[0]);
  return pts;
};

// ---------------------------------------------------------------- LAYOUT A: RING + CROSS
function layoutA(flows) {
  const p = new Pic(440, 320, 'TEST CENTRE - layout A (ring + cross)',
    flows ? 'where the learner traffic loops and the mission 5 test route' : 'game scale, metres; drive on the left; ring roads two-way, 8 m wide');
  const ring = rrect(30, 30, 410, 290, 32);
  // buildings / ground items first
  p.rect(48, 50, 52, 26, C.office, 'stroke="#000" stroke-width=".6"');
  p.text(74, 66, "LEARNER'S OFFICE", 5);
  p.rect(48, 80, 52, 32, C.apron, `stroke="${C.line}" stroke-width=".4" stroke-dasharray="2 1.5"`);
  p.text(74, 100, 'START / FORECOURT', 4.2);
  // skid pan
  p.circle(110, 232, 40, C.wet, `stroke="${C.line}" stroke-width=".5"`);
  p.circle(110, 232, 26, 'none', `stroke="#fff" stroke-width=".4" stroke-dasharray="2 2"`);
  p.circle(110, 232, 12, 'none', `stroke="#fff" stroke-width=".4" stroke-dasharray="2 2"`);
  p.text(110, 230, 'SKID PAN', 8); p.text(110, 238, 'wet, 80 m wide', 4.5);
  // coned course apron
  p.rect(245, 222, 160, 62, C.apron, `stroke="${C.line}" stroke-width=".4"`);
  for (let i = 0; i < 8; i++) p.circle(262 + i * 11, 240 + (i % 2 ? 4 : -4), 1.1, C.cone);
  for (let i = 0; i < 3; i++) { p.circle(352 + i * 14, 236, 1.1, C.cone); p.circle(352 + i * 14, 246, 1.1, C.cone); }
  p.rect(352, 262, 36, 14, 'none', `stroke="${C.cone}" stroke-width=".6" stroke-dasharray="1.5 1"`);
  for (const [cx, cy] of [[352, 262], [388, 262], [352, 276], [388, 276]]) p.circle(cx, cy, 1.1, C.cone);
  p.text(325, 264, 'CONED COURSE', 8); p.text(325, 272, 'slalom, gates, box', 4.5);
  // roads
  p.road(ring, 8);
  p.road([[220, 30], [220, 290]], 8); p.road([[30, 160], [410, 160]], 8);
  p.road([[125, 34], [125, 55], [165, 55]], 6); p.road([[165, 55], [220, 55]], 6);   // park A in/out
  p.road([[220, 56], [262, 56]], 6); p.road([[262, 56], [292, 56], [292, 34]], 6);      // park B in/out
  p.road([[220, 205], [410, 205]], 8);                                                    // parallel street
  p.road([[73, 112], [73, 160]], 6);                                                       // forecourt link
  p.road([[170, 160], [170, 128]], 6); p.circle(170, 124, 6, C.road);                      // turn in the road
  p.road([[148, 164], [148, 200], [142, 232]], 6);                                         // skid pan access
  p.centre(ring); p.centre([[220, 34], [220, 286]]); p.centre([[34, 160], [406, 160]]); p.centre([[224, 205], [406, 205]]);
  // roundabouts
  roundabout(p, 220, 30, 12, 'R1'); roundabout(p, 220, 290, 12, 'R2'); roundabout(p, 220, 160, 14, 'R3');
  // parking A (forward), B (reverse), C (parallel)
  p.rect(120, 43, 48, 22, '#6b7280', 'opacity=".55"');
  bays(p, 126, 44, 12, 2.8, 5.5, true); bays(p, 126, 59.5, 12, 2.8, 5.5, true);
  p.text(150, 41, 'A  FORWARD BAYS', 5.5);
  p.rect(256, 43, 40, 22, '#6b7280', 'opacity=".55"');
  bays(p, 262, 44.5, 10, 2.4, 4.8, true); bays(p, 262, 58.5, 10, 2.4, 4.8, true);
  for (let i = 0; i < 10; i++) { p.rect(262 + i * 2.4, 44.5, 2.4, 0.8, '#d33'); p.rect(262 + i * 2.4, 62.5, 2.4, 0.8, '#d33'); }
  p.text(276, 41, 'B  REVERSE BAYS', 5.5);
  bays(p, 240, 197.6, 8, 6.2, 2.2, true); bays(p, 340, 197.6, 8, 6.2, 2.2, true);
  bays(p, 240, 209.2, 8, 6.2, 2.2, true);
  p.text(264, 193, 'C  PARALLEL BAYS', 5.5);
  // hill start
  p.rect(340, 155.5, 60, 9, C.hill, 'opacity=".75"');
  for (let i = 0; i < 6; i++) p.line([[342 + i * 10, 164], [348 + i * 10, 156]], 0.5, '#6a5522');
  p.text(372, 150, 'HILL START 8%', 5);
  // crossing
  for (let i = 0; i < 7; i++) p.rect(281, 156.5 + i * 1.2, 7, 0.7, C.bay);
  p.text(284, 151, 'CROSSING', 5);
  p.text(316, 190, 'PARK STREET', 4.5, '#fff');
  p.text(172, 118, 'TURN IN THE ROAD', 4.5);
  if (!flows) {
    p.add(`<g fill="${C.cone}"><path d="M73 100 l-4 5 h8z" transform="translate(0 0)"/></g>`);
  }
  if (flows) {
    // dim the plan, then draw loops
    p.rect(0, 0, 440, 320, '#000', 'opacity=".35"');
    const off = (pts, o) => pts;   // loops drawn on the road middle, thin, with arrows
    p.arrow(rrect(26, 26, 414, 294, 36), 2.2, C.loop1, 'opacity=".95"');
    p.arrow([[224, 36], [224, 34], [380, 34]].slice(0, 0).concat([[220, 40], [220, 40]]), 0, C.loop1);
    // loop 2: NE box clockwise: R1 east, ring east side down, cross road west, spine north
    p.arrow([[226, 24], [382, 24], [418, 56], [418, 158], [380, 166], [226, 166], [226, 40]], 2, C.loop2);
    // loop 3: SW box clockwise: cross road east... drawn as west half box
    p.arrow([[214, 154], [40, 154], [24, 160], [24, 250], [40, 298], [214, 298], [214, 170]], 2, C.loop3);
    // car park visitors
    for (const [x, y, t] of [[150, 55, 'A'], [276, 56, 'B'], [290, 205, 'C']])
      p.add(`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5"/>`);
    p.text(150, 77, 'cars park + leave', 4.2); p.text(276, 78, 'cars park + leave', 4.2); p.text(290, 224, 'cars park + leave', 4.2);
    // test route
    const route = [[73, 100], [73, 160], [30, 160], [30, 60], [60, 30], [220, 30], [380, 30], [410, 60], [410, 160], [345, 160],
      [284, 160], [220, 160], [220, 205], [265, 205], [410, 205], [410, 262], [380, 290], [220, 290], [60, 290], [30, 262], [30, 160], [73, 160], [73, 112]];
    p.arrow(route, 1.4, C.route, 'stroke-dasharray="4 2.5"');
    const stops = [[73, 100, '1 pull away'], [220, 30, '2 roundabout'], [372, 160, '3 hill start'], [284, 160, '4 crossing'], [265, 205, '5 park'], [73, 112, '6 finish']];
    stops.forEach(([x, y, t], i) => { p.circle(x, y, 5, C.route, 'stroke="#fff" stroke-width=".6"'); p.text(x, y + 2, String(i + 1), 6); });
  }
  const legend = flows
    ? [[`<path d="M0 0H20" stroke="${C.loop1}" stroke-width="3"/>`, 'LOOP 1: the outer ring, clockwise (left-hand traffic), 3 cars'],
      [`<path d="M0 0H20" stroke="${C.loop2}" stroke-width="3"/>`, 'LOOP 2: north-east box through R1, R3 (1-2 cars)'],
      [`<path d="M0 0H20" stroke="${C.loop3}" stroke-width="3"/>`, 'LOOP 3: south-west box through R2, R3 (1-2 cars)'],
      [`<path d="M0 0H20" stroke="${C.route}" stroke-width="3" stroke-dasharray="4 2.5"/>`, 'MISSION 5 TEST ROUTE (about 1.8 km), stops 1-6'],
      [`<circle cx="10" cy="0" r="4" fill="none" stroke="#fff" stroke-dasharray="2 1.5"/>`, 'A car now and then leaves its loop to park, then leaves']]
    : [[`<rect width="20" height="5" y="-3" fill="${C.road}"/>`, 'road (8 m, two-way) / service road (6 m)'],
      [`<rect width="20" height="5" y="-3" fill="${C.wet}"/>`, 'skid pan: wet, 80 m wide'],
      [`<circle cx="10" cy="0" r="3" fill="${C.cone}"/>`, 'cones'],
      [`<rect width="20" height="5" y="-3" fill="none" stroke="#fff"/>`, 'parking bays: A forward 2.8x5.5, B reverse 2.4x4.8, C parallel 6.2x2.2 m'],
      [`<rect width="20" height="5" y="-3" fill="${C.hill}"/>`, 'hill start (8% grade)']];
  return { p, legend };
}

// ---------------------------------------------------------------- LAYOUT B: COMPACT
function layoutB() {
  const p = new Pic(360, 250, 'TEST CENTRE - layout B (compact)', 'one ring, one spine, everything inside; game scale, metres');
  p.rect(40, 48, 50, 24, C.office, 'stroke="#000" stroke-width=".6"'); p.text(65, 63, "LEARNER'S OFFICE", 4.6);
  p.rect(40, 76, 50, 26, C.apron, `stroke="${C.line}" stroke-width=".4" stroke-dasharray="2 1.5"`); p.text(65, 92, 'START', 5);
  p.circle(260, 175, 38, C.wet, `stroke="${C.line}" stroke-width=".5"`); p.circle(260, 175, 20, 'none', `stroke="#fff" stroke-width=".4" stroke-dasharray="2 2"`);
  p.text(260, 177, 'SKID PAN', 8);
  p.rect(60, 150, 130, 70, C.apron, `stroke="${C.line}" stroke-width=".4"`);
  for (let i = 0; i < 8; i++) p.circle(75 + i * 14, 175 + (i % 2 ? 5 : -5), 1.1, C.cone);
  p.text(125, 205, 'CONED COURSE', 7);
  const ring = rrect(25, 25, 335, 225, 30);
  p.road(ring, 8); p.road([[180, 25], [180, 225]], 8); p.centre(ring); p.centre([[180, 29], [180, 221]]);
  p.road([[100, 29], [100, 50], [140, 50]], 6); p.road([[140, 50], [180, 50]], 6);
  p.road([[184, 50], [225, 50]], 6); p.road([[225, 50], [250, 50], [250, 29]], 6);
  p.road([[184, 120], [335, 120]], 8); p.road([[160, 225], [160, 205]], 6);
  roundabout(p, 180, 25, 12, 'R1'); roundabout(p, 180, 225, 12, 'R2'); roundabout(p, 180, 120, 12, 'R3');
  p.rect(100, 40, 44, 22, '#6b7280', 'opacity=".55"'); bays(p, 104, 41, 12, 2.8, 5.5, true); bays(p, 104, 56.5, 12, 2.8, 5.5, true); p.text(125, 37, 'A FORWARD', 5);
  p.rect(190, 40, 44, 22, '#6b7280', 'opacity=".55"'); bays(p, 196, 41, 10, 2.4, 4.8, true); bays(p, 196, 55.5, 10, 2.4, 4.8, true); p.text(215, 37, 'B REVERSE', 5);
  bays(p, 200, 112.6, 8, 6.2, 2.2, true); bays(p, 200, 125.2, 8, 6.2, 2.2, true); p.text(225, 108, 'C PARALLEL', 5);
  p.rect(280, 115.5, 52, 9, C.hill, 'opacity=".75"'); p.text(306, 111, 'HILL START', 4.5);
  for (let i = 0; i < 7; i++) p.rect(176.5, 80 + i * 1.1, 7, 0.6, C.bay);
  p.text(205, 84, 'CROSSING', 4.5);
  p.road([[65, 102], [65, 120], [25, 120]], 6);
  p.arrow(rrect(21, 21, 339, 229, 34), 2.2, C.loop1, 'opacity=".9"');
  p.text(180, 240, 'one loop only; dead ends would need U-turns', 4.4, '#fff');
  const legend = [[`<path d="M0 0H20" stroke="${C.loop1}" stroke-width="3"/>`, 'the learner traffic loop (one ring) - the spine is crossed, not driven'],
    ['', 'smaller and faster to load, but fewer road types and no second loop']];
  return { p, legend };
}

// ---------------------------------------------------------------- PARKING MOVES
function carAt(p, x, y, deg, col, label = '') {
  p.add(`<g transform="translate(${x} ${y}) rotate(${deg})"><rect x="-2.1" y="-0.9" width="4.2" height="1.8" rx=".3" fill="${col}" stroke="#000" stroke-width=".15"/>`
    + `<rect x="0.9" y="-0.7" width="0.8" height="1.4" fill="#cfe8ff"/></g>`);
  if (label) p.text(x, y + 0.6, label, 1.9, '#fff');
}
function parking() {
  const PH = 28, p = new Pic(60, PH * 3, 'AI PARKING - the three moves',
    'car 4.2 x 1.8 m; sketch, not measured');
  p.plain = true;
  const path = (d, oy) => p.add(`<path transform="translate(0 ${oy})" d="${d}" fill="none" stroke="#ffd400" stroke-width=".4" stroke-dasharray="1 .8"/>`);
  const panel = (i, name) => { p.rect(0, i * PH, 60, PH - 1, C.apron); p.text(30, i * PH + 4, name, 2.2); };
  const car = (i, x, y, deg, col, lab) => carAt(p, x, i * PH + y, deg, col, lab);
  panel(0, '1 FORWARD: nose in, backs out later');
  for (let k = 0; k < 6; k++) p.rect(15 + k * 2.8, 17, 2.8, 5.5, 'none', `stroke="${C.bay}" stroke-width=".2"`);
  car(0, 16.4, 19.7, 90, '#8aa'); car(0, 29.6, 19.7, 90, '#a88');
  path('M8 13 L20 13 Q26 13 26 19 L26 21.5', 0);
  car(0, 8, 13, 0, '#fff', '1'); car(0, 21.5, 13.6, 30, '#fff', '2'); car(0, 26, 20.2, 90, '#2ee6c8', '3');
  p.text(48, 14, 'aisle 6.5 m', 1.8, '#fff');
  panel(1, '2 REVERSE: back in, drives out nose first');
  for (let k = 0; k < 6; k++) p.rect(15 + k * 2.4, PH + 17, 2.4, 4.8, 'none', `stroke="${C.bay}" stroke-width=".2"`);
  p.rect(15, PH + 21.8, 14.4, 0.7, '#d33');
  car(1, 16.2, 19.4, -90, '#8aa'); car(1, 28.2, 19.4, -90, '#a88');
  path('M36 13 Q22.2 13 22.2 19', PH);
  car(1, 36, 13, 0, '#fff', '1'); car(1, 26.5, 15.4, -42, '#fff', '2'); car(1, 22.2, 19.6, -90, '#2ee6c8', '3');
  p.text(48, PH + 14, 'tail in first', 1.8, '#fff');
  panel(2, '3 PARALLEL: level with front car, two locks');
  p.rect(0, PH * 2 + 19.2, 60, 6, '#9aa0a8', 'opacity=".55"'); p.line([[0, PH * 2 + 19.2], [60, PH * 2 + 19.2]], 0.3, '#ddd');
  car(2, 22, 21.5, 0, '#8aa'); car(2, 37, 21.5, 0, '#a88');
  path('M37 15.5 C33 15.5 31 21.5 29.5 21.5', PH * 2);
  car(2, 37, 15.5, 0, '#fff', '1'); car(2, 32.5, 18.2, -20, '#fff', '2'); car(2, 29.5, 21.5, 0, '#2ee6c8', '3');
  p.text(52, PH * 2 + 24.5, 'kerb', 1.8, '#fff');
  return { p, legend: [['', 'yellow = path, numbers = order; under 8 km/h']] };
}

const jobs = [
  ['testcentre-map-A.png', layoutA(false), 3.6],
  ['testcentre-map-A-flows.png', layoutA(true), 3.6],
  ['testcentre-map-B.png', layoutB(), 4.2],
  ['testcentre-parking-moves.png', parking(), 16],
];
const browser = await chromium.launch({ channel: process.env.CHECK_BROWSER ?? 'msedge' });
const ctxt = await browser.newContext({ deviceScaleFactor: 1 });
for (const [name, { p, legend }, sc] of jobs) {
  const svg = p.svg(sc, legend);
  fs.writeFileSync(path.join(out, name.replace('.png', '.svg')), svg);
  const page = await ctxt.newPage();
  const m = svg.match(/width="([\d.]+)" height="([\d.]+)"/);
  await page.setViewportSize({ width: Math.ceil(+m[1]), height: Math.ceil(+m[2]) });
  await page.setContent(`<html><body style="margin:0;background:#14151b">${svg}</body></html>`);
  await page.screenshot({ path: path.join(out, name) });
  await page.close();
  console.log('wrote', name);
}
await browser.close();
