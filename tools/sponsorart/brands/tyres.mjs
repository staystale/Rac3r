// brands/tyres.mjs - THE TYRE BRANDS (batch 3): every brand is a tyre with its own comic twist
// (a pirate hat, a thumbs-up, a flat, a chicken...), drawn at sticker and board size from one
// function. The colours nod to each brand's colour in src/cars.ts TYRE_BRANDS.
import { TONES, rampOf, rimStops, ovalMask, polyMask, boxMask, plate, fillMask, outline, bevelFill,
  newPic, lineMask } from '../style.mjs';
import { layoutBoard } from '../motifs.mjs';

const RUBBER = rampOf('#2c2f37'), INK = '#0b0d12', WHITE = rampOf('#fbfcfe', 0.4);

/**
 * A bevelled fill, or a flat one on a sticker-sized thing (a bevel edge on a few pixels is noise).
 * @param pic the Pix
 * @param size px of the thing's radius
 * @param mask the shape
 * @param ramp a rampOf() ramp
 */
function shaded(pic, size, mask, ramp) {
  if (size < 6) fillMask(pic, mask, ramp.mid);
  else bevelFill(pic, mask, ramp);
}

/**
 * A tyre seen face on: a rubber ring with tread nicks, a coloured hub.
 * @param pic the Pix
 * @param cx px
 * @param cy px
 * @param radius px
 * @param hub the hub colour
 */
function tyre(pic, cx, cy, radius, hub) {
  const w = pic.width, h = pic.height;
  const ring = ovalMask(w, h, cx, cy, radius, radius);
  const hole = ovalMask(w, h, cx, cy, radius * 0.6, radius * 0.6);
  outline(pic, ring, INK);
  shaded(pic, radius, ring, RUBBER);
  if (radius > 6) {
    for (let nick = 0; nick < 14; nick++) {
      const angle = nick * Math.PI * 2 / 14;
      pic.set(Math.round(cx + Math.cos(angle) * radius * 0.84), Math.round(cy + Math.sin(angle) * radius * 0.84), '#555a66');
    }
  }
  // (a sticker-sized tyre: a thin rubber ring and a big bright hub, so the colour shows)
  const hubScale = radius < 6 ? 0.66 : 0.5;
  if (radius >= 6) fillMask(pic, hole, '#15171c');
  shaded(pic, radius, ovalMask(w, h, cx, cy, radius * hubScale, radius * hubScale), rampOf(hub));
}

/** A face on the hub: two eyes and a mouth (smile when happy is true). */
function hubFace(pic, cx, cy, radius, happy) {
  const eye = Math.max(1, Math.round(radius * 0.1)), r = radius;
  for (const side of [-1, 1]) pic.rect(Math.round(cx + side * r * 0.2 - eye / 2), Math.round(cy - r * 0.15), eye, eye, INK);
  const y = Math.round(cy + r * 0.2);
  if (happy) pic.path([[cx - r * 0.2, y - 1], [cx, y + Math.max(1, r * 0.1)], [cx + r * 0.2, y - 1]], INK, 1);
  else pic.line(Math.round(cx - r * 0.2), y, Math.round(cx + r * 0.2), y, INK, 1);
}

