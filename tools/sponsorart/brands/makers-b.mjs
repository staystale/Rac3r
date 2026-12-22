// brands/makers-b.mjs - CAR MAKERS, sheet B: Lunchia, Citrone, Mershady, Kiya, Porch, Caterpillar,
// Aerial, MacLaren, Freeari, Aston Martyr, Lend Rover, Darcia, Mitsubushy, Madza, Seat, Em-Gee, Doge.
// One emblem function each (pic, cx, cy, radius), a comic twist on the name, never a real logo.
import { rampOf, rimStops, ovalMask, fillMask, outline, CHROME, GOLD } from '../style.mjs';
import { makerDesign, blob, slab, facet, stroke, dot } from '../motifs.mjs';

const INK = '#0b0d12';
const ramp = (base) => rimStops(rampOf(base));

// LUNCHIA (Lancia): a blue shield with a sandwich on it - italian for packed lunch
function lunchia(pic, cx, cy, r) {
  facet(pic, [[cx - r * 0.95, cy - r * 0.9], [cx + r * 0.95, cy - r * 0.9], [cx + r * 0.95, cy + r * 0.1], [cx, cy + r * 1.05], [cx - r * 0.95, cy + r * 0.1]], '#2a56c8');
  slab(pic, cx - r * 0.7, cy - r * 0.55, r * 1.4, r * 0.3, '#e8b060', 1);
  slab(pic, cx - r * 0.75, cy - r * 0.25, r * 1.5, r * 0.18, '#3aa04a');
  slab(pic, cx - r * 0.7, cy - r * 0.07, r * 1.4, r * 0.18, '#d8262d');
  slab(pic, cx - r * 0.7, cy + r * 0.11, r * 1.4, r * 0.3, '#e8b060', 1);
}

// CITRONE (Citroen): a lemon with the double chevron cut into it
function citrone(pic, cx, cy, r) {
  facet(pic, [[cx - r * 1.1, cy], [cx - r * 0.7, cy - r * 0.2], [cx - r * 0.7, cy + r * 0.2]], '#e8c020');
  facet(pic, [[cx + r * 1.1, cy], [cx + r * 0.7, cy - r * 0.2], [cx + r * 0.7, cy + r * 0.2]], '#e8c020');
  blob(pic, cx, cy, r * 0.95, r * 0.72, '#f7d41e');
  for (const dy of [-0.05, 0.3]) {
    stroke(pic, cx - r * 0.5, cy + r * (dy + 0.25), cx, cy + r * (dy - 0.2), '#6a2a08', r / 3.5);
    stroke(pic, cx, cy + r * (dy - 0.2), cx + r * 0.5, cy + r * (dy + 0.25), '#6a2a08', r / 3.5);
  }
  facet(pic, [[cx + r * 0.1, cy - r * 0.7], [cx + r * 0.6, cy - r * 1.05], [cx + r * 0.3, cy - r * 0.55]], '#3aa04a');
}

// MERSHADY (Mercedes): a three-pointed star in a ring, wearing sunglasses
function mershady(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#c8d0dc');
  blob(pic, cx, cy, r * 0.78, r * 0.78, '#2a2d34');
  for (const a of [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]) {
    facet(pic, [[cx, cy], [cx + Math.cos(a - 0.25) * r * 0.6, cy + Math.sin(a - 0.25) * r * 0.6],
      [cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78], [cx + Math.cos(a + 0.25) * r * 0.6, cy + Math.sin(a + 0.25) * r * 0.6]], '#dfe4ec');
  }
  slab(pic, cx - r * 0.62, cy - r * 0.2, r * 1.24, r * 0.3, '#0b0d12', 1);
  dot(pic, cx - r * 0.4, cy - r * 0.15, r / 6, '#8cc8ff');
  dot(pic, cx + r * 0.25, cy - r * 0.15, r / 6, '#8cc8ff');
}

