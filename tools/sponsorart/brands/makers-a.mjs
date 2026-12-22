// brands/makers-a.mjs - CAR MAKERS, sheet A: Vaxhaul, Pugoat, Subaroo, Toyoter, Honder, Renolt,
// Skode, Folksvagon, BMV, Ordi, Volvoh, Chevvy, Minnie, Fyat, Dyehatsu, Suzooki, Hiyundai. Every
// make is a badge with a comic twist on its name (never a copy of the real logo): its emblem is one
// function of (pic, cx, cy, radius) used for the die-cut sticker (radius 6.5) and the board (16).
import { rampOf, rimStops, ovalMask, polyMask, fillMask, outline, CHROME, GOLD } from '../style.mjs';
import { makerDesign, blob, slab, facet, stroke, dot } from '../motifs.mjs';

const WHITE = rampOf('#fbfcfe', 0.4), INK = '#0b0d12';
const ramp = (base) => rimStops(rampOf(base));

// VAXHAUL (Vauxhall): a red disc with an upright vacuum cleaner - it sucks up the miles
function vaxhaul(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#d8262d');
  slab(pic, cx - r * 0.38, cy - r * 0.3, r * 0.76, r * 0.75, '#f0f2f6', 1);
  slab(pic, cx - r * 0.22, cy - r * 0.05, r * 0.44, r * 0.25, '#4c8fd4');
  stroke(pic, cx, cy - r * 0.3, cx, cy - r * 0.85, '#2a2d34', r / 4);
  stroke(pic, cx, cy - r * 0.85, cx + r * 0.45, cy - r * 0.85, '#2a2d34', r / 4);
  slab(pic, cx - r * 0.7, cy + r * 0.5, r * 1.4, r * 0.28, '#2a2d34');
}

// PUGOAT (Peugeot): a goat rampant on a blue shield, never a lion
function goat(pic, cx, cy, r) {
  facet(pic, [[cx - r * 0.9, cy - r * 0.9], [cx + r * 0.9, cy - r * 0.9], [cx + r * 0.9, cy + r * 0.1],
    [cx, cy + r * 1.05], [cx - r * 0.9, cy + r * 0.1]], '#2a4fa8');
  const gold = '#f4c640';
  stroke(pic, cx - r * 0.2, cy + r * 0.45, cx - r * 0.3, cy + r * 0.88, gold, r / 3.2);
  stroke(pic, cx + r * 0.1, cy + r * 0.45, cx + r * 0.18, cy + r * 0.88, gold, r / 3.2);
  blob(pic, cx - r * 0.1, cy + r * 0.1, r * 0.36, r * 0.52, gold);
  stroke(pic, cx + r * 0.05, cy - r * 0.15, cx + r * 0.6, cy - r * 0.42, gold, r / 3.2);
  stroke(pic, cx + r * 0.12, cy + r * 0.0, cx + r * 0.62, cy - r * 0.1, gold, r / 3.2);
  blob(pic, cx + r * 0.2, cy - r * 0.5, r * 0.3, r * 0.24, gold);
  stroke(pic, cx + r * 0.1, cy - r * 0.68, cx - r * 0.08, cy - r * 0.95, '#fbfcfe', r / 4);
  stroke(pic, cx - r * 0.08, cy - r * 0.95, cx - r * 0.34, cy - r * 0.78, '#fbfcfe', r / 4);
  stroke(pic, cx + r * 0.32, cy - r * 0.68, cx + r * 0.46, cy - r * 0.95, '#fbfcfe', r / 4);
  facet(pic, [[cx + r * 0.3, cy - r * 0.3], [cx + r * 0.42, cy - r * 0.3], [cx + r * 0.36, cy - r * 0.06]], '#fbfcfe');
  dot(pic, cx + r * 0.3, cy - r * 0.55, r / 7, INK);
}

