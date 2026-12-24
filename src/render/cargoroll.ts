// render/cargoroll.ts - EACH TRAILER'S OWN SIDE AND ROOF (docs/specs/cargo.md). Every
// cargo trailer rolled to the same grey box on its side; now each draws as itself at every roll
// stage. The rolled body (render/rollbody.ts) is made from a
// profile (the roof line along the length, render/carprofile.ts), how round its section is, and a
// side picture painted from them. A cargo trailer's spec carries `cargo` (physics/cargo.ts), and
// the three come from its own: a profile for each (a flatbed's low deck with its
// load standing on it, a tanker's barrel, a tarpaulin's dome ...), a roundness (a barrel rolls
// round, a container is a box), and a side painted over the base: corrugated container, strapped
// pipes, wrapped pallets, a barrel's rings and shading, bark and bunks, a tarpaulin's ribs, the
// cars of a transporter.
import { TRANSPORTER_HEIGHT_M } from '../physics/loadcars.ts';
import type { CarProfile } from './carprofile.ts';
import { DYNAMIC_CARGO } from './deckpieces.ts';
import { colourNumber, tankPaint, type TankLiquid } from './tankpaint.ts';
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

/**
 * The plain curtainsider's profile (drawn rolled): the box from its deck (~1.25 m) to its roof
 * (~4.0 m) the whole length, no glass; low at each end only where its chassis rails show.
 */
export const CURTAIN_PROFILE: CarProfile = { len: 13.6, waist: 1.25, glass: [0, 0], windows: [],
  roof: [[0, 1.25], [0.01, 4.0], [0.99, 4.0], [1, 1.25]] };

/**
 * The touring caravan's body from the side (the drawbar is drawn apart: render/caravansprite.ts):
 * the floor 0.45 m up, the roof 2.5 m, the rounded nose and tail, its side windows and the
 * panoramic front window (physics/towbodies.ts: 3.95 m long).
 */
const CARAVAN_PROFILE: CarProfile = { len: 3.95, glass: [0, 0],
  windows: [[0.12, 0.3, 1.55, 2.1], [0.45, 0.62, 1.55, 2.1], [0.89, 0.97, 1.6, 2.15]],
  roof: [[0, 0.45], [0.012, 2.3], [0.04, 2.5], [0.93, 2.5], [0.985, 2.3], [1, 1.2]] };

/**
 * The two-horse box from the side (physics/towbodies.ts: 3.4 m long): the floor 0.55 m up, a roof
 * 2.3 m high rounding off at the tail and the nose, the horses' small high windows and the tack
 * room's window.
 */
const HORSEBOX_PROFILE: CarProfile = { len: 3.4, glass: [0, 0],
  windows: [[0.2, 0.3, 1.65, 2.05], [0.42, 0.52, 1.65, 2.05], [0.9, 0.96, 1.6, 2.1]],
  roof: [[0, 0.55], [0.012, 2.15], [0.05, 2.3], [0.84, 2.3], [0.93, 2.2], [0.985, 1.9], [1, 1.1]] };

/**
 * The small box trailer from the side (physics/towbodies.ts: 2.4 m long): the floor 0.45 m up,
 * steel sides to 0.95 m, a tarp heap at the nose end, no glass.
 */
const BOXTRAILER_PROFILE: CarProfile = { len: 2.4, glass: [0, 0], windows: [],
  roof: [[0, 0.45], [0.01, 0.95], [0.5, 0.95], [0.56, 1.15], [0.9, 1.15], [0.95, 0.95],
    [0.99, 0.95], [1, 0.6]] };

/**
 * The boat on its trailer from the side (physics/towbodies.ts: 4.5 m long): the hull's keel on
 * the bunks 0.55 m up, the sheer line 1.35 m at the stern rising to 1.55 m at the bow, the
 * windscreen.
 */
const BOAT_PROFILE: CarProfile = { len: 4.5, glass: [0, 0], windows: [[0.46, 0.52, 1.35, 1.7]],
  roof: [[0, 0.7], [0.012, 1.35], [0.5, 1.3], [0.8, 1.45], [0.95, 1.55], [1, 1.1]] };