// KIYA (Kia): a red oval and a chrome key - the key to it
function kiya(pic, cx, cy, r) {
  blob(pic, cx, cy, r * 1.15, r * 0.8, '#c8202c');
  const ring = ovalMask(pic.width, pic.height, cx - r * 0.55, cy, r * 0.32, r * 0.32);
  outline(pic, ring, INK);
  fillMask(pic, ring, '#e8ecf2');
  fillMask(pic, ovalMask(pic.width, pic.height, cx - r * 0.55, cy, r * 0.13, r * 0.13), '#c8202c');
  stroke(pic, cx - r * 0.25, cy, cx + r * 0.75, cy, '#e8ecf2', r / 3);
  stroke(pic, cx + r * 0.45, cy, cx + r * 0.45, cy + r * 0.3, '#e8ecf2', r / 3);
  stroke(pic, cx + r * 0.7, cy, cx + r * 0.7, cy + r * 0.3, '#e8ecf2', r / 3);
}

// PORCH (Porsche): a crest with a house porch and a rocking chair
function porch(pic, cx, cy, r) {
  facet(pic, [[cx - r * 0.9, cy - r * 0.9], [cx + r * 0.9, cy - r * 0.9], [cx + r * 0.9, cy + r * 0.1], [cx, cy + r * 1.05], [cx - r * 0.9, cy + r * 0.1]], '#e8b020');
  facet(pic, [[cx - r * 0.8, cy - r * 0.35], [cx, cy - r * 0.8], [cx + r * 0.8, cy - r * 0.35]], '#c8302a');
  slab(pic, cx - r * 0.7, cy - r * 0.3, r * 0.18, r * 0.75, '#f4f1e6');
  slab(pic, cx + r * 0.52, cy - r * 0.3, r * 0.18, r * 0.75, '#f4f1e6');
  slab(pic, cx - r * 0.8, cy + r * 0.42, r * 1.6, r * 0.18, '#8a5a2a');
  stroke(pic, cx - r * 0.2, cy + r * 0.38, cx - r * 0.2, cy - r * 0.05, '#2a1a0a', r / 7);
  stroke(pic, cx - r * 0.2, cy + r * 0.2, cx + r * 0.22, cy + r * 0.2, '#2a1a0a', r / 7);
}

// CATERPILLAR (Caterham): a green caterpillar in a red racing helmet on a yellow disc
function caterpillar(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#f7c81e');
  for (let i = 0; i < 3; i++) blob(pic, cx - r * 0.6 + i * r * 0.36, cy + r * 0.3, r * 0.26, r * 0.26, i % 2 ? '#2f9a3a' : '#48b84a');
  blob(pic, cx + r * 0.52, cy + r * 0.02, r * 0.34, r * 0.34, '#48b84a');
  facet(pic, [[cx + r * 0.2, cy - r * 0.1], [cx + r * 0.3, cy - r * 0.5], [cx + r * 0.7, cy - r * 0.5], [cx + r * 0.85, cy - r * 0.1]], '#d8262d');
  dot(pic, cx + r * 0.65, cy + r * 0.05, r / 6, INK);
  for (let i = 0; i < 3; i++) stroke(pic, cx - r * 0.6 + i * r * 0.36, cy + r * 0.55, cx - r * 0.6 + i * r * 0.36, cy + r * 0.78, INK, r / 9);
}

// AERIAL (Ariel): a car aerial with signal waves
function aerial(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#2a2d34');
  stroke(pic, cx - r * 0.3, cy + r * 0.8, cx - r * 0.3, cy - r * 0.3, '#c8d0dc', r / 4);
  dot(pic, cx - r * 0.3, cy - r * 0.4, r * 0.4, '#d8262d');
  for (const k of [0.45, 0.8]) {
    stroke(pic, cx + r * (k - 0.1), cy - r * (k * 0.9), cx + r * k, cy - r * (k * 0.3), '#7fd8ff', r / 6);
    stroke(pic, cx + r * k, cy - r * (k * 0.3), cx + r * (k - 0.05), cy + r * (k * 0.25), '#7fd8ff', r / 6);
  }
}

