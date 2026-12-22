// brands/makers-b.mjs - CAR MAKERS, sheet B: Lunchia, Citrone, Mershady, Kiya, Porch, Caterpillar,
// Aerial, MacLaren, Freeari, Aston Martyr, Lend Rover, Darcia, Mitsubushy, Madza, Seat, Em-Gee, Doge.
// One emblem function each (pic, cx, cy, radius), a comic twist on the name, never a real logo.
import { rampOf, rimStops, ovalMask, fillMask, outline, CHROME, GOLD } from '../style.mjs';
import { makerDesign, figure, blob, slab, facet, stroke, dot, inked } from '../motifs.mjs';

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

// CITRONE (Citroen): a big lemon with two clear chevrons cut across it
function citrone(pic, cx, cy, r) {
  facet(pic, [[cx - r * 1.45, cy + r * 0.05], [cx - r * 1.0, cy - r * 0.25], [cx - r * 1.0, cy + r * 0.3]], '#e8c020');
  facet(pic, [[cx + r * 1.45, cy + r * 0.05], [cx + r * 1.0, cy - r * 0.25], [cx + r * 1.0, cy + r * 0.3]], '#e8c020');
  blob(pic, cx, cy + r * 0.05, r * 1.25, r * 0.85, '#f7d41e');
  for (const dy of [-0.3, 0.2]) {
    stroke(pic, cx - r * 0.65, cy + r * (dy + 0.3), cx, cy + r * (dy - 0.15), '#b01820', r / 3.2);
    stroke(pic, cx, cy + r * (dy - 0.15), cx + r * 0.65, cy + r * (dy + 0.3), '#b01820', r / 3.2);
  }
  facet(pic, [[cx + r * 0.1, cy - r * 0.8], [cx + r * 0.85, cy - r * 1.1], [cx + r * 0.45, cy - r * 0.6]], '#3aa04a');
}

// MERSHADY (Mercedes): a big bold three-pointed star in big dark sunglasses
function mershady(pic, cx, cy, r) {
  const star = '#8a96ac', hub = [10, 7.6], reach = 6.8;
  const arms = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6].map((angle) => {
    const side = [Math.cos(angle + Math.PI / 2) * 1.6, Math.sin(angle + Math.PI / 2) * 1.6];
    return { colour: star, poly: [[hub[0] + side[0], hub[1] + side[1]],
      [hub[0] + Math.cos(angle) * reach, hub[1] + Math.sin(angle) * reach],
      [hub[0] - side[0], hub[1] - side[1]], hub] };
  });
  figure(pic, cx, cy, r, [...arms,
    { colour: INK, poly: [[7.2, 6.6], [9.7, 6.6], [9.4, 8.6], [7.8, 8.6]] },
    { colour: INK, poly: [[10.3, 6.6], [12.8, 6.6], [12.2, 8.6], [10.6, 8.6]] },
    { colour: INK, line: [9.4, 6.6, 10.6, 6.6, 1.1] },
    { colour: '#8cc8ff', line: [7.9, 7.2, 8.8, 7.2, 1] },
    { colour: '#8cc8ff', line: [11.2, 7.2, 12, 7.2, 1] },
  ]);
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

// PORCH (Porsche): a big rocking chair - please use the front door
function porch(pic, cx, cy, r) {
  const wood = '#c8904a';
  stroke(pic, cx - r * 0.55, cy + r * 0.45, cx - r * 0.75, cy - r * 0.95, wood, r / 3);
  for (let i = 0; i < 3; i++) stroke(pic, cx - r * (0.5 - i * 0.12), cy - r * (0.7 - i * 0.45), cx - r * (0.15 - i * 0.12), cy - r * (0.7 - i * 0.45), wood, r / 4);
  slab(pic, cx - r * 0.6, cy + r * 0.2, r * 1.5, r * 0.3, wood, 1);
  stroke(pic, cx + r * 0.7, cy + r * 0.2, cx + r * 0.7, cy - r * 0.35, wood, r / 3);
  stroke(pic, cx + r * 0.7, cy - r * 0.35, cx + r * 1.05, cy - r * 0.35, wood, r / 3);
  stroke(pic, cx - r * 0.35, cy + r * 0.5, cx - r * 0.5, cy + r * 0.85, wood, r / 3.5);
  stroke(pic, cx + r * 0.6, cy + r * 0.5, cx + r * 0.7, cy + r * 0.85, wood, r / 3.5);
  stroke(pic, cx - r * 1.3, cy + r * 0.8, cx - r * 0.5, cy + r * 1.0, '#8a5a2a', r / 3);
  stroke(pic, cx - r * 0.5, cy + r * 1.0, cx + r * 0.7, cy + r * 1.0, '#8a5a2a', r / 3);
  stroke(pic, cx + r * 0.7, cy + r * 1.0, cx + r * 1.35, cy + r * 0.75, '#8a5a2a', r / 3);
}