// SUBAROO (Subaru): a blue oval with a kangaroo hopping past the stars
function subaroo(pic, cx, cy, r) {
  blob(pic, cx, cy, r * 1.15, r * 0.85, '#2a56c8');
  const roo = '#f0b060';
  blob(pic, cx - r * 0.1, cy + r * 0.1, r * 0.32, r * 0.46, roo);
  blob(pic, cx + r * 0.2, cy - r * 0.4, r * 0.22, r * 0.2, roo);
  for (const dx of [0.1, 0.28]) stroke(pic, cx + r * dx, cy - r * 0.55, cx + r * (dx + 0.02), cy - r * 0.85, roo, r / 6);
  stroke(pic, cx - r * 0.3, cy + r * 0.4, cx - r * 0.85, cy + r * 0.5, roo, r / 3.5);
  stroke(pic, cx, cy + r * 0.45, cx + r * 0.3, cy + r * 0.62, roo, r / 4);
  for (const [dx, dy] of [[0.65, -0.35], [0.75, 0.1], [-0.75, -0.4]]) dot(pic, cx + r * dx, cy + r * dy, r / 5, '#fff2a0');
}

// TOYOTER (Toyota): a red disc with a big white wind-up key - a toy
function toyoter(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#d8262d');
  const ring = ovalMask(pic.width, pic.height, cx, cy - r * 0.4, r * 0.42, r * 0.42);
  outline(pic, ring, INK);
  fillMask(pic, ring, '#fbfcfe');
  fillMask(pic, ovalMask(pic.width, pic.height, cx, cy - r * 0.4, r * 0.18, r * 0.18), '#d8262d');
  stroke(pic, cx, cy - r * 0.05, cx, cy + r * 0.75, '#fbfcfe', r / 3);
  stroke(pic, cx, cy + r * 0.45, cx + r * 0.4, cy + r * 0.45, '#fbfcfe', r / 3.5);
  stroke(pic, cx, cy + r * 0.75, cx + r * 0.35, cy + r * 0.75, '#fbfcfe', r / 3.5);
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

// BMV (BMW): a quartered roundel in a black steering-wheel ring
function bmv(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#2a2d34');
  blob(pic, cx, cy, r * 0.62, r * 0.62, '#fbfcfe');
  fillMask(pic, ovalMask(pic.width, pic.height, cx, cy, r * 0.62, r * 0.62).minus(
    { has: (x, y) => !((x < cx && y < cy) || (x >= cx && y >= cy)) }), '#2a7be0');
  for (const a of [Math.PI / 2, Math.PI * 0.05, Math.PI * 0.95]) {
    stroke(pic, cx + Math.cos(a) * r * 0.68, cy + Math.sin(a) * r * 0.68, cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95, '#9aa1ad', r / 8);
  }
}

// ORDI (Audi): four linked rings, and an oar rowing through them
function ordi(pic, cx, cy, r) {
  for (let i = 0; i < 4; i++) {
    const x = cx - r * 0.78 + i * r * 0.52;
    outline(pic, ovalMask(pic.width, pic.height, x, cy, r * 0.36, r * 0.36), INK);
    fillMask(pic, ovalMask(pic.width, pic.height, x, cy, r * 0.36, r * 0.36), '#d4dae4');
    fillMask(pic, ovalMask(pic.width, pic.height, x, cy, r * 0.22, r * 0.22), '#2c3442');
  }
  stroke(pic, cx - r * 0.9, cy + r * 0.8, cx + r * 0.9, cy - r * 0.75, '#8a5a2a', r / 7);
  slab(pic, cx + r * 0.62, cy - r * 0.95, r * 0.4, r * 0.3, '#c8302a');
}

// VOLVOH (Volvo): the ring and arrow badge, the ring astonished: OH!
function volvoh(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#c8d0dc');
  blob(pic, cx, cy, r * 0.68, r * 0.68, '#1b2a4a');
  stroke(pic, cx + r * 0.55, cy - r * 0.55, cx + r * 1.0, cy - r * 1.0, '#c8d0dc', r / 3.5);
  const mouth = ovalMask(pic.width, pic.height, cx, cy, r * 0.32, r * 0.36);
  fillMask(pic, mouth, '#fbfcfe');
  fillMask(pic, ovalMask(pic.width, pic.height, cx, cy, r * 0.14, r * 0.18), '#1b2a4a');
}

// CHEVVY (Chevrolet): a gold bow tie with a curly moustache - dressed to drive
function chevvy(pic, cx, cy, r) {
  facet(pic, [[cx - r, cy - r * 0.45], [cx - r * 0.12, cy - r * 0.1], [cx - r * 0.12, cy + r * 0.1], [cx - r, cy + r * 0.45]], '#e8b020');
  facet(pic, [[cx + r, cy - r * 0.45], [cx + r * 0.12, cy - r * 0.1], [cx + r * 0.12, cy + r * 0.1], [cx + r, cy + r * 0.45]], '#e8b020');
  slab(pic, cx - r * 0.2, cy - r * 0.25, r * 0.4, r * 0.5, '#c89018', 1);
  stroke(pic, cx - r * 0.55, cy + r * 0.8, cx - r * 0.1, cy + r * 0.62, '#4a2c14', r / 7);
  stroke(pic, cx + r * 0.55, cy + r * 0.8, cx + r * 0.1, cy + r * 0.62, '#4a2c14', r / 7);
}

// MINNIE (Mini): a winged badge with a tiny car in it
function minnie(pic, cx, cy, r) {
  for (const side of [-1, 1]) {
    facet(pic, [[cx + side * r * 0.35, cy - r * 0.3], [cx + side * r * 1.05, cy - r * 0.75], [cx + side * r * 0.95, cy - r * 0.05],
      [cx + side * r * 0.35, cy + r * 0.15]], '#c8d0dc');
  }
  blob(pic, cx, cy, r * 0.55, r * 0.55, '#1d2028');
  slab(pic, cx - r * 0.38, cy - r * 0.06, r * 0.76, r * 0.3, '#d8262d', 1);
  slab(pic, cx - r * 0.2, cy - r * 0.26, r * 0.4, r * 0.22, '#f0f2f6');
}

// FYAT (Fiat): a red disc with a spanner - fix it again, Thursday
function fyat(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#c8202c');
  stroke(pic, cx - r * 0.55, cy + r * 0.55, cx + r * 0.35, cy - r * 0.35, '#dfe4ec', r / 2.8);
  blob(pic, cx + r * 0.5, cy - r * 0.5, r * 0.38, r * 0.38, '#dfe4ec');
  blob(pic, cx + r * 0.62, cy - r * 0.62, r * 0.16, r * 0.16, '#c8202c');
  blob(pic, cx - r * 0.55, cy + r * 0.55, r * 0.26, r * 0.26, '#dfe4ec');
}

// DYEHATSU (Daihatsu): a tie-dyed top hat
function dyehatsu(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#e8e4f0');
  const cols = ['#d8262d', '#f7c81e', '#2a56c8', '#1f9a4a'];
  slab(pic, cx - r * 0.45, cy - r * 0.8, r * 0.9, r * 1.1, '#fbfcfe', 1);
  for (let i = 0; i < 4; i++) slab(pic, cx - r * 0.45, cy - r * 0.8 + i * r * 0.28, r * 0.9, r * 0.28, cols[i]);
  slab(pic, cx - r * 0.95, cy + r * 0.25, r * 1.9, r * 0.22, '#2a2d34', 1);
}

// SUZOOKI (Suzuki): a zebra's head on a blue disc - a zoo
function suzooki(pic, cx, cy, r) {
  blob(pic, cx, cy, r, r, '#2a56c8');
  for (const side of [-1, 1]) facet(pic, [[cx + side * r * 0.2, cy - r * 0.5], [cx + side * r * 0.65, cy - r * 0.95], [cx + side * r * 0.6, cy - r * 0.3]], '#fbfcfe');
  blob(pic, cx, cy + r * 0.05, r * 0.5, r * 0.7, '#fbfcfe');
  for (const y of [-0.4, 0, 0.4]) {
    stroke(pic, cx - r * 0.5, cy + r * y, cx - r * 0.1, cy + r * (y + 0.08), INK, r / 4);
    stroke(pic, cx + r * 0.5, cy + r * y, cx + r * 0.1, cy + r * (y + 0.08), INK, r / 4);
  }
  slab(pic, cx - r * 0.28, cy + r * 0.45, r * 0.56, r * 0.25, '#3a3d46', 1);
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
