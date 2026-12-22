// brands/makers-a.mjs - CAR MAKERS, sheet A: Vaxhaul, Pugoat, Subaroo, Toyoter, Honder, Renolt,
// Skode, Folksvagon, BMV, Ordi, Volvoh, Chevvy, Minnie, Fyat, Dyehatsu, Suzooki, Hiyundai. Every
// make is a badge with a comic twist on its name (never a copy of the real logo): its emblem is one
// function of (pic, cx, cy, radius) used for the die-cut sticker (radius 6.5) and the board (16).
import { rampOf, rimStops, ovalMask, polyMask, lineMask, fillMask, outline, Mask, CHROME, GOLD } from '../style.mjs';
import { makerDesign, blob, slab, facet, stroke, dot, inked } from '../motifs.mjs';

const WHITE = rampOf('#fbfcfe', 0.4), INK = '#0b0d12';
const ramp = (base) => rimStops(rampOf(base));

// VAXHAUL (Vauxhall): a big upright vacuum cleaner - it sucks up the miles
function vaxhaul(pic, cx, cy, r) {
  stroke(pic, cx + r * 0.15, cy + r * 0.3, cx + r * 0.35, cy - r * 0.8, '#2a2d34', r / 2.6);
  stroke(pic, cx + r * 0.35, cy - r * 0.85, cx + r * 0.95, cy - r * 0.85, '#2a2d34', r / 2.6);
  slab(pic, cx - r * 0.55, cy - r * 0.1, r * 0.95, r * 0.65, '#f0f2f6', 2);
  slab(pic, cx - r * 0.4, cy + r * 0.05, r * 0.65, r * 0.28, '#4c8fd4');
  slab(pic, cx - r * 0.95, cy + r * 0.5, r * 1.9, r * 0.38, '#d8262d', 1);
  blob(pic, cx - r * 0.5, cy + r * 0.95, r * 0.22, r * 0.18, '#2a2d34');
  blob(pic, cx + r * 0.5, cy + r * 0.95, r * 0.22, r * 0.18, '#2a2d34');
}

// PUGOAT (Peugeot): a goat's head side-on, big curled horns - a goat, never a lion
function goat(pic, cx, cy, r) {
  const gold = '#f4c640', horn = '#f4efe0';
  inked(pic, cx - r * 0.1, cy - r * 0.35, cx - r * 0.45, cy - r * 0.95, horn, r / 3);
  inked(pic, cx - r * 0.45, cy - r * 0.95, cx - r * 1.05, cy - r * 0.7, horn, r / 3.4);
  inked(pic, cx - r * 1.05, cy - r * 0.7, cx - r * 1.15, cy - r * 0.2, horn, r / 4);
  facet(pic, [[cx - r * 0.55, cy - r * 0.2], [cx - r * 1.15, cy + r * 0.0], [cx - r * 0.7, cy + r * 0.35]], gold);
  facet(pic, [[cx - r * 0.5, cy - r * 0.3], [cx + r * 0.45, cy - r * 0.55], [cx + r * 1.3, cy + r * 0.25], [cx + r * 1.2, cy + r * 0.65],
    [cx + r * 0.4, cy + r * 0.7], [cx - r * 0.3, cy + r * 0.85], [cx - r * 0.75, cy + r * 0.3]], gold);
  facet(pic, [[cx + r * 0.1, cy + r * 0.7], [cx + r * 0.55, cy + r * 0.75], [cx + r * 0.3, cy + r * 1.15]], '#e8e0c8');
  dot(pic, cx + r * 0.35, cy - r * 0.1, r / 3.5, INK);
  dot(pic, cx + r * 1.1, cy + r * 0.4, r / 4, INK);
}

// SUBAROO (Subaru): a big leaping kangaroo, tail out behind
function subaroo(pic, cx, cy, r) {
  const roo = '#f0b060';
  stroke(pic, cx - r * 0.3, cy + r * 0.4, cx - r * 0.95, cy + r * 0.55, roo, r / 3);
  stroke(pic, cx - r * 0.95, cy + r * 0.55, cx - r * 1.35, cy + r * 0.15, roo, r / 3.4);
  facet(pic, [[cx - r * 0.45, cy + r * 0.5], [cx - r * 0.25, cy - r * 0.35], [cx + r * 0.3, cy - r * 0.55], [cx + r * 0.55, cy - r * 0.05],
    [cx + r * 0.3, cy + r * 0.45]], roo);
  facet(pic, [[cx - r * 0.35, cy + r * 0.2], [cx + r * 0.3, cy + r * 0.4], [cx + r * 1.15, cy + r * 0.85], [cx + r * 0.75, cy + r * 1.0], [cx - r * 0.1, cy + r * 0.8]], roo);
  blob(pic, cx + r * 0.55, cy - r * 0.7, r * 0.3, r * 0.24, roo);
  stroke(pic, cx + r * 0.45, cy - r * 0.85, cx + r * 0.4, cy - r * 1.15, roo, r / 6);
  stroke(pic, cx + r * 0.65, cy - r * 0.88, cx + r * 0.72, cy - r * 1.15, roo, r / 6);
  stroke(pic, cx + r * 0.45, cy - r * 0.3, cx + r * 0.85, cy - r * 0.35, roo, r / 5);
  dot(pic, cx + r * 0.68, cy - r * 0.72, r / 7, INK);
}