/** One twist per brand: draws on and round the tyre at (cx, cy, r). */
const TWISTS = {
  kum(pic, cx, cy, r) {
    hubFace(pic, cx, cy, r, true);
    for (const dy of [-0.5, 0, 0.5]) pic.line(Math.round(cx - r * 1.6), Math.round(cy + r * dy), Math.round(cx - r * 1.15), Math.round(cy + r * dy), '#fbfcfe', 1);
  },
  pirrelly(pic, cx, cy, r) {
    const hat = polyMask(pic.width, pic.height, [[cx - r * 1.05, cy - r * 0.6], [cx - r * 0.5, cy - r * 1.15],
      [cx + r * 0.5, cy - r * 1.15], [cx + r * 1.05, cy - r * 0.6], [cx, cy - r * 0.8]]);
    outline(pic, hat, '#000000');
    fillMask(pic, hat, '#1b1b20');
    fillMask(pic, ovalMask(pic.width, pic.height, cx, cy - r * 0.95, Math.max(1, r * 0.14), Math.max(1, r * 0.14)), '#f4f4ee');
    fillMask(pic, boxMask(pic.width, pic.height, Math.round(cx + r * 0.05), Math.round(cy - r * 0.12), Math.max(2, Math.round(r * 0.3)), Math.max(2, Math.round(r * 0.26)), 0), INK);
  },
  goodyeah(pic, cx, cy, r) {
    const fist = boxMask(pic.width, pic.height, Math.round(cx - r * 0.3), Math.round(cy - r * 0.05), Math.round(r * 0.6), Math.round(r * 0.4), 1);
    const thumb = boxMask(pic.width, pic.height, Math.round(cx - r * 0.12), Math.round(cy - r * 0.38), Math.max(2, Math.round(r * 0.22)), Math.round(r * 0.36), 0);
    outline(pic, fist.plus(thumb), INK);
    fillMask(pic, fist.plus(thumb), '#f4c84a');
  },
  mickytomson(pic, cx, cy, r) {
    for (const side of [-1, 1]) {
      const ear = ovalMask(pic.width, pic.height, cx + side * r * 0.85, cy - r * 0.85, r * 0.38, r * 0.38);
      outline(pic, ear, INK);
      fillMask(pic, ear, '#3a3d46');
    }
    hubFace(pic, cx, cy, r, true);
    pic.line(Math.round(cx + r * 0.2), Math.round(cy + r * 0.15), Math.round(cx + r * 0.55), Math.round(cy + r * 0.05), '#fbfcfe', 1);
  },
  goodwrench(pic, cx, cy, r) {
    const handle = lineMask(pic.width, pic.height, [[cx + r * 0.6, cy + r * 0.6, cx + r * 1.5, cy + r * 1.3, Math.max(2, r * 0.3)]]);
    const head = ovalMask(pic.width, pic.height, cx + r * 0.7, cy + r * 0.55, r * 0.55, r * 0.55);
    const jaw = boxMask(pic.width, pic.height, Math.round(cx + r * 0.25), Math.round(cy + r * 0.3), Math.round(r * 0.5), Math.round(r * 0.4), 0);
    const tool = head.plus(handle).minus(jaw);
    outline(pic, tool, INK);
    shaded(pic, r, tool, rampOf('#c4cad4'));
  },
  firestoned(pic, cx, cy, r) {
    for (const [dx, tall, tone] of [[-0.55, 0.8, '#e8501a'], [0, 1.1, '#f08a1a'], [0.55, 0.75, '#e8501a']]) {
      const flame = polyMask(pic.width, pic.height, [[cx + (dx - 0.3) * r, cy - r * 0.7], [cx + dx * r, cy - r * (0.7 + tall)], [cx + (dx + 0.3) * r, cy - r * 0.7]]);
      outline(pic, flame, '#7a1a08');
      fillMask(pic, flame, tone);
    }
    fillMask(pic, boxMask(pic.width, pic.height, Math.round(cx - r * 0.38), Math.round(cy - r * 0.18), Math.round(r * 0.76), Math.max(2, Math.round(r * 0.2)), 0), INK);
  },
  hankuk(pic, cx, cy, r) {
    const brim = ovalMask(pic.width, pic.height, cx, cy - r * 0.8, r * 1.2, r * 0.22);
    const crown = boxMask(pic.width, pic.height, Math.round(cx - r * 0.45), Math.round(cy - r * 1.3), Math.round(r * 0.9), Math.round(r * 0.55), 1);
    outline(pic, brim.plus(crown), INK);
    fillMask(pic, brim.plus(crown), '#8a5a2a');
    fillMask(pic, boxMask(pic.width, pic.height, Math.round(cx - r * 0.45), Math.round(cy - r * 0.92), Math.round(r * 0.9), Math.max(1, Math.round(r * 0.1)), 0), '#c8302a');
    hubFace(pic, cx, cy, r, true);
    fillMask(pic, boxMask(pic.width, pic.height, Math.round(cx - r * 0.3), Math.round(cy + r * 0.12), Math.round(r * 0.6), Math.max(1, Math.round(r * 0.12)), 0), '#4a2c14');
  },
  coopa(pic, cx, cy, r) {
    const hen = ovalMask(pic.width, pic.height, cx, cy - r * 1.0, r * 0.62, r * 0.5);
    outline(pic, hen, INK);
    fillMask(pic, hen, '#f4f1e6');
    fillMask(pic, boxMask(pic.width, pic.height, Math.round(cx - r * 0.1), Math.round(cy - r * 1.6), Math.max(1, Math.round(r * 0.26)), Math.max(1, Math.round(r * 0.22)), 0), '#d8262d');
    fillMask(pic, polyMask(pic.width, pic.height, [[cx + r * 0.55, cy - r * 1.1], [cx + r * 0.95, cy - r * 1.0], [cx + r * 0.55, cy - r * 0.9]]), '#f08a1a');
    pic.set(Math.round(cx + r * 0.3), Math.round(cy - r * 1.1), INK);
  },
  wanlee(pic, cx, cy, r) {
    for (const side of [-1, 1]) pic.line(Math.round(cx + side * r * 0.2 - 1), Math.round(cy - r * 0.2), Math.round(cx + side * r * 0.2 + 1), Math.round(cy), INK, 1);
    pic.line(Math.round(cx - r * 0.2), Math.round(cy + r * 0.25), Math.round(cx + r * 0.2), Math.round(cy + r * 0.25), INK, 1);
    fillMask(pic, ovalMask(pic.width, pic.height, cx + r * 0.95, cy - r * 0.5, Math.max(1, r * 0.14), Math.max(1.4, r * 0.22)), '#7fd8ff');
    fillMask(pic, boxMask(pic.width, pic.height, Math.round(cx - r * 0.95), Math.round(cy - r * 0.9), Math.round(r * 0.5), Math.max(2, Math.round(r * 0.22)), 0), '#f3dcc0');
  },
  avan(pic, cx, cy, r) {
    const van = boxMask(pic.width, pic.height, Math.round(cx - r * 1.2), Math.round(cy - r * 1.35), Math.round(r * 2.4), Math.round(r * 1.05), 1);
    outline(pic, van, INK);
    shaded(pic, r, van, rampOf('#f4f1e6'));
    for (const side of [-1, 1]) fillMask(pic, boxMask(pic.width, pic.height, Math.round(cx + side * r * 0.6 - r * 0.25), Math.round(cy - r * 1.2), Math.max(2, Math.round(r * 0.5)), Math.max(2, Math.round(r * 0.4)), 0), '#9fd3ee');
  },
};

