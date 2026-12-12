// render/cargoroll.ts - EACH TRAILER'S OWN SIDE AND ROOF (?cargoroll; docs/specs/cargo.md). Every
// cargo trailer rolled to the same grey box on its side; now each draws as itself at every roll
// stage. The rolled body (render/rollbody.ts) is made from a
// profile (the roof line along the length, render/carprofile.ts), how round its section is, and a
// side picture painted from them. A cargo trailer's spec carries `cargo` (physics/cargo.ts), and
// with ?cargoroll the three come from its own: a profile for each (a flatbed's low deck with its
// load standing on it, a tanker's barrel, a tarpaulin's dome ...), a roundness (a barrel rolls
// round, a container is a box), and a side painted over the base: corrugated container, strapped
// pipes, wrapped pallets, a barrel's rings and shading, bark and bunks, a tarpaulin's ribs, the
// cars of a transporter. Without the switch nothing here is read.
import { FIX } from '../core/fixes.ts';
import { DECK_CAR_HEIGHT_M, DECK_FLOOR_M, TRANSPORTER_CARS, TRANSPORTER_HEIGHT_M }
  from '../physics/loadcars.ts';
import { makeCar } from '../vehicle.ts';
import type { CarProfile } from './carprofile.ts';
import { DYNAMIC_CARGO } from './deckpieces.ts';
import type { RenderCarSpec } from './types.ts';

const DECK_M = 1.25;   // m: the deck every trailer stands its load on (the curtainsider's floor)

/**
 * A trailer's roof line: its low ends (the deck) and its load between two shares of the length.
 * @param from the load's tail end, share
 * @param upto its nose end, share
 * @param high its top, m up
 * @param slope the share of the length its ends slope over (0: square)
 * @returns the profile
 */
function loaded(from: number, upto: number, high: number, slope = 0): CarProfile {
  const roof: [number, number][] = [[0, DECK_M]];
  if (slope > 0) roof.push([from, DECK_M + (high - DECK_M) * 0.5], [from + slope, high]);
  else roof.push([from, DECK_M], [from + 0.005, high]);
  if (slope > 0) roof.push([upto - slope, high], [upto, DECK_M + (high - DECK_M) * 0.5]);
  else roof.push([upto - 0.005, high], [upto, DECK_M]);
  roof.push([1, DECK_M]);
  return { len: 13.6, waist: DECK_M, glass: [0, 0], windows: [], roof };
}

/** Each cargo's roof line (the curtainsider's own is the plain trailer's). */
const PROFILES: Record<string, CarProfile> = {
  'flatbed-pipes': loaded(0.07, 0.92, 2.7),
  'flatbed-pallets': loaded(0.06, 0.93, 3.0),
  'flatbed-container': loaded(0.04, 0.95, 3.85),
  box: loaded(0.01, 0.99, 4.0),
  'tanker-fuel': loaded(0.03, 0.96, 3.7, 0.012),
  'tanker-milk': loaded(0.03, 0.96, 3.7, 0.012),
  'haulage-logs': loaded(0.1, 0.9, 3.1),
  'military-tarp': loaded(0.03, 0.97, 3.55, 0.04),
  'transporter-loaded': loaded(0.02, 0.97, TRANSPORTER_HEIGHT_M),
  'transporter-empty': loaded(0.02, 0.97, 3.0),
};

// a flatbed, timber or military trailer with its load all off: the deck alone
const BARE_DECK: CarProfile = { len: 13.6, waist: DECK_M, glass: [0, 0], windows: [],
  roof: [[0, DECK_M], [1, DECK_M]] };

/** How round each section is, 0 a box .. 1 a barrel (what rollbody rounds the cross-section by). */
const ROUND: Record<string, number> = {
  'flatbed-pipes': 0.35, 'flatbed-pallets': 0.08, 'flatbed-container': 0.04, box: 0.05,
  'tanker-fuel': 0.95, 'tanker-milk': 0.95, 'haulage-logs': 0.3, 'military-tarp': 0.55,
  'transporter-loaded': 0.1, 'transporter-empty': 0.1,
};

/**
 * Whether a spec draws with its own cargo's roll body.
 * @param spec the car as drawn
 * @returns true for a cargo trailer with ?cargoroll
 */
export const hasCargoRoll = (spec: { cargo?: string }): boolean =>
  !!FIX.cargoroll && !!spec.cargo && (!!PROFILES[spec.cargo] || spec.cargo.endsWith(':bare'));