// TOYOTER (Toyota): a big wind-up key: two loops, a shaft, a ridged end - a toy
function toyoter(pic, cx, cy, r) {
  const w = pic.width, h = pic.height;
  for (const side of [-1, 1]) {
    const loop = ovalMask(w, h, cx + side * r * 0.62, cy - r * 0.45, r * 0.55, r * 0.45);
    outline(pic, loop, INK);
    fillMask(pic, loop, '#fbfcfe');
    const hole = ovalMask(w, h, cx + side * r * 0.62, cy - r * 0.45, r * 0.25, r * 0.2);
    outline(pic, hole, INK);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hole.has(x, y)) pic.set(x, y, null);
  }
  slab(pic, cx - r * 0.22, cy - r * 0.55, r * 0.44, r * 1.65, '#fbfcfe', 1);
  for (const dy of [0.45, 0.75]) slab(pic, cx - r * 0.55, cy + r * dy, r * 0.33, r * 0.15, '#fbfcfe');
}

// HONDER (Honda): a big red H with a brass horn - honk if you wonder
function honder(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r * 0.85, '#d8262d');
  slab(pic, cx - r * 0.55, cy - r * 0.5, r * 0.22, r, '#fbfcfe');
  slab(pic, cx + r * 0.33, cy - r * 0.5, r * 0.22, r, '#fbfcfe');
  slab(pic, cx - r * 0.55, cy - r * 0.1, r * 1.1, r * 0.2, '#fbfcfe');
  facet(pic, [[cx + r * 0.1, cy - r * 0.85], [cx + r * 0.9, cy - r * 1.1], [cx + r * 0.9, cy - r * 0.5], [cx + r * 0.1, cy - r * 0.65]], '#e8b020');
}

// RENOLT (Renault): a yellow diamond with a lightning bolt - a little jolt
function renolt(pic, cx, cy, r) {
  facet(pic, [[cx, cy - r], [cx + r * 0.75, cy], [cx, cy + r], [cx - r * 0.75, cy]], '#f7c81e');
  facet(pic, [[cx + r * 0.15, cy - r * 0.7], [cx - r * 0.3, cy + r * 0.05], [cx, cy + r * 0.05], [cx - r * 0.15, cy + r * 0.7],
    [cx + r * 0.32, cy - r * 0.1], [cx + r * 0.02, cy - r * 0.1]], '#2a56c8');
}

// SKODE (Skoda): a green disc with code brackets </> - no bugs, probably
function skode(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#1f8f4a');
  const t = r / 6;
  stroke(pic, cx - r * 0.25, cy - r * 0.5, cx - r * 0.7, cy, '#fbfcfe', t);
  stroke(pic, cx - r * 0.7, cy, cx - r * 0.25, cy + r * 0.5, '#fbfcfe', t);
  stroke(pic, cx + r * 0.25, cy - r * 0.5, cx + r * 0.7, cy, '#fbfcfe', t);
  stroke(pic, cx + r * 0.7, cy, cx + r * 0.25, cy + r * 0.5, '#fbfcfe', t);
  stroke(pic, cx + r * 0.12, cy - r * 0.6, cx - r * 0.12, cy + r * 0.6, '#9fe8b0', t);
}

// FOLKSVAGON (Volkswagen): a blue roundel with a covered wagon - the people's wagon
function folksvagon(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#2a56c8');
  blob(pic, cx - r * 0.05, cy - r * 0.1, r * 0.62, r * 0.42, '#f4f1e6');
  slab(pic, cx - r * 0.62, cy + r * 0.12, r * 1.24, r * 0.22, '#8a5a2a');
  for (const dx of [-0.35, 0.4]) blob(pic, cx + r * dx, cy + r * 0.5, r * 0.22, r * 0.22, '#2c2f37');
  stroke(pic, cx + r * 0.6, cy + r * 0.2, cx + r * 0.95, cy + r * 0.3, '#8a5a2a', r / 9);
}