/** The brands whose tyre is not a plain round one: dunflop (flat), mishlin (stack), yokohammer. */
function flatTyre(pic, cx, cy, r) {
  const w = pic.width, h = pic.height;
  const flat = ovalMask(w, h, cx, cy + r * 0.3, r * 1.25, r * 0.7);
  outline(pic, flat, INK);
  shaded(pic, r, flat, RUBBER);
  shaded(pic, r, ovalMask(w, h, cx, cy + r * 0.3, r * 0.6, r * 0.34), rampOf('#4c8fd4'));
  const wing = polyMask(w, h, [[cx - r * 0.2, cy - r * 0.35], [cx - r * 1.2, cy - r * 1.1], [cx - r * 0.8, cy - r * 0.2]]);
  outline(pic, wing, INK);
  fillMask(pic, wing, '#fbfcfe');
  pic.line(Math.round(cx - r * 0.2), Math.round(cy - r * 0.35), Math.round(cx - r * 1.2), Math.round(cy - r * 1.1), '#aab8d0', 1);
  pic.line(Math.round(cx + r * 0.8), Math.round(cy + r * 0.2), Math.round(cx + r * 1.4), Math.round(cy + r * 0.9), '#7fd8ff', 1);
}

function stackTyres(pic, cx, cy, r) {
  const w = pic.width, h = pic.height;
  for (const [i, shift] of [[2, 0.2], [1, -0.3], [0, 0.35]]) {
    const y = cy + r * (0.55 - i * 0.62), x = cx + r * shift;
    const ring = ovalMask(w, h, x, y, r * 0.9, r * 0.38);
    outline(pic, ring, INK);
    shaded(pic, r, ring, RUBBER);
    fillMask(pic, ovalMask(w, h, x, y, r * 0.45, r * 0.16), '#15171c');
  }
  const x = cx + r * 0.35, y = cy - r * 0.7;
  for (const side of [-1, 1]) pic.rect(Math.round(x + side * r * 0.3), Math.round(y - 1), Math.max(1, Math.round(r * 0.14)), Math.max(1, Math.round(r * 0.14)), '#fbfcfe');
}