/**
 * Whether a cargo's load is its pieces, drawn one by one over the bare rolled deck (?cargoloose,
 * render/deckpieces.ts), so the rolled body shows exactly what is still aboard.
 * @param cargo the cargo id
 * @returns true for a flatbed's pallets, pipes or container, and the timber trailer's logs
 */
const isPieceLoad = (cargo: string): boolean => !!FIX.cargoloose && DYNAMIC_CARGO.test(cargo);

/**
 * A cargo trailer's own profile.
 * @param cargo the cargo id
 * @returns the profile, or undefined
 */
export const cargoProfile = (cargo: string): CarProfile | undefined =>
  isPieceLoad(cargo) ? BARE_DECK
    : PROFILES[cargo] ?? (cargo.endsWith(':bare') ? BARE_DECK : undefined);

/**
 * How round a cargo trailer's section is.
 * @param cargo the cargo id
 * @returns 0..1
 */
export const cargoRound = (cargo: string): number => ROUND[cargo] ?? 0.05;

/** A rect painter on a picture's pixels (its 2 px margin as carprofile.ts pictureOf). */
function painterOf(img: ImageData) {
  const data = img.data;
  return (x: number, y: number, wide: number, tall: number, rgb: number) => {
    const left = Math.max(0, 2 + Math.round(x)), top = Math.max(0, 2 + Math.round(y));
    const right = Math.min(img.width, left + Math.max(1, Math.round(wide)));
    const bottom = Math.min(img.height, top + Math.max(1, Math.round(tall)));
    for (let row = top; row < bottom; row++) for (let col = left; col < right; col++) {
      const idx = (row * img.width + col) * 4;
      if (data[idx + 3] === 0) continue;
      data[idx] = rgb >> 16; data[idx + 1] = (rgb >> 8) & 255; data[idx + 2] = rgb & 255;
    }
  };
}

type Paint = ReturnType<typeof painterOf>;
/** The measures a side painter works in: the picture's length and height, px; px a m. */
interface Frame { len: number; hig: number; scale: number }

/** Row of a height (m up). */
const rowOf = (frame: Frame, metres: number) => frame.hig - metres * frame.scale;
/** Column of a share of the length. */
const colOf = (frame: Frame, share: number) => share * frame.len;

/**
 * The chassis under the load: the deck's band, dark rails.
 * @param paint the painter
 * @param frame the measures
 * @param colour the deck's colour
 */
function deckBand(paint: Paint, frame: Frame, colour: number): void {
  paint(0, rowOf(frame, DECK_M), frame.len, frame.scale * 0.35, colour);
  paint(0, rowOf(frame, DECK_M) + frame.scale * 0.35, frame.len, 1, 0x2a2d34);
}

/** A shaded barrel's side: lighter above, darker below, rings and domes. */
function barrel(paint: Paint, frame: Frame, fuel: boolean): void {
  const steel = fuel ? 0xe4e5e1 : 0xc9ccd4, band = fuel ? 0xd4561c : 0x2f5fa8;
  const top = rowOf(frame, 3.7), bottom = rowOf(frame, DECK_M + 0.15), tall = bottom - top;
  const left = colOf(frame, 0.04), wide = colOf(frame, 0.92);
  paint(left, top, wide, tall, steel);
  paint(left, top, wide, tall * 0.18, 0xffffff);
  paint(left, top + tall * 0.7, wide, tall * 0.3, fuel ? 0xb9bbb6 : 0x9fa3ae);
  for (const share of [0.18, 0.68]) paint(colOf(frame, share), top, 3, tall, band);
  for (const share of [0.14, 0.32, 0.5, 0.66, 0.8]) {
    paint(colOf(frame, share), top - frame.scale * 0.1, 4, 2, 0x4a4f58);
  }
  deckBand(paint, frame, 0x5a5f69);
}

/** A container: corrugations, its rear doors, twist-lock castings. */
function container(paint: Paint, frame: Frame): void {
  const left = colOf(frame, 0.04), wide = colOf(frame, 0.91);
  const top = rowOf(frame, 3.85), tall = rowOf(frame, DECK_M) - top;
  paint(left, top, wide, tall, 0xa8431f);
  for (let x = left; x < left + wide; x += 2) paint(x, top, 1, tall, 0x8c3618);
  paint(left, top, wide, 1, 0xc25a30);
  paint(left, top + tall - 1, wide, 1, 0x6a2a12);
  paint(left, top, 2, tall, 0x6a2a12);
  paint(left + 4, top + 2, 1, tall - 4, 0x4a1c0a);
  for (const share of [0.04, 0.3, 0.64, 0.95]) paint(colOf(frame, share), top + tall - 2, 3, 3,
      0x1c1e24);
  deckBand(paint, frame, 0x8a8f98);
}