// BMV (BMW): a big steering wheel with a V in the hub - not a roundel
function bmv(pic, cx, cy, r) {
  const ring = ovalMask(pic.width, pic.height, cx, cy, r * 1.0, r * 1.0).minus(ovalMask(pic.width, pic.height, cx, cy, r * 0.66, r * 0.66));
  outline(pic, ovalMask(pic.width, pic.height, cx, cy, r, r), INK);
  fillMask(pic, ovalMask(pic.width, pic.height, cx, cy, r, r), '#2a2d34');
  fillMask(pic, ovalMask(pic.width, pic.height, cx, cy, r * 0.66, r * 0.66), '#e8ecf2');
  fillMask(pic, ring, '#2a2d34');
  for (const dx of [-1, 1]) stroke(pic, cx + dx * r * 0.2, cy + r * 0.05, cx + dx * r * 0.62, cy + r * 0.05, '#7a828f', r / 2.8);
  stroke(pic, cx, cy + r * 0.1, cx, cy + r * 0.62, '#7a828f', r / 2.8);
  blob(pic, cx, cy, r * 0.28, r * 0.28, '#2a7be0');
  stroke(pic, cx - r * 0.14, cy - r * 0.12, cx, cy + r * 0.12, '#fbfcfe', r / 6);
  stroke(pic, cx + r * 0.14, cy - r * 0.12, cx, cy + r * 0.12, '#fbfcfe', r / 6);
}

// ORDI (Audi): two big linked rings with an oar rowing through them
function ordi(pic, cx, cy, r) {
  stroke(pic, cx - r * 1.1, cy + r * 0.85, cx + r * 1.0, cy - r * 0.7, '#9a6a30', r / 2.6);
  facet(pic, [[cx + r * 0.75, cy - r * 0.95], [cx + r * 1.4, cy - r * 0.6], [cx + r * 1.1, cy - r * 0.15], [cx + r * 0.6, cy - r * 0.6]], '#d8262d');
  for (const dx of [-0.45, 0.45]) {
    const ring = ovalMask(pic.width, pic.height, cx + r * dx, cy, r * 0.68, r * 0.68);
    outline(pic, ring, INK);
    fillMask(pic, ring, '#e0e6ee');
    outline(pic, ovalMask(pic.width, pic.height, cx + r * dx, cy, r * 0.38, r * 0.38), INK);
    fillMask(pic, ovalMask(pic.width, pic.height, cx + r * dx, cy, r * 0.38, r * 0.38), '#7a828f');
  }
}

// VOLVOH (Volvo): a big astonished face in a chrome ring, with the arrow off its shoulder: OH!
function volvoh(pic, cx, cy, r) {
  blob(pic, cx - r * 0.1, cy + r * 0.05, r * 0.95, r * 0.95, '#c8d0dc');
  blob(pic, cx - r * 0.1, cy + r * 0.05, r * 0.7, r * 0.7, '#1b2a4a');
  for (const side of [-1, 1]) {
    const eye = ovalMask(pic.width, pic.height, cx - r * 0.1 + side * r * 0.3, cy - r * 0.18, r * 0.2, r * 0.27);
    fillMask(pic, eye, '#fbfcfe');
    dot(pic, cx - r * 0.1 + side * r * 0.3, cy - r * 0.14, r / 4.5, INK);
  }
  const mouth = ovalMask(pic.width, pic.height, cx - r * 0.1, cy + r * 0.38, r * 0.3, r * 0.34);
  fillMask(pic, mouth, '#fbfcfe');
  fillMask(pic, ovalMask(pic.width, pic.height, cx - r * 0.1, cy + r * 0.38, r * 0.14, r * 0.18), '#1b2a4a');
  inked(pic, cx + r * 0.6, cy - r * 0.6, cx + r * 1.2, cy - r * 0.98, '#c8d0dc', r / 3);
  facet(pic, [[cx + r * 1.45, cy - r * 1.1], [cx + r * 0.95, cy - r * 1.05], [cx + r * 1.3, cy - r * 0.6]], '#c8d0dc');
}