// MACLAREN (McLaren): an orange mac - a raincoat with a hood - in the rain
function maclaren(pic, cx, cy, r) {
  facet(pic, [[cx - r * 0.55, cy - r * 0.35], [cx + r * 0.55, cy - r * 0.35], [cx + r * 0.85, cy + r * 0.95], [cx - r * 0.85, cy + r * 0.95]], '#f47b20');
  blob(pic, cx, cy - r * 0.5, r * 0.42, r * 0.4, '#f47b20');
  blob(pic, cx, cy - r * 0.45, r * 0.22, r * 0.22, '#1d2028');
  stroke(pic, cx, cy - r * 0.2, cx, cy + r * 0.9, '#a84a08', r / 8);
  for (const dy of [0.15, 0.45, 0.75]) dot(pic, cx + r * 0.14, cy + r * dy, r / 6, '#1d2028');
  for (const [dx, dy] of [[-0.9, -0.8], [0.8, -0.7], [-0.95, 0.1], [0.95, 0.3]]) stroke(pic, cx + r * dx, cy + r * dy, cx + r * (dx - 0.1), cy + r * (dy + 0.3), '#7fd8ff', r / 8);
}

// FREEARI (Ferrari): a prancing donkey on a yellow shield, "free"
function freeari(pic, cx, cy, r) {
  facet(pic, [[cx - r * 0.9, cy - r * 0.9], [cx + r * 0.9, cy - r * 0.9], [cx + r * 0.9, cy + r * 0.1], [cx, cy + r * 1.05], [cx - r * 0.9, cy + r * 0.1]], '#f7c81e');
  const body = '#2a2d34';
  blob(pic, cx - r * 0.1, cy + r * 0.0, r * 0.38, r * 0.3, body);
  blob(pic, cx + r * 0.32, cy - r * 0.38, r * 0.22, r * 0.2, body);
  for (const dx of [0.28, 0.46]) stroke(pic, cx + r * dx, cy - r * 0.5, cx + r * (dx + 0.02), cy - r * 0.9, body, r / 7);
  for (const [x0, y0, x1, y1] of [[-0.35, 0.2, -0.5, 0.65], [-0.1, 0.25, -0.1, 0.7], [0.1, 0.1, 0.4, 0.3], [0.2, -0.1, 0.5, -0.05]]) {
    stroke(pic, cx + r * x0, cy + r * y0, cx + r * x1, cy + r * y1, body, r / 6);
  }
  stroke(pic, cx - r * 0.45, cy - r * 0.05, cx - r * 0.7, cy + r * 0.25, body, r / 7);
}

// ASTON MARTYR (Aston Martin): a winged badge with a halo - he suffers for style
function astonmartyr(pic, cx, cy, r) {
  for (const side of [-1, 1]) {
    facet(pic, [[cx + side * r * 0.3, cy - r * 0.1], [cx + side * r * 1.05, cy - r * 0.55], [cx + side * r * 1.0, cy - r * 0.05],
      [cx + side * r * 0.35, cy + r * 0.3]], '#c8d0dc');
  }
  blob(pic, cx, cy + r * 0.05, r * 0.5, r * 0.42, '#1f6a3a');
  const halo = ovalMask(pic.width, pic.height, cx, cy - r * 0.62, r * 0.42, r * 0.13);
  outline(pic, halo, '#8a6a08');
  fillMask(pic, halo, '#f7d84a');
  fillMask(pic, ovalMask(pic.width, pic.height, cx, cy - r * 0.62, r * 0.22, r * 0.06), '#1f6a3a');
}

// LEND ROVER (Land Rover): a green oval with an open hand lending a key
function lendrover(pic, cx, cy, r) {
  blob(pic, cx, cy, r * 1.15, r * 0.8, '#1f6a3a');
  slab(pic, cx - r * 0.85, cy + r * 0.05, r * 0.9, r * 0.4, '#f0b890', 1);
  blob(pic, cx - r * 0.2, cy, r * 0.5, r * 0.2, '#f0b890');
  stroke(pic, cx - r * 0.1, cy - r * 0.1, cx + r * 0.7, cy - r * 0.1, '#f2c030', r / 4);
  blob(pic, cx + r * 0.75, cy - r * 0.1, r * 0.22, r * 0.22, '#f2c030');
  stroke(pic, cx + r * 0.2, cy - r * 0.1, cx + r * 0.2, cy + r * 0.12, '#f2c030', r / 5);
}