/** Strapped pipes: a silver barrel of tubes, the dark straps. */
function pipes(paint: Paint, frame: Frame): void {
  const top = rowOf(frame, 2.7), tall = rowOf(frame, DECK_M) - top;
  paint(colOf(frame, 0.07), top, colOf(frame, 0.85), tall, 0x6f757e);
  for (let y = top + 2; y < top + tall - 2; y += 4) paint(colOf(frame, 0.07), y, colOf(frame,
      0.85), 1, 0xa9aeb6);
  for (const share of [0.2, 0.45, 0.7]) paint(colOf(frame, share), top, 2, tall, 0x2a2d34);
  paint(colOf(frame, 0.07), top, 1, tall, 0x5a4030);
  paint(colOf(frame, 0.92), top, 1, tall, 0x5a4030);
  deckBand(paint, frame, 0x8a8f98);
}

/** Wrapped pallets: pale wrapped blocks with a strap and seams between. */
function pallets(paint: Paint, frame: Frame): void {
  const top = rowOf(frame, 3.0), tall = rowOf(frame, DECK_M) - top, step = colOf(frame, 0.1) + 1;
  for (let bay = 0, x = colOf(frame, 0.06); x < colOf(frame, 0.93) - 2; bay++, x += step) {
    paint(x, top, step - 1, tall, bay % 2 ? 0xd9d6c8 : 0xcfcab8);
    paint(x + Math.round(step / 2), top, 1, tall, 0x3a3d45);
  }
  paint(colOf(frame, 0.06), top + tall * 0.5, colOf(frame, 0.87), 1, 0x2a2d34);
  deckBand(paint, frame, 0x8a8f98);
}

/** A freight box: white panels, ribs, a blue stripe, vents. */
function freightBox(paint: Paint, frame: Frame): void {
  const top = rowOf(frame, 4.0), tall = rowOf(frame, DECK_M) - top;
  paint(0, top, frame.len, tall, 0xf2f3ef);
  for (let x = colOf(frame, 0.06); x < frame.len - 4; x += colOf(frame, 0.09)) paint(x, top, 1,
      tall, 0xd8dad4);
  paint(colOf(frame, 0.04), top + tall * 0.45, colOf(frame, 0.86), 3, 0x1d3f8f);
  for (const share of [0.2, 0.5, 0.75]) paint(colOf(frame, share), top + 2, colOf(frame, 0.06), 3,
      0xbcd6e8);
  paint(0, top, frame.len, 1, 0x8a9099);
  deckBand(paint, frame, 0x5a5f69);
}

/** A timber trailer: bark-striped logs between the bunks' dark posts. */
function timber(paint: Paint, frame: Frame): void {
  const top = rowOf(frame, 3.1), tall = rowOf(frame, DECK_M) - top;
  paint(colOf(frame, 0.1), top, colOf(frame, 0.8), tall, 0x6a4a2c);
  for (let y = top + 1; y < top + tall - 1; y += 3) paint(colOf(frame, 0.1), y, colOf(frame, 0.8),
      1, 0x8a6a42);
  for (const share of [0.12, 0.35, 0.58, 0.8]) paint(colOf(frame, share), top - 1, 2, tall + 1,
      0x2a2d34);
  paint(colOf(frame, 0.1), top, 1, tall, 0xc9a46a);
  paint(colOf(frame, 0.9) - 1, top, 1, tall, 0xc9a46a);
  deckBand(paint, frame, 0x3a3d45);
}

/** A tarpaulin over crates: olive, ribbed, hem along the bottom. */
function tarp(paint: Paint, frame: Frame): void {
  const top = rowOf(frame, 3.55), tall = rowOf(frame, DECK_M) - top;
  paint(colOf(frame, 0.03), top, colOf(frame, 0.94), tall, 0x59653f);
  paint(colOf(frame, 0.03), top, colOf(frame, 0.94), 2, 0x6b7a4c);
  for (let x = colOf(frame, 0.05); x < colOf(frame, 0.95); x += colOf(frame, 0.07)) paint(x, top,
      1, tall, 0x3e472d);
  paint(colOf(frame, 0.03), top + tall - 3, colOf(frame, 0.94), 3, 0x8a7a52);
  deckBand(paint, frame, 0x4a5238);
}