/**
 * The car trailer with its hatchback from the side (physics/towbodies.ts: 4.6 m long): the deck
 * 0.5 m up, the car's bonnet, glasshouse and tail rising to 1.45 m.
 */
const CARFLAT_PROFILE: CarProfile = { len: 4.6, glass: [0, 0], windows: [[0.45, 0.62, 1.2, 1.4]],
  roof: [[0, 0.5], [0.012, 0.62], [0.1, 0.62], [0.16, 1.0], [0.3, 1.25], [0.4, 1.45],
    [0.65, 1.45], [0.76, 1.2], [0.92, 0.9], [0.97, 0.62], [1, 0.5]] };

/**
 * The livestock trailer from the side (physics/towbodies.ts: 4.2 m long): the floor 0.55 m up, a
 * slatted body to a roof 2.4 m high, rounding off at the nose.
 */
const LIVESTOCK_PROFILE: CarProfile = { len: 4.2, glass: [0, 0], windows: [],
  roof: [[0, 0.55], [0.012, 2.2], [0.05, 2.4], [0.9, 2.4], [0.97, 2.2], [1, 1.2]] };

/**
 * The builder's tipper from the side (physics/towbodies.ts: 2.4 m long): the floor 0.5 m up, steel
 * sides to 1.05 m, a heap of sand to 1.3 m, the head board higher at the nose.
 */
const TIPPER_PROFILE: CarProfile = { len: 2.4, glass: [0, 0], windows: [],
  roof: [[0, 0.5], [0.01, 1.05], [0.2, 1.05], [0.28, 1.3], [0.78, 1.3], [0.88, 1.05],
    [0.96, 1.05], [0.97, 1.4], [1, 1.4]] };

/** Each cargo's roof line (the curtainsider's own is the plain trailer's). */
const PROFILES: Record<string, CarProfile> = {
  caravan: CARAVAN_PROFILE,
  tipper: TIPPER_PROFILE,
  livestock: LIVESTOCK_PROFILE,
  carflat: CARFLAT_PROFILE,
  boat: BOAT_PROFILE,
  boxtrailer: BOXTRAILER_PROFILE,
  horsebox: HORSEBOX_PROFILE,
  'flatbed-pipes': loaded(0.07, 0.92, 2.7),
  'flatbed-pallets': loaded(0.06, 0.93, 3.0),
  'flatbed-container': loaded(0.04, 0.95, 3.85),
  box: loaded(0.01, 0.99, 4.0),
  'tanker-fuel': loaded(0.03, 0.96, 3.7, 0.012),
  'tanker-milk': loaded(0.03, 0.96, 3.7, 0.012),
  'tanker-oil': loaded(0.03, 0.96, 3.7, 0.012),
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
  'tanker-fuel': 0.95, 'tanker-milk': 0.95, 'tanker-oil': 0.95, 'haulage-logs': 0.3,
  'military-tarp': 0.55,
  'transporter-loaded': 0.1, 'transporter-empty': 0.1, caravan: 0.12,
  horsebox: 0.1, boxtrailer: 0.05, boat: 0.45,
  carflat: 0.1, livestock: 0.1, tipper: 0.05,
};

/**
 * Whether a spec draws with its own cargo's roll body.
 * @param spec the car as drawn
 * @returns true for a cargo trailer
 */
export const hasCargoRoll = (spec: { cargo?: string }): boolean =>
  !!spec.cargo && (!!PROFILES[spec.cargo] || spec.cargo.endsWith(':bare'));

/**
 * Whether a cargo's load is its pieces, drawn one by one over the bare rolled deck
 * (render/deckpieces.ts), so the rolled body shows exactly what is still aboard.
 * @param cargo the cargo id
 * @returns true for a flatbed's pallets, pipes or container, and the timber trailer's logs
 */