// CATERPILLAR (Caterham): a big green caterpillar, a red racing helmet on its head
function caterpillar(pic, cx, cy, r) {
  for (let i = 0; i < 4; i++) {
    const x = cx - r * 1.15 + i * r * 0.55, y = cy + r * 0.2 - Math.sin(i * 1.1) * r * 0.25;
    blob(pic, x, y, r * 0.38, r * 0.38, i % 2 ? '#2f9a3a' : '#48b84a');
    stroke(pic, x, y + r * 0.35, x, y + r * 0.7, INK, r / 5);
  }
  blob(pic, cx + r * 0.9, cy - r * 0.15, r * 0.5, r * 0.5, '#48b84a');
  facet(pic, [[cx + r * 0.38, cy - r * 0.2], [cx + r * 0.5, cy - r * 0.8], [cx + r * 1.2, cy - r * 0.85], [cx + r * 1.4, cy - r * 0.2]], '#d8262d');
  slab(pic, cx + r * 0.85, cy - r * 0.45, r * 0.55, r * 0.15, '#2a2d34');
  dot(pic, cx + r * 1.0, cy - r * 0.05, r / 5, INK);
}

// AERIAL (Ariel): a big car aerial with signal waves both sides
function aerial(pic, cx, cy, r) {
  inked(pic, cx, cy + r * 0.85, cx, cy - r * 0.55, '#dfe4ec', r / 2.8);
  dot(pic, cx, cy - r * 0.8, r * 0.6, '#d8262d');
  slab(pic, cx - r * 0.5, cy + r * 0.72, r * 1.0, r * 0.32, '#2a2d34');
  for (const side of [-1, 1]) for (const k of [0.6, 1.1]) {
    inked(pic, cx + side * r * k, cy - r * (0.8 + k * 0.45), cx + side * r * (k + 0.2), cy - r * 0.8, '#5ac8f0', r / 4);
    inked(pic, cx + side * r * (k + 0.2), cy - r * 0.8, cx + side * r * k, cy - r * (0.8 - k * 0.45), '#5ac8f0', r / 4);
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

// FREEARI (Ferrari): a standing grey donkey: very long upright ears, a long pale muzzle, a dark mane and a tufted tail
function freeari(pic, cx, cy, r) {
  const fur = '#a0a6b0', pale = '#f4efe6', dark = '#3a3f4a';
  const legs = [4.5, 6.6, 10.2, 12.2].map((x) => ({ colour: fur, line: [x, 9, x, 12.6, 1.5] }));
  figure(pic, cx, cy, r, [
    { colour: fur, line: [3.4, 6.8, 1.6, 10, 1.1] },
    { colour: dark, oval: [1.6, 10.4, 0.9, 1.2] },
    ...legs,
    ...[4.5, 6.6, 10.2, 12.2].map((x) => ({ colour: dark, line: [x - 0.5, 12.8, x + 0.5, 12.8, 1] })),
    { colour: fur, oval: [8.2, 7.6, 5.4, 2.7] },
    { colour: fur, poly: [[11, 7], [12, 3.6], [14.4, 3.4], [14, 8]] },
    { colour: fur, poly: [[13, 3.4], [18, 5.2], [18, 7.4], [13.6, 6.8]] },
    { colour: pale, poly: [[15.8, 5.6], [18.2, 5.8], [18.2, 7.6], [15.8, 7.2]] },
    { colour: fur, line: [13, 3.2, 12.4, 0.8, 1.5] },
    { colour: fur, line: [14.6, 3, 15.4, 0.8, 1.5] },
    { colour: dark, line: [12, 4.2, 11.4, 6.6, 1.1] },
    { colour: INK, oval: [14.8, 4.8, 0.5, 0.5] },
  ]);
}

// ASTON MARTYR (Aston Martin): big wings and a halo, nothing else
function astonmartyr(pic, cx, cy, r) {
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      facet(pic, [[cx + side * r * 0.12, cy + r * (0.1 + k * 0.2)], [cx + side * r * (1.5 - k * 0.1), cy + r * (-0.75 + k * 0.45)],
        [cx + side * r * (1.35 - k * 0.1), cy + r * (-0.35 + k * 0.45)], [cx + side * r * 0.12, cy + r * (0.4 + k * 0.2)]], k === 0 ? '#fbfcfe' : '#dfe4ec');
    }
  }
  blob(pic, cx, cy + r * 0.15, r * 0.34, r * 0.5, '#1f8a4a');
  const halo = ovalMask(pic.width, pic.height, cx, cy - r * 0.62, r * 0.6, r * 0.2);
  outline(pic, halo, '#8a6a08');
  fillMask(pic, halo, '#f7d84a');
  fillMask(pic, ovalMask(pic.width, pic.height, cx, cy - r * 0.62, r * 0.32, r * 0.08), '#1f6a3a');
}