// DARCIA (Dacia): a blue disc, a top hat and a monocle - a gentleman of small means
function darcia(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#2a4fa8');
  slab(pic, cx - r * 0.42, cy - r * 0.85, r * 0.84, r * 0.9, '#1b1b22', 1);
  slab(pic, cx - r * 0.42, cy - r * 0.2, r * 0.84, r * 0.14, '#c8302a');
  slab(pic, cx - r * 0.85, cy + r * 0.02, r * 1.7, r * 0.2, '#1b1b22', 1);
  const mon = ovalMask(pic.width, pic.height, cx + r * 0.25, cy + r * 0.55, r * 0.26, r * 0.26);
  outline(pic, mon, '#8a6a08');
  fillMask(pic, mon, '#bfe6f6');
  stroke(pic, cx + r * 0.3, cy + r * 0.8, cx + r * 0.55, cy + r * 1.0, '#f7d84a', r / 9);
}

// MITSUBUSHY (Mitsubishi): three red diamonds, each sprouting a bush
function mitsubushy(pic, cx, cy, r) {
  for (const [dx, dy] of [[0, -0.35], [-0.55, 0.45], [0.55, 0.45]]) {
    facet(pic, [[cx + r * dx, cy + r * (dy - 0.5)], [cx + r * (dx + 0.42), cy + r * dy], [cx + r * dx, cy + r * (dy + 0.5)], [cx + r * (dx - 0.42), cy + r * dy]], '#d8262d');
    blob(pic, cx + r * dx, cy + r * (dy - 0.55), r * 0.3, r * 0.2, '#2f9a3a');
    dot(pic, cx + r * (dx - 0.1), cy + r * (dy - 0.6), r / 7, '#58c868');
  }
}

// MADZA (Mazda): a winged disc with an angry face - mad about zoom
function madza(pic, cx, cy, r) {
  for (const side of [-1, 1]) {
    facet(pic, [[cx + side * r * 0.45, cy - r * 0.15], [cx + side * r * 1.1, cy - r * 0.5], [cx + side * r * 1.0, cy + r * 0.15], [cx + side * r * 0.45, cy + r * 0.2]], '#c8d0dc');
  }
  blob(pic, cx, cy, r * 0.62, r * 0.62, '#2a2d4a');
  for (const side of [-1, 1]) {
    stroke(pic, cx + side * r * 0.45, cy - r * 0.38, cx + side * r * 0.1, cy - r * 0.15, '#fbfcfe', r / 5);
    dot(pic, cx + side * r * 0.26, cy - r * 0.05, r / 4.5, '#fbfcfe');
  }
  stroke(pic, cx - r * 0.3, cy + r * 0.35, cx + r * 0.3, cy + r * 0.35, '#d8262d', r / 5);
}

// SEAT (Seat): a seat on an orange disc - take one
function seat(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#f47b20');
  slab(pic, cx - r * 0.5, cy - r * 0.85, r * 1.0, r * 1.0, '#d8262d', 2);
  slab(pic, cx - r * 0.7, cy + r * 0.1, r * 1.4, r * 0.4, '#b01820', 1);
  slab(pic, cx - r * 0.3, cy - r * 0.95, r * 0.6, r * 0.25, '#2a2d34', 1);
  slab(pic, cx - r * 0.6, cy + r * 0.5, r * 0.18, r * 0.3, '#2a2d34');
  slab(pic, cx + r * 0.42, cy + r * 0.5, r * 0.18, r * 0.3, '#2a2d34');
}

// EM-GEE (MG): a red octagon with a microphone - the emcee
function emgee(pic, cx, cy, r) {
  const k = 0.42;
  facet(pic, [[cx - r * k, cy - r], [cx + r * k, cy - r], [cx + r, cy - r * k], [cx + r, cy + r * k], [cx + r * k, cy + r],
    [cx - r * k, cy + r], [cx - r, cy + r * k], [cx - r, cy - r * k]], '#c8202c');
  blob(pic, cx, cy - r * 0.35, r * 0.3, r * 0.34, '#9aa1ad');
  stroke(pic, cx - r * 0.25, cy - r * 0.35, cx + r * 0.25, cy - r * 0.35, '#5a6070', r / 9);
  stroke(pic, cx, cy - r * 0.05, cx, cy + r * 0.7, '#dfe4ec', r / 3.5);
  slab(pic, cx - r * 0.38, cy + r * 0.62, r * 0.76, r * 0.2, '#dfe4ec');
}