const isPieceLoad = (cargo: string): boolean => DYNAMIC_CARGO.test(cargo);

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
function barrel(paint: Paint, frame: Frame, liquid: TankLiquid): void {
  const look = tankPaint(liquid), steel = colourNumber(look.steel), band = colourNumber(look.band);
  const top = rowOf(frame, 3.7), bottom = rowOf(frame, DECK_M + 0.15), tall = bottom - top;
  const left = colOf(frame, 0.04), wide = colOf(frame, 0.92);
  paint(left, top, wide, tall, steel);
  paint(left, top, wide, tall * 0.18, 0xffffff);
  paint(left, top + tall * 0.7, wide, tall * 0.3, colourNumber(look.shade));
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

/** A car transporter: two decks of frame, loaded or empty (the load's own pieces draw its cars). */
function transporter(paint: Paint, frame: Frame, withCars: boolean): void {
  const high = withCars ? TRANSPORTER_HEIGHT_M : 3.0, top = rowOf(frame, high);
  const tall = rowOf(frame, DECK_M) - top;
  paint(colOf(frame, 0.02), top, colOf(frame, 0.95), tall, 0x23252b);
  for (const metres of [DECK_M + 0.1, 2.7]) paint(colOf(frame, 0.02), rowOf(frame, metres),
    colOf(frame, 0.95), 2, 0x7a808a);
  for (const share of [0.02, 0.33, 0.66, 0.96]) paint(colOf(frame, share), top, 2, tall, 0x5a5f69);
  paint(colOf(frame, 0.02), top, colOf(frame, 0.95), 1, 0x7a808a);
  deckBand(paint, frame, 0x5a5f69);
}

/** A touring caravan's side: the skirt, the stripe, the door, the roof rail and the lamps. */
function caravanSide(paint: Paint, frame: Frame, stripe: number): void {
  const { scale } = frame, skirt = rowOf(frame, 0.8);
  paint(0, skirt, frame.len, scale * 0.35, 0x5f646c);
  paint(0, skirt + scale * 0.35, frame.len, 1, 0x2a2d34);
  paint(colOf(frame, 0.04), rowOf(frame, 1.45), colOf(frame, 0.9), Math.max(2, scale * 0.12),
    stripe);
  paint(0, rowOf(frame, 2.5), colOf(frame, 0.95), 1, 0xf6f4ec);
  const left = colOf(frame, 0.66), wide = colOf(frame, 0.09), top = rowOf(frame, 2.15);
  const tall = rowOf(frame, 0.85) - top;
  paint(left, top, wide, 1, 0x9a9890);
  paint(left, top + tall, wide, 1, 0x9a9890);
  paint(left, top, 1, tall, 0x9a9890);
  paint(left + wide - 1, top, 1, tall, 0x9a9890);
  paint(left + wide - 4, rowOf(frame, 1.45), 2, 3, 0xcbd0d6);
  paint(0, rowOf(frame, 1.15), 2, 3, 0xc8342a);
  paint(frame.len - 2, rowOf(frame, 1.15), 2, 2, 0xe2a02c);
}

/**
 * The horse box's side: the dark kick board with its two wheel arches and the tyres' tops, the
 * stripe, the rear ramp's hinge seam, the horses' window bars, the tack room's door and handle.
 * @param paint the painter
 * @param frame the measures
 * @param stripe the stripe colour
 */
function horseboxSide(paint: Paint, frame: Frame, stripe: number): void {
  const { scale } = frame, metre = (share: number) => share * frame.len;
  paint(0, rowOf(frame, 1.05), frame.len, scale * 0.5, 0x555b65);
  paint(0, rowOf(frame, 1.05) + scale * 0.5, frame.len, 1, 0x2a2d34);
  // the wheel arches (the axles 1.1 m apart, behind the middle by the nose share's lever)
  for (const share of [0.276, 0.6]) {
    const left = metre(share) - scale * 0.42;
    paint(left, rowOf(frame, 0.95), scale * 0.84, scale * 0.42, 0x1c1e23);
    paint(left + scale * 0.1, rowOf(frame, 0.8), scale * 0.64, scale * 0.27, 0x14151a);
    paint(left + scale * 0.32, rowOf(frame, 0.7), scale * 0.2, scale * 0.12, 0x6b7380);
  }
  paint(colOf(frame, 0.02), rowOf(frame, 1.85), colOf(frame, 0.96), Math.max(2, scale * 0.1),
    stripe);
  paint(0, rowOf(frame, 2.3), colOf(frame, 0.95), 1, 0xf6f4ec);
  // the rear ramp's seam and hinge
  paint(colOf(frame, 0.045), rowOf(frame, 2.2), 1, rowOf(frame, 0.6) - rowOf(frame, 2.2), 0x6d727a);
  paint(colOf(frame, 0.045), rowOf(frame, 1.2), 3, 2, 0xcbd0d6);
  // bars across the horses' windows
  for (const [from, upto] of [[0.2, 0.3], [0.42, 0.52]]) {
    for (let bar = 0; bar < 3; bar++) {
      paint(colOf(frame, from + (upto - from) * (bar + 0.5) / 3), rowOf(frame, 2.05), 1,
        scale * 0.4, 0x9aa0aa);
    }
  }
  // the tack room's door and handle
  const door = colOf(frame, 0.72), wide = colOf(frame, 0.12), top = rowOf(frame, 2.05);
  const tall = rowOf(frame, 0.75) - top;
  paint(door, top, wide, 1, 0x7d838c);
  paint(door, top + tall, wide, 1, 0x7d838c);
  paint(door, top, 1, tall, 0x7d838c);
  paint(door + wide - 1, top, 1, tall, 0x7d838c);
  paint(door + wide - 4, rowOf(frame, 1.4), 2, 3, 0xcbd0d6);
  paint(0, rowOf(frame, 1.35), 2, 3, 0xc8342a);
  paint(frame.len - 2, rowOf(frame, 1.35), 2, 2, 0xe2a02c);
}

/**
 * The small box trailer's side: galvanised panel with its ribs, the top rail, the corner posts,
 * the mudguard over the one wheel and the tail lamp.
 * @param paint the painter
 * @param frame the measures
 */
function boxtrailerSide(paint: Paint, frame: Frame): void {
  const { scale } = frame;
  paint(0, rowOf(frame, 0.95), frame.len, scale * 0.5, 0x8d939c);
  for (let rib = 1; rib < 8; rib++) {
    paint(colOf(frame, rib / 8), rowOf(frame, 0.95), 1, scale * 0.5, 0x6d737c);
  }
  paint(0, rowOf(frame, 0.95), frame.len, 2, 0xc9ced6);
  paint(0, rowOf(frame, 0.45) - 1, frame.len, 2, 0x2f3238);
  // (the mudguard over the one wheel, 0.4 of the length from the tail)
  const guard = colOf(frame, 0.4) - scale * 0.42;
  paint(guard, rowOf(frame, 0.78), scale * 0.84, scale * 0.12, 0x3b4048);
  paint(guard + 2, rowOf(frame, 0.66), scale * 0.8, scale * 0.2, 0x14151a);
  paint(0, rowOf(frame, 0.8), 2, 3, 0xc8342a);
  paint(frame.len - 2, rowOf(frame, 0.8), 2, 2, 0xe2a02c);
}

/**
 * The boat's side: the white hull with its blue stripe and boot-top, the trailer's frame and the
 * fender over its one wheel, the outboard at the stern and the bow roller.
 * @param paint the painter
 * @param frame the measures
 * @param stripe the stripe colour
 */
function boatSide(paint: Paint, frame: Frame, stripe: number): void {
  const { scale } = frame;
  paint(0, rowOf(frame, 0.95), frame.len, scale * 0.25, stripe);
  paint(0, rowOf(frame, 0.7), frame.len, scale * 0.12, 0x1f3a5a);
  paint(0, rowOf(frame, 1.35), colOf(frame, 0.97), 1, 0xf6f4ec);
  // the trailer's rail under the hull and the fender over the wheel (0.44 of the length from the
  // stern)
  paint(0, rowOf(frame, 0.55), frame.len, scale * 0.12, 0x3b4048);
  const fender = colOf(frame, 0.44) - scale * 0.4;
  paint(fender, rowOf(frame, 0.8), scale * 0.8, scale * 0.14, 0x3b4048);
  paint(fender + 2, rowOf(frame, 0.66), scale * 0.76, scale * 0.22, 0x14151a);
  // the outboard motor behind the transom, the bow roller and the lamps
  paint(0, rowOf(frame, 1.25), 3, scale * 0.7, 0x23262c);
  paint(frame.len - 3, rowOf(frame, 1.0), 3, 3, 0xc9ced6);
  paint(0, rowOf(frame, 0.62), 2, 3, 0xc8342a);
}

/**
 * The car trailer's side: the low steel deck with its fender and the tilt-bed's wheels, and the
 * red hatchback's side: body, glass, door line, wheels, a strap over the roof.
 * @param paint the painter
 * @param frame the measures
 * @param stripe the car's colour
 */
function carflatSide(paint: Paint, frame: Frame, stripe: number): void {
  const { scale } = frame;
  paint(0, rowOf(frame, 0.62), frame.len, scale * 0.12, 0x6d737c);
  paint(0, rowOf(frame, 0.5), frame.len, scale * 0.12, 0x2f3238);
  // the car: its body band, the glass above it, the door line, the wheels
  paint(colOf(frame, 0.1), rowOf(frame, 1.15), colOf(frame, 0.86), scale * 0.5, stripe);
  paint(colOf(frame, 0.3), rowOf(frame, 1.4), colOf(frame, 0.36), scale * 0.25, 0x1d2733);
  paint(colOf(frame, 0.48), rowOf(frame, 1.15), 1, scale * 0.5, 0x6d2a22);
  for (const share of [0.22, 0.78]) {
    paint(colOf(frame, share) - scale * 0.28, rowOf(frame, 0.9), scale * 0.56, scale * 0.56,
      0x16171c);
    paint(colOf(frame, share) - scale * 0.1, rowOf(frame, 0.72), scale * 0.2, scale * 0.2,
      0x6b7380);
  }
  paint(colOf(frame, 0.34), rowOf(frame, 1.45), 2, scale * 1.0, 0xe0b834);
  // the trailer's fender over its axles
  for (const share of [0.3, 0.46]) {
    paint(colOf(frame, share) - scale * 0.4, rowOf(frame, 0.62), scale * 0.8, scale * 0.12,
      0x3b4048);
  }
  paint(0, rowOf(frame, 0.55), 2, 3, 0xc8342a);
}

/**
 * The livestock trailer's side: a dark inside with the animals' brown and white backs showing
 * through, the galvanised slats across it, the kick board with two wheel arches, the stripe.
 * @param paint the painter
 * @param frame the measures
 * @param stripe the stripe colour
 */
function livestockSide(paint: Paint, frame: Frame, stripe: number): void {
  const { scale } = frame, top = rowOf(frame, 2.25), low = rowOf(frame, 1.0);
  paint(0, top, frame.len, low - top, 0x2a2a28);
  // the animals seen between the slats: patches of brown and white
  for (const [share, rise, colour] of [[0.08, 1.5, 0x7a5a3a], [0.2, 1.7, 0xd9d4c6],
    [0.34, 1.45, 0x6b4a2e], [0.5, 1.75, 0xcfc9b8], [0.66, 1.5, 0x7a5a3a], [0.82, 1.65, 0xd9d4c6]]) {
    paint(colOf(frame, share), rowOf(frame, rise), scale * 0.55, scale * 0.45, colour);
  }
  // the slats: a galvanised board every 0.17 m, 0.1 m deep
  for (let height = 1.1; height < 2.25; height += 0.17) {
    paint(0, rowOf(frame, height + 0.1), frame.len, scale * 0.1, 0xa7adb5);
  }
  paint(0, rowOf(frame, 2.4), colOf(frame, 0.95), 2, 0xc9ced6);
  paint(0, rowOf(frame, 1.0), frame.len, scale * 0.45, 0x555b65);
  paint(0, rowOf(frame, 1.55), frame.len, 1, stripe);
  for (const share of [0.307, 0.569]) {
    const left = colOf(frame, share) - scale * 0.42;
    paint(left, rowOf(frame, 0.95), scale * 0.84, scale * 0.42, 0x1c1e23);
    paint(left + scale * 0.1, rowOf(frame, 0.8), scale * 0.64, scale * 0.27, 0x14151a);
    paint(left + scale * 0.32, rowOf(frame, 0.7), scale * 0.2, scale * 0.12, 0x6b7380);
  }
  paint(colOf(frame, 0.045), rowOf(frame, 2.3), 1, rowOf(frame, 0.6) - rowOf(frame, 2.3), 0x6d727a);
  paint(0, rowOf(frame, 1.3), 2, 3, 0xc8342a);
  paint(frame.len - 2, rowOf(frame, 1.3), 2, 2, 0xe2a02c);
}

/**
 * The tipper's side: the sand heap above the rim, the orange steel panel with its swage and rim,
 * the mudguard over the wheel, the tailgate's hinge pins, the ram at the nose.
 * @param paint the painter
 * @param frame the measures
 * @param stripe the rim colour
 */
function tipperSide(paint: Paint, frame: Frame, stripe: number): void {
  const { scale } = frame;
  paint(colOf(frame, 0.2), rowOf(frame, 1.3), colOf(frame, 0.68), scale * 0.3, 0xb89a62);
  paint(colOf(frame, 0.26), rowOf(frame, 1.3), colOf(frame, 0.5), 2, 0xd3b97c);
  paint(0, rowOf(frame, 1.05), frame.len, scale * 0.12, stripe);
  paint(0, rowOf(frame, 0.78), frame.len, 2, 0x8a5a1a);
  paint(0, rowOf(frame, 0.5), frame.len, scale * 0.08, 0x2f3238);
  const guard = colOf(frame, 0.417) - scale * 0.4;
  paint(guard, rowOf(frame, 0.72), scale * 0.8, scale * 0.12, 0x3b4048);
  paint(guard + 2, rowOf(frame, 0.6), scale * 0.76, scale * 0.2, 0x14151a);
  for (const rise of [0.9, 0.62]) paint(2, rowOf(frame, rise), 3, 2, 0x2f3238);
  paint(colOf(frame, 0.93), rowOf(frame, 1.35), 2, scale * 0.85, 0xc9ced6);
  paint(0, rowOf(frame, 0.8), 2, 3, 0xc8342a);
}

/** The towed bodies' sides (physics/towbodies.ts looks), each with its stripe's own default. */
const TOW_SIDES: Record<string, [(paint: Paint, frame: Frame, stripe: number) => void, string]> = {
  caravan: [caravanSide, '#2f7d8c'], horsebox: [horseboxSide, '#2c4f7a'],
  boxtrailer: [boxtrailerSide, '#9aa0a8'], boat: [boatSide, '#2d5f9a'],
  carflat: [carflatSide, '#b83a2e'], tipper: [tipperSide, '#3b3b3b'],
  livestock: [livestockSide, '#3f6b3a'],
};

/** A cargo trailer's side by its cargo id. */
function paintNamedCargo(paint: Paint, frame: Frame, spec: RenderCarSpec): void {
  const tow = TOW_SIDES[spec.cargo ?? ''];
  if (tow) {
    tow[0](paint, frame, colourNumber(spec.trim || tow[1]));
    return;
  }
  switch (spec.cargo) {
    case 'tanker-fuel': barrel(paint, frame, 'fuel'); break;
    case 'tanker-milk': barrel(paint, frame, 'milk'); break;
    case 'tanker-oil': barrel(paint, frame, 'oil'); break;
    case 'flatbed-container': container(paint, frame); break;
    case 'flatbed-pipes': pipes(paint, frame); break;
    case 'flatbed-pallets': pallets(paint, frame); break;
    case 'box': freightBox(paint, frame); break;
    case 'haulage-logs': timber(paint, frame); break;
    case 'military-tarp': tarp(paint, frame); break;
    // (the cars are the load's own pieces, drawn on the rolled body)
    case 'transporter-loaded': transporter(paint, frame, true); break;
    case 'transporter-empty': transporter(paint, frame, false); break;
    default: break;
  }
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
  paintNamedCargo(paint, frame, spec);
}