// LEND ROVER (Land Rover): a big flat hand held out with a gold key resting on the palm
function lendrover(pic, cx, cy, r) {
  slab(pic, cx - r * 1.25, cy + r * 0.45, r * 2.5, r * 0.5, '#f0b890', 2);
  for (let i = 0; i < 3; i++) slab(pic, cx + r * 0.85, cy + r * (0.15 + i * 0.1), r * 0.55, r * 0.14, '#f0b890');
  slab(pic, cx - r * 1.35, cy + r * 0.2, r * 0.5, r * 0.35, '#f0b890', 1);
  const bow = ovalMask(pic.width, pic.height, cx - r * 0.1, cy - r * 0.55, r * 0.5, r * 0.5);
  outline(pic, bow, INK);
  fillMask(pic, bow, '#f2c030');
  const hole = ovalMask(pic.width, pic.height, cx - r * 0.1, cy - r * 0.55, r * 0.2, r * 0.2);
  fillMask(pic, hole, '#1f5a3a');
  slab(pic, cx - r * 0.26, cy - r * 0.1, r * 0.34, r * 0.6, '#f2c030');
  slab(pic, cx + r * 0.05, cy + r * 0.1, r * 0.3, r * 0.14, '#f2c030');
  slab(pic, cx + r * 0.05, cy + r * 0.28, r * 0.3, r * 0.14, '#f2c030');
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

// MADZA (Mazda): a big red angry face - mad about zoom
function madza(pic, cx, cy, r) {
  blob(pic, cx, cy, r * 1.05, r * 0.95, '#d8262d');
  for (const side of [-1, 1]) {
    stroke(pic, cx + side * r * 0.85, cy - r * 0.62, cx + side * r * 0.15, cy - r * 0.18, '#1b1b22', r / 3);
    blob(pic, cx + side * r * 0.42, cy - r * 0.0, r * 0.26, r * 0.2, '#fbfcfe');
    dot(pic, cx + side * r * 0.36, cy + r * 0.02, r / 4, INK);
  }
  slab(pic, cx - r * 0.55, cy + r * 0.38, r * 1.1, r * 0.35, '#fbfcfe', 1);
  for (const dx of [-0.25, 0.0, 0.25]) stroke(pic, cx + r * dx, cy + r * 0.4, cx + r * dx, cy + r * 0.7, INK, 1);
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

// DOGE (Dodge): a big shiba face front-on in sunglasses - such car, much wow
function doge(pic, cx, cy, r) {
  for (const side of [-1, 1]) facet(pic, [[cx + side * r * 0.45, cy - r * 0.45], [cx + side * r * 1.0, cy - r * 1.05], [cx + side * r * 1.05, cy - r * 0.15]], '#d89848');
  blob(pic, cx, cy + r * 0.1, r * 1.05, r * 0.85, '#e8b060');
  blob(pic, cx, cy + r * 0.45, r * 0.62, r * 0.42, '#fbf3e0');
  blob(pic, cx, cy + r * 0.3, r * 0.2, r * 0.14, INK);
  slab(pic, cx - r * 0.85, cy - r * 0.32, r * 1.7, r * 0.4, '#0b0d12', 2);
  dot(pic, cx - r * 0.5, cy - r * 0.2, r / 4, '#8cc8ff');
  dot(pic, cx + r * 0.4, cy - r * 0.2, r / 4, '#8cc8ff');
  facet(pic, [[cx - r * 0.12, cy + r * 0.7], [cx + r * 0.12, cy + r * 0.7], [cx, cy + r * 1.0]], '#e8607a');
}

const SPEC = [
  ['lunchia', lunchia, '#2a56c8', 'LUNCHIA', '#fbfcfe', 'ITALIAN FOR PACKED LUNCH.'],
  ['citrone', citrone, '#1f7a4a', 'CITRONE', '#f7d41e', 'WHEN LIFE GIVES YOU LEMONS.'],
  ['mershady', mershady, '#2a2d34', 'MERSHADY', '#c8d0dc', 'COOL IN THE SHADE.'],
  ['kiya', kiya, '#c8202c', 'KIYA', '#fbfcfe', 'THE KEY TO IT.'],
  ['porch', porch, '#1d2028', 'PORCH', '#e8b020', 'PLEASE USE THE FRONT DOOR.'],
  ['caterpillar', caterpillar, '#f7c81e', 'CATERPILLAR', '#1f6a3a', 'EATS CORNERS FOR BREAKFAST.'],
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
  makerDesign({ emblem, base, rim: base === '#f7c81e' ? ramp('#1f6a3a') : ramp(nameTone),
    name, nameRamp: rampOf(nameTone, 0.5), slogan,
    sloganRamp: rampOf(['#2a2d34', '#1d2028'].includes(nameTone) ? '#2a2d34' : '#e8ecf2', 0.4) })]));