// DOGE (Dodge): a shiba's head in sunglasses - such car, much wow
function doge(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#2a56c8');
  for (const side of [-1, 1]) facet(pic, [[cx + side * r * 0.25, cy - r * 0.45], [cx + side * r * 0.7, cy - r * 0.95], [cx + side * r * 0.65, cy - r * 0.2]], '#e0a050');
  blob(pic, cx, cy + r * 0.05, r * 0.62, r * 0.6, '#e8b060');
  blob(pic, cx, cy + r * 0.32, r * 0.36, r * 0.28, '#fbf3e0');
  blob(pic, cx, cy + r * 0.22, r * 0.12, r * 0.09, INK);
  slab(pic, cx - r * 0.55, cy - r * 0.22, r * 1.1, r * 0.3, '#0b0d12', 1);
  dot(pic, cx - r * 0.32, cy - r * 0.15, r / 6, '#8cc8ff');
  dot(pic, cx + r * 0.28, cy - r * 0.15, r / 6, '#8cc8ff');
}

const SPEC = [
  ['lunchia', lunchia, '#2a56c8', 'LUNCHIA', '#fbfcfe', 'ITALIAN FOR PACKED LUNCH.'],
  ['citrone', citrone, '#f7d41e', 'CITRONE', '#2a2d34', 'WHEN LIFE GIVES YOU LEMONS.'],
  ['mershady', mershady, '#2a2d34', 'MERSHADY', '#c8d0dc', 'COOL IN THE SHADE.'],
  ['kiya', kiya, '#c8202c', 'KIYA', '#fbfcfe', 'THE KEY TO IT.'],
  ['porch', porch, '#1d2028', 'PORCH', '#e8b020', 'PLEASE USE THE FRONT DOOR.'],
  ['caterpillar', caterpillar, '#1f6a3a', 'CATERPILLAR', '#f7c81e', 'EATS CORNERS FOR BREAKFAST.'],
  ['aerial', aerial, '#2a2d34', 'AERIAL', '#7fd8ff', 'TUNED FOR SPEED.'],
  ['maclaren', maclaren, '#f47b20', 'MACLAREN', '#1d2028', 'ALWAYS RAIN-READY.'],
  ['freeari', freeari, '#f7c81e', 'FREEARI', '#2a2d34', 'FREE TO A GOOD HOME*'],
  ['astonmartyr', astonmartyr, '#1f6a3a', 'ASTON MARTYR', '#f7d84a', 'SUFFERS FOR STYLE.'],
  ['lendrover', lendrover, '#1f5a3a', 'LEND ROVER', '#fbfcfe', 'SPARE KEYS INCLUDED.'],
  ['darcia', darcia, '#2a4fa8', 'DARCIA', '#fbfcfe', 'A TRUTH UNIVERSALLY AFFORDABLE.'],
  ['mitsubushy', mitsubushy, '#c8202c', 'MITSUBUSHY', '#fbfcfe', 'TRIMMED FOR SPEED.'],
  ['madza', madza, '#2a2d4a', 'MADZA', '#d8262d', 'MAD ABOUT ZOOM.'],
  ['seat', seat, '#f47b20', 'SEAT', '#1d2028', 'TAKE A SEAT.'],
  ['emgee', emgee, '#c8202c', 'EM-GEE', '#fbfcfe', 'TAKE THE MIC.'],
  ['doge', doge, '#2a56c8', 'DOGE', '#fbfcfe', 'SUCH CAR. MUCH WOW.'],
];

/** The sheet B designs by id. */
export const MAKERS_B = Object.fromEntries(SPEC.map(([id, emblem, base, name, nameTone, slogan]) => [id,
  makerDesign({ emblem, base, rim: base === '#f7d41e' || base === '#f7c81e' ? ramp('#2a2d34') : ramp(nameTone),
    name, nameRamp: rampOf(nameTone, 0.5), slogan,
    sloganRamp: rampOf(['#2a2d34', '#1d2028'].includes(nameTone) ? '#2a2d34' : '#e8ecf2', 0.4) })]));