/** One car on a deck, from the side: its paint, a window band, two wheels. */
function carOn(paint: Paint, frame: Frame,
  spot: { left: number; wide: number; base: number; colour: number }): void {
  const tall = frame.scale * DECK_CAR_HEIGHT_M, top = rowOf(frame, spot.base) - tall;
  paint(spot.left, top + tall * 0.35, spot.wide, tall * 0.65, spot.colour);
  paint(spot.left + spot.wide * 0.22, top, spot.wide * 0.5, tall * 0.4, spot.colour);
  paint(spot.left + spot.wide * 0.27, top + 1, spot.wide * 0.4, tall * 0.3, 0x15171d);
  for (const wheel of [0.15, 0.7]) {
    paint(spot.left + spot.wide * wheel, top + tall - 3, 3, 3, 0x16171c);
  }
}

/** A roster car's paint as 0xRRGGBB. */
const paintOf = (carId: string): number =>
  parseInt(String(makeCar(carId).spec.paint || '#888888').slice(1, 7), 16);

/**
 * A car transporter: two decks of frame, loaded or empty (its cars painted in one line unless the
 * load's own pieces draw them).
 */
function transporter(paint: Paint, frame: Frame, withCars: boolean, paintCars: boolean): void {
  const high = withCars ? TRANSPORTER_HEIGHT_M : 3.0, top = rowOf(frame, high);
  const tall = rowOf(frame, DECK_M) - top;
  paint(colOf(frame, 0.02), top, colOf(frame, 0.95), tall, 0x23252b);
  for (const metres of [DECK_M + 0.1, 2.7]) paint(colOf(frame, 0.02), rowOf(frame, metres),
    colOf(frame, 0.95), 2, 0x7a808a);
  for (const share of [0.02, 0.33, 0.66, 0.96]) paint(colOf(frame, share), top, 2, tall, 0x5a5f69);
  paint(colOf(frame, 0.02), top, colOf(frame, 0.95), 1, 0x7a808a);
  if (paintCars) {
    for (const entry of TRANSPORTER_CARS) {
      const length = makeCar(entry.id).spec.len, metres = 13.6;
      carOn(paint, frame, { left: colOf(frame, (entry.along + metres / 2 - length / 2) / metres),
        wide: colOf(frame, length / metres), base: DECK_FLOOR_M[entry.deck],
        colour: paintOf(entry.id) });
    }
  }
  deckBand(paint, frame, 0x5a5f69);
}

/**
 * Paints a cargo trailer's own side over the base side picture (render/carprofile.ts
 * paintSideProfile): the load's look from the side, the trailer's wheels left as they are.
 * @param spec the car as drawn (its cargo)
 * @param img the side picture's pixels
 * @param lengthPx the picture's body length, px
 * @param heightPx its height, px
 * @param scale px a metre
 */
export function paintCargoSide(spec: RenderCarSpec, img: ImageData, lengthPx: number,
  heightPx: number, scale: number): void {
  const paint = painterOf(img), frame: Frame = { len: lengthPx, hig: heightPx, scale };
  if (spec.cargo && isPieceLoad(spec.cargo)) {
    deckBand(paint, frame, 0x5a5f69);
    return;
  }
  // (the wheels are painted last by the caller's own pass: nothing here covers them - the deck's
  // band is above the tyres)
  switch (spec.cargo) {
    case 'tanker-fuel': barrel(paint, frame, true); break;
    case 'tanker-milk': barrel(paint, frame, false); break;
    case 'flatbed-container': container(paint, frame); break;
    case 'flatbed-pipes': pipes(paint, frame); break;
    case 'flatbed-pallets': pallets(paint, frame); break;
    case 'box': freightBox(paint, frame); break;
    case 'haulage-logs': timber(paint, frame); break;
    case 'military-tarp': tarp(paint, frame); break;
    // (with ?cargoloose the cars are the load's own pieces, drawn on the rolled body)
    case 'transporter-loaded': transporter(paint, frame, true, !FIX.cargoloose); break;
    case 'transporter-empty': transporter(paint, frame, false, false); break;
    default: break;
  }
}