// CHEVVY (Chevrolet): a gold bow tie with a curly moustache - dressed to drive
function chevvy(pic, cx, cy, r) {
  facet(pic, [[cx - r, cy - r * 0.45], [cx - r * 0.12, cy - r * 0.1], [cx - r * 0.12, cy + r * 0.1], [cx - r, cy + r * 0.45]], '#e8b020');
  facet(pic, [[cx + r, cy - r * 0.45], [cx + r * 0.12, cy - r * 0.1], [cx + r * 0.12, cy + r * 0.1], [cx + r, cy + r * 0.45]], '#e8b020');
  slab(pic, cx - r * 0.2, cy - r * 0.25, r * 0.4, r * 0.5, '#c89018', 1);
  stroke(pic, cx - r * 0.55, cy + r * 0.8, cx - r * 0.1, cy + r * 0.62, '#4a2c14', r / 7);
  stroke(pic, cx + r * 0.55, cy + r * 0.8, cx + r * 0.1, cy + r * 0.62, '#4a2c14', r / 7);
}

// MINNIE (Mini): a tiny car, front on, carried by big chrome wings
function minnie(pic, cx, cy, r) {
  for (const side of [-1, 1]) {
    facet(pic, [[cx + side * r * 0.45, cy - r * 0.1], [cx + side * r * 1.45, cy - r * 0.85], [cx + side * r * 1.3, cy - r * 0.25],
      [cx + side * r * 1.1, cy + r * 0.1], [cx + side * r * 0.45, cy + r * 0.35]], '#dfe4ec');
  }
  slab(pic, cx - r * 0.5, cy - r * 0.15, r * 1.0, r * 0.7, '#d8262d', 2);
  slab(pic, cx - r * 0.34, cy - r * 0.55, r * 0.68, r * 0.45, '#d8262d', 1);
  slab(pic, cx - r * 0.24, cy - r * 0.47, r * 0.48, r * 0.28, '#9fd3ee');
  dot(pic, cx - r * 0.3, cy + r * 0.2, r / 4, '#fff2a0');
  dot(pic, cx + r * 0.3, cy + r * 0.2, r / 4, '#fff2a0');
  slab(pic, cx - r * 0.2, cy + r * 0.35, r * 0.4, r * 0.12, '#2a2d34');
  slab(pic, cx - r * 0.55, cy + r * 0.5, r * 0.25, r * 0.25, '#2a2d34');
  slab(pic, cx + r * 0.3, cy + r * 0.5, r * 0.25, r * 0.25, '#2a2d34');
}

// FYAT (Fiat): a red disc with a spanner - fix it again, Thursday
function fyat(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#c8202c');
  stroke(pic, cx - r * 0.55, cy + r * 0.55, cx + r * 0.35, cy - r * 0.35, '#dfe4ec', r / 2.8);
  blob(pic, cx + r * 0.5, cy - r * 0.5, r * 0.38, r * 0.38, '#dfe4ec');
  blob(pic, cx + r * 0.62, cy - r * 0.62, r * 0.16, r * 0.16, '#c8202c');
  blob(pic, cx - r * 0.55, cy + r * 0.55, r * 0.26, r * 0.26, '#dfe4ec');
}

// DYEHATSU (Daihatsu): a big tie-dyed top hat
function dyehatsu(pic, cx, cy, r) {
  const cols = ['#d8262d', '#f47b20', '#f7c81e', '#2f9a3a', '#2a56c8', '#8a3fd0'];
  for (let i = 0; i < 6; i++) slab(pic, cx - r * 0.62, cy - r * 1.0 + i * r * 0.22, r * 1.24, r * 0.24, cols[i], i === 0 ? 2 : 0);
  slab(pic, cx - r * 0.62, cy + r * 0.28, r * 1.24, r * 0.16, '#2a2d34');
  slab(pic, cx - r * 1.35, cy + r * 0.42, r * 2.7, r * 0.34, '#2a2d34', 1);
}

// SUZOOKI (Suzuki): a zebra's head side-on, big, facing right - a zoo
function suzooki(pic, cx, cy, r) {
  const w = pic.width, h = pic.height;
  const head = polyMask(w, h, [[cx - r * 0.8, cy - r * 0.5], [cx + r * 0.5, cy - r * 0.6], [cx + r * 1.4, cy + r * 0.2], [cx + r * 1.3, cy + r * 0.7],
    [cx + r * 0.4, cy + r * 0.75], [cx - r * 0.5, cy + r * 0.95], [cx - r * 0.9, cy + r * 0.3]]);
  facet(pic, [[cx - r * 0.5, cy - r * 0.5], [cx - r * 0.3, cy - r * 1.1], [cx + r * 0.1, cy - r * 0.55]], '#fbfcfe');
  outline(pic, head, INK);
  fillMask(pic, head, '#fbfcfe');
  const stripes = lineMask(w, h, [[cx - r * 0.7, cy - r * 0.4, cx - r * 0.35, cy + r * 0.8, r / 2.6], [cx - r * 0.1, cy - r * 0.6, cx + r * 0.25, cy + r * 0.8, r / 2.6],
    [cx + r * 0.5, cy - r * 0.5, cx + r * 0.8, cy + r * 0.2, r / 2.8]]);
  fillMask(pic, new Mask(w, h, (x, y) => head.has(x, y) && stripes.has(x, y)), INK);
  fillMask(pic, ovalMask(w, h, cx + r * 1.1, cy + r * 0.45, r * 0.3, r * 0.3), '#3a3d46');
  dot(pic, cx + r * 0.7, cy - r * 0.15, r / 4, '#f7c81e');
}