function hammerTyre(pic, cx, cy, r) {
  const w = pic.width, h = pic.height;
  const handle = lineMask(w, h, [[cx + r * 0.5, cy - r * 1.5, cx + r * 0.9, cy - r * 0.6, Math.max(1, r * 0.2)]]);
  const head = boxMask(w, h, Math.round(cx + r * 0.2), Math.round(cy - r * 0.9), Math.round(r * 1.1), Math.round(r * 0.6), 1);
  outline(pic, handle.plus(head), INK);
  fillMask(pic, handle, '#8a5a2a');
  shaded(pic, r, head, rampOf('#c8302a'));
  pic.line(Math.round(cx - r * 0.8), Math.round(cy - r * 0.9), Math.round(cx - r * 0.5), Math.round(cy - r * 0.6), '#fbfcfe', 1);
}

// per brand: id, label, plate colour, rim, hub colour, name and slogan ramps, slogan
const BRANDS = [
  ['kum', 'KUM', '#e0603a', TONES.yellow, '#f7c81e', 'KUM RAIN OR SHINE.'],
  ['dunflop', 'DUNFLOP', '#4c8fd4', '#fbfcfe', '#4c8fd4', 'FLAT OUT. LITERALLY.'],
  ['pirrelly', 'PIRRELLY', '#f2c21b', TONES.red, '#d8262d', 'GRIP FIT FOR A PIRATE.'],
  ['goodyeah', 'GOOD YEAH', '#2c4fa8', TONES.gold, '#2c4fa8', 'GOOD. YEAH.'],
  ['mickytomson', 'MICKY TOMSON', '#d8453c', '#2a2d34', '#d8453c', 'DRAG STRIP FOR MICE.'],
  ['goodwrench', 'BF GOODWRENCH', '#1d2028', '#fbfcfe', '#c8302a', 'TORQUE WITHOUT THE TEARS.'],
  ['firestoned', 'FIRESTONED', '#8a1d1d', TONES.gold, '#d8b04a', 'HOT RUBBER. COOL HEAD.'],
  ['mishlin', 'MISHLIN', '#2a56c8', TONES.yellow, '#f7c81e', 'STACKS OF GRIP.'],
  ['yokohammer', 'YOKOHAMMER', '#b01820', '#2a2d34', '#fbfcfe', 'NAIL IT.'],
  ['hankuk', 'HANKUK', '#1d3f9a', TONES.red, '#fbfcfe', 'HOWDY, GRIP.'],
  ['coopa', 'COOPA', '#7a2a1a', '#f4ecd0', '#f4ecd0', 'NO FOWL PLAY.'],
  ['wanlee', 'WANLEE', '#c8d4dc', TONES.red, '#e8eef2', 'SLIGHTLY PALE. FULLY ROUND.'],
  ['avan', 'AVAN', '#2a56c8', TONES.red, '#d8262d', 'A VAN. A TYRE. A-OK.'],
];

/** Draws the brand's tyre and twist at (cx, cy, r). */
function brandTyre(pic, id, cx, cy, r, hub) {
  if (id === 'dunflop') return flatTyre(pic, cx, cy, r);
  if (id === 'mishlin') return stackTyres(pic, cx, cy, r);
  tyre(pic, cx, cy, r, hub);
  if (id === 'yokohammer') return hammerTyre(pic, cx, cy, r);
  TWISTS[id](pic, cx, cy, r);
  return undefined;
}

/**
 * The designs of the tyre brands, { id: { sticker, board } }.
 * @returns the table
 */
function build() {
  const table = {};
  for (const [id, name, base, rim, hub, slogan] of BRANDS) {
    const light = rampOf(base).light;
    table[id] = {
      sticker() {
        const pic = newPic(18, 10);
        plate(pic, boxMask(18, 10, 0, 0, 18, 10, 1), 0, rampOf(base));
        outline(pic, boxMask(18, 10, 1, 1, 16, 8, 0), rim);
        brandTyre(pic, id, 9, 5.6, 3.6, hub);
        return pic;
      },
      board() {
        return layoutBoard({ base, rim: rimStops(rampOf(rim)), icon: (pic, a) =>
          brandTyre(pic, id, a.left + a.width / 2, a.top + a.height / 2 + 3, 13, hub),
        name, nameRamp: ['#f2c21b', '#e8e8ee'].includes(base) ? rampOf('#1d2028') : WHITE,
        slogan, sloganRamp: rampOf(light === base ? '#ffffff' : '#fbfcfe', 0.4) });
      },
    };
  }
  return table;
}

export const TYRE_DESIGNS = build();