// HIYUNDAI (Hyundai): a blue oval with a slanted H and a waving hand: hi there, bye then
function hiyundai(pic, cx, cy, r) {
  blob(pic, cx, cy, r * 1.15, r * 0.8, '#1d3f9a');
  const t = r / 4;
  stroke(pic, cx - r * 0.45, cy - r * 0.45, cx - r * 0.55, cy + r * 0.5, '#fbfcfe', t);
  stroke(pic, cx + r * 0.1, cy - r * 0.45, cx, cy + r * 0.5, '#fbfcfe', t);
  stroke(pic, cx - r * 0.5, cy + r * 0.05, cx + r * 0.05, cy, '#fbfcfe', t);
  blob(pic, cx + r * 0.55, cy - r * 0.2, r * 0.26, r * 0.3, '#f0b890');
  for (const dx of [0.4, 0.55, 0.7]) stroke(pic, cx + r * dx, cy - r * 0.4, cx + r * (dx + 0.04), cy - r * 0.7, '#f0b890', r / 9);
}

const SPEC = [
  ['vaxhaul', vaxhaul, '#c8202c', 'VAXHAUL', '#d8262d', 'SUCKS UP THE MILES.'],
  ['pugoat', goat, '#2a4fa8', 'PUGOAT', '#f0c030', 'A GOAT, NOT A LION.'],
  ['subaroo', subaroo, '#1d3f9a', 'SUBAROO', '#f7c81e', 'HOP IN.'],
  ['toyoter', toyoter, '#c8202c', 'TOYOTER', '#fbfcfe', 'WIND IT UP AND GO.'],
  ['honder', honder, '#2a2d34', 'HONDER', '#d8262d', 'HONK IF YOU WONDER.'],
  ['renolt', renolt, '#2a56c8', 'RENOLT', '#f7c81e', 'A LITTLE JOLT TO THE SYSTEM.'],
  ['skode', skode, '#1f6a3a', 'SKODE', '#9fe8b0', 'NO BUGS. PROBABLY.'],
  ['folksvagon', folksvagon, '#2a56c8', 'FOLKSVAGON', '#fbfcfe', 'THE PEOPLE\'S WAGON.'],
  ['bmv', bmv, '#1d2028', 'BMV', '#2a7be0', 'THE ULTIMATE DRIVING... NEARLY.'],
  ['ordi', ordi, '#9aa1ad', 'ORDI', '#2c3442', 'FOUR RINGS. ONE OAR.'],
  ['volvoh', volvoh, '#1b2a4a', 'VOLVOH', '#c8d0dc', 'SAFE. VERY SAFE. OH.'],
  ['chevvy', chevvy, '#7a5a10', 'CHEVVY', '#f0c030', 'DRESSED TO DRIVE.'],
  ['minnie', minnie, '#1d2028', 'MINNIE', '#c8d0dc', 'SMALL. AND KNOWS IT.'],
  ['fyat', fyat, '#c8202c', 'FYAT', '#fbfcfe', 'FIX IT AGAIN, THURSDAY.'],
  ['dyehatsu', dyehatsu, '#e8e4f0', 'DYEHATSU', '#2a2d34', 'COLOUR YOUR COMMUTE.'],
  ['suzooki', suzooki, '#2a56c8', 'SUZOOKI', '#fbfcfe', 'WILD ABOUT SMALL.'],
  ['hiyundai', hiyundai, '#1d3f9a', 'HIYUNDAI', '#fbfcfe', 'HI THERE. BYE THEN.'],
];

/** The sheet A designs by id. */
export const MAKERS_A = Object.fromEntries(SPEC.map(([id, emblem, base, name, nameTone, slogan]) => [id,
  makerDesign({ emblem, base, rim: base === '#e8e4f0' ? CHROME : ramp(nameTone === '#fbfcfe' ? '#c8d0dc' : nameTone),
    name, nameRamp: rampOf(nameTone, 0.5), slogan, sloganRamp: rampOf(nameTone === '#2c3442' ? '#1d2028' : '#e8ecf2', 0.4) })]));
