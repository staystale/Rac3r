// physics/cargoloose.ts - A TRAILER'S LOAD CAN COME OFF.
// The load is pieces (pallets, pipes, logs, crates, a container, a box's freight, a transporter's
// cars) each with a place on the trailer and its own damage, held by straps that wear. A hard hit
// on the trailer, a roll, or REALLY rough driving (a hard landing, a long hard corner, kerbs and
// rough ground at speed) loosens them; a piece that comes off leaves the trailer lighter, its
// centre of gravity lower, and is queued (load.out) for game/sim.ts to throw as a loose object.
// The state is readable from a script (trailer.load) and on ?dev=1 (loadLine). Without the switch
// nothing here is built or read.
import { CARGO_CHOICES } from './cargo.ts';
import { TRANSPORTER_CARS, trailerDeckCar, type DeckName } from './loadcars.ts';
import { CAR_FREE_W, fitLengths, isRoundLoad, laneOf, leanOf, newDeckState, stepDeck,
  type DeckBody, type DeckState } from './cargodeck.ts';

// a trailer whose load has all come off is drawn bare: its cargo id gets this suffix
export const BARE_SUFFIX = ':bare';

/** One piece of a load: its kind (a cones DEBRIS kind or 'car'), its place, mass, damage. */
export interface LoadPiece {
  kind: string; along: number; across: number; kg: number; damage: number; aboard: boolean;
  // a transporter's car: its roster id and deck (physics/loadcars.ts)
  carId?: string; deck?: DeckName;
  // the speed it leaves with, m/s (the trailer's before the hit; none: the trailer's now)
  vx?: number; vy?: number;
  // s until it goes (the straps broke: pieces leave over the next second or so), none: held
  releaseIn?: number;
  // its OWN strap, 0..1 (0: free - it slides along the deck, physics/cargodeck.ts), its length
  // along the trailer, m, its slide from its slot along (m, m/s) and across (m, m/s, toward side),
  // how it left (rear over the open end, side off a rolled trailer, none: from its slot at a hit)
  strap: number; len: number; slide: number; vs?: number; cross?: number; vc?: number;
  side?: number; exit?: 'rear' | 'side'; rollW?: number;
  rollPhi?: number;
}

/** A trailer's load state (trailer.load). */
export interface CargoLoad {
  strap: number;            // 0..1, wears down; below STRAP_LOOSE rough events loosen pieces
  pieces: LoadPiece[]; lost: number; damage: number;
  out: LoadPiece[];         // released, not yet thrown (game/sim.ts)
  emptyKg: number; emptyCgM: number; loadCgM: number; fullKg: number;
  wear: { landing: number; lateral: number; rough: number };   // strap taken by each signal
  // the cars of a transporter can come off only where a driverless car can be put (the highway's
  // traffic: game/sim.ts says each step)
  carsOk: boolean;
  // the straps are broken (a roll, or a heavy load leaning far): the pieces go; s the lean has
  // been past TIP_SNAP
  broken: boolean; leanS: number;
  latS: number; roughS: number; airFall: number; wasAir: boolean;
  // the trailer's acceleration along itself, for the slide (physics/cargodeck.ts)
  deck: DeckState;
}

/** A trailer as this reads it. */
export interface LoadBody {
  vx: number; vy: number; heading: number; yawRate: number; x: number; y: number;
  spec: { len: number; wid: number; mass: number; cg?: number; cargo?: string };
  groundVF?: number; groundVR?: number; load?: CargoLoad;
  _struckNs?: number;   // the impulse of the hardest car-to-car contact this step, N s
}

// strap wear thresholds, EST (scripts measure normal laps at zero): a landing's closing speed over
// LAND_MPS wears LAND_WEAR a m/s over; a corner held over LAT_G for LAT_S s wears LAT_WEAR a second
// after that; the ground under the axles moving faster than ROUGH_MPS (kerbs, ruts, rough
// ground) wears ROUGH_WEAR a m/s over, at most once every ROUGH_GAP_S
const LAND_MPS = 4, LAND_WEAR = 0.02, LAT_G = 0.7, LAT_S = 2, LAT_WEAR = 0.004;
const ROUGH_MPS = 2.5, ROUGH_WEAR = 0.02, ROUGH_GAP_S = 0.25, GRAVITY = 9.81;
// a ground that moves faster than this is the world shifting under the trailer (the endless
// highway's window, a reset), not rough driving: measured 50 to 250 m/s there
const ROUGH_MAX_MPS = 12, ROUGH_FROM_MPS = 12;   // rough ground counts only at 43 km/h and over
// below this strap health a rough event may loosen a piece
const STRAP_LOOSE = 0.3;
// the chance a worn strap (under STRAP_LOOSE) gives on a wear event; the strap a hit takes at its
// nearest piece (share x this)
const WORN_CHANCE = 0.15, HIT_WEAR = 0.5;
// a hit's speed change (m/s) that starts loosening pieces, and the span to sure: a flatbed's loads
// from IMPACT_V0, a curtainsider's or box's freight only in a MAJOR crash (a car transporter's cars
// are freed as a flatbed's load), m/s
const IMPACT_V0 = 4.5, MAJOR_V0 = 12, IMPACT_SPAN = 10;
// a hit from this share of the start up to the start only wears straps (no free roll,
// no damage), by a loosen share rising from 0 to WEAR_SHARE_MAX across that band
const WEAR_FROM_SHARE = 0.5, WEAR_SHARE_MAX = 0.3;
// a car's impulse on the trailer (contact.ts carContact) counts as the speed change it
// gives a car of this mass, kg, so what hit the load sets its strength, not how little the heavy
// trailer's own speed moved
const STRIKE_REF_KG = 1400;
// A ROLL BREAKS THE STRAPS (the rig's roll takes the trailer with the cab's and calls no hitRoll on
// it: the state is what is read): the pieces go over the next ROLL_RELEASE_S, ROLL_SHARE of them (a
// container ROLL_SHARE_BOX, a twistlocked box that may stay); the held rest go on later impacts.
// A load of HEAVY_KG or more leaning past TIP_SNAP of the way to its balance point (atan2 of its
// half track and CG height, physics/tip.ts) for TIP_SNAP_S s snaps them before it goes over.
const ROLL_RELEASE_S = 1.5, ROLL_SHARE = 0.92, ROLL_SHARE_BOX = 0.65;
// s between one log (or pipe) and the next of its row coming free on a turning trailer: one at a
// time from the tail, as the cars go, not the whole row at once
const ROUND_GAP_S = 0.3;
const HEAVY_KG = 10000, TIP_SNAP = 0.65, TIP_SNAP_S = 0.5;
// a roll's impact (damage.ts hitRoll weight, rad/s): the share of pieces it throws is
// ROLL_BASE + ROLL_PER_W a unit of weight (a wheels thump a third); freight only from MAJOR_ROLL_W
const ROLL_BASE = 0.25, ROLL_PER_W = 0.15, MAJOR_ROLL_W = 6;
// the empty trailer's centre of gravity, m (physics/cargo.ts: 0.9-1.4)
const EMPTY_CG_M = 1.1;

/** A load's layout: the piece kind, how many, in how many rows across, the share of the load. */
interface Layout { kind: string; count: number; rows: number; major?: boolean; loadKg: number }

// what each trailer carries (the curtainsider's and the box's freight are pallets of goods that
// come out only in a major crash)
const LAYOUTS: Record<string, Layout> = {
  curtain: { kind: 'pallet', count: 8, rows: 2, major: true, loadKg: 9000 },
  box: { kind: 'box', count: 10, rows: 2, major: true, loadKg: 12000 },
  // a 13.6 m flatbed's Euro pallet floor: 13 rows of 2, each place a stack of 2 loaded pallets
  'flatbed-pallets': { kind: 'palletstack', count: 26, rows: 2, loadKg: 14000 },
  'flatbed-pipes': { kind: 'pipe', count: 6, rows: 3, loadKg: 20000 },
  'flatbed-container': { kind: 'container', count: 1, rows: 1, loadKg: 18000 },
  'haulage-logs': { kind: 'log', count: 12, rows: 3, loadKg: 22000 },
  'military-tarp': { kind: 'crate', count: 10, rows: 2, loadKg: 12000 },
  'transporter-loaded': { kind: 'car', count: 6, rows: 2, loadKg: 10400 },
  // the car trailer's one car (physics/towbodies.ts: 1,100 kg of the trailer's 1,600)
  'transporter-trailer-loaded': { kind: 'car', count: 1, rows: 1, loadKg: 1100 },
};

// m the car on a car trailer sits ahead of the deck's middle (the loading ramps are at the tail)
const TRAILER_CAR_ALONG_M = 0.2;

// the cargo ids already reported as unknown
const REPORTED = new Set<string>();

/**
 * A trailer's layout by its cargo id. A trailer with no cargo id is the default curtainsider; a
 * tanker (liquid only), a bare deck and an id nobody knows have no pieces.
 * @param cargo the spec's cargo id (none: the curtainsider)
 * @returns the layout, or undefined for a body that carries no pieces
 */
const layoutOf = (cargo: string | undefined): Layout | undefined =>
  cargo === undefined ? LAYOUTS.curtain : LAYOUTS[cargo];

/**
 * Whether a trailer's cargo is one this builds a load for (a new trailer's; an id that is neither
 * a load, a tanker nor a bare deck is reported once).
 * @param cargo the spec's cargo id (none: the curtainsider)
 * @returns true when the cargo has pieces
 */
export function hasLoad(cargo: string | undefined): boolean {
  const layout = layoutOf(cargo);
  const known = layout || /^tanker|:bare$|-empty$/.test(cargo ?? '');
  if (!known && cargo !== undefined && !REPORTED.has(cargo)) {
    REPORTED.add(cargo);
    console.warn(`cargoloose: no load layout for cargo "${cargo}"`);
  }
  return !!layout;
}

/**
 * The cargo id a trailer takes when its load has all come off: a car transporter its empty self, a
 * flatbed, timber or military trailer its bare deck; the box and the curtainsider (their load never
 * showed) and the tankers stay as they are.
 * @param cargo the spec's cargo id
 * @returns the id to draw
 */
function bareCargo(cargo: string | undefined): string | undefined {
  if (!cargo || cargo.endsWith(BARE_SUFFIX)) return cargo;
  if (cargo === 'transporter-loaded') return 'transporter-empty';
  if (cargo === 'transporter-trailer-loaded') return 'transporter-trailer-empty';
  return /^(flatbed|haulage|military)/.test(cargo) ? cargo + BARE_SUFFIX : cargo;
}

/**
 * A load's state from its pieces.
 * @param spec the trailer's spec
 * @param pieces the pieces
 * @param loadKg the load's mass
 * @param cgM the loaded centre of gravity's height
 * @returns the state
 */
function stateOf(spec: LoadBody['spec'], pieces: LoadPiece[], loadKg: number,
  cgM?: number): CargoLoad {
  fitLengths(pieces);
  return { strap: 1, pieces, lost: 0, damage: 0, out: [], emptyKg: spec.mass - loadKg,
    emptyCgM: EMPTY_CG_M, loadCgM: cgM ?? spec.cg ?? 1.5, fullKg: spec.mass,
    wear: { landing: 0, lateral: 0, rough: 0 }, carsOk: false, broken: false, leanS: 0,
    latS: 0, roughS: 0, airFall: 0, wasAir: false, deck: newDeckState() };
}

/**
 * The load of a freshly hitched trailer.
 * @param spec the trailer's spec (len, wid, mass, cargo)
 * @returns the state
 */
export function buildLoad(spec: LoadBody['spec']): CargoLoad {
  const layout = layoutOf(spec.cargo)!;
  const choice = CARGO_CHOICES.find((entry) => entry.id === spec.cargo);
  const columns = Math.ceil(layout.count / layout.rows);
  const pieces: LoadPiece[] = [];
  if (spec.cargo === 'transporter-loaded') {
    return stateOf(spec, TRANSPORTER_CARS.map((entry) => ({ kind: 'car', along: entry.along,
      across: 0, kg: layout.loadKg / TRANSPORTER_CARS.length, damage: 0, aboard: true,
      strap: 1, len: 0, slide: 0, carId: entry.id,
      deck: entry.deck })), layout.loadKg, choice?.cgM);
  }
  if (spec.cargo === 'transporter-trailer-loaded') {
    // (a car trailer's one car: a random roster car, its own for the life of the trailer)
    return stateOf(spec, [{ kind: 'car', along: TRAILER_CAR_ALONG_M, across: 0, kg: layout.loadKg,
      damage: 0, aboard: true, strap: 1, len: 0, slide: 0, carId: trailerDeckCar(),
      deck: 'flat' }], layout.loadKg, choice?.cgM);
  }
  for (let index = 0; index < layout.count; index++) {
    const column = Math.floor(index / layout.rows), row = index % layout.rows;
    pieces.push({ kind: layout.kind,
      along: columns === 1 ? 0 : (-0.4 + 0.8 * column / (columns - 1)) * spec.len,
      across: layout.rows === 1 ? 0 : ((row / (layout.rows - 1)) - 0.5) * spec.wid * 0.6,
      kg: layout.loadKg / layout.count, damage: 0, aboard: true, strap: 1, len: 0, slide: 0 });
  }
  return stateOf(spec, pieces, layout.loadKg, choice?.cgM);

}

/**
 * The text of the ?dev=1 line.
 * @param body the trailer
 * @returns the line, or null with no load
 */
export function loadLine(body: { load?: CargoLoad } | null | undefined): string | null {
  const load = body?.load;
  if (!load) return null;
  const aboard = load.pieces.filter((piece) => piece.aboard).length;
  const free = load.pieces.filter((piece) => piece.aboard && piece.strap <= 0).length;
  return `load strap ${Math.round(load.strap * 100)}% free ${free} `
    + `aboard ${aboard}/${load.pieces.length} `
    + `lost ${load.lost} dmg ${Math.round(load.damage * 100)}%`;
}

/**
 * A piece leaves: the trailer is lighter and its centre of gravity falls toward the empty one's.
 * @param body the trailer
 * @param piece the piece
 */
function release(body: LoadBody, piece: LoadPiece): void {
  const load = body.load!;
  piece.aboard = false;
  load.lost++;
  load.out.push(piece);
  const aboard = load.pieces.filter((entry) => entry.aboard);
  const left = aboard.reduce((sum, entry) => sum + entry.kg, 0), full = load.fullKg - load.emptyKg;
  body.spec.mass = load.emptyKg + left;
  body.spec.cg = load.emptyCgM + (load.loadCgM - load.emptyCgM) * (full ? left / full : 0);
  if (!aboard.length) body.spec.cargo = bareCargo(body.spec.cargo);
}

/**
 * A piece's strap goes: it is free to slide along the deck (physics/cargodeck.ts) with the speed
 * the trailer's change took off it; a closed trailer's (a box's, a curtainsider's) freight comes
 * out at once as it always did.
 * @param body the trailer
 * @param piece the piece
 * @param along its speed along the deck relative to the trailer, m/s (+ forward)
 * @param speed the trailer's velocity before the hit (a closed trailer's freight keeps it)
 */
function freePiece(body: LoadBody, piece: LoadPiece, along = 0,
  speed?: { vx: number; vy: number }): void {
  piece.strap = 0;
  piece.vs = (piece.vs ?? 0) + along;
  if (!layoutOf(body.spec.cargo)?.major) return;
  if (speed) Object.assign(piece, speed);
  release(body, piece);
}

/**
 * Pieces may be loosened by a share each, the nearer the impact's place the likelier: their straps
 * wear (each its own), and one that goes is free.
 * @param body the trailer
 * @param share the chance a piece nearest the impact goes, 0..1
 * @param along where it came from, m ahead of the middle (null: anywhere)
 * @param rnd the random source
 * @param speed the trailer's velocity before the hit (a freed piece keeps going with it)
 * @param wearOnly only wear the straps by the share: no chance roll, no damage (a piece whose
 *   strap is gone is free all the same)
 */
function loosen(body: LoadBody, share: number, along: number | null, rnd: () => number,
  speed?: { vx: number; vy: number }, wearOnly = false): void {
  const load = body.load!;
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  // what the hit took off the trailer's speed along itself, m/s: the loose pieces keep it
  const carried = speed ? (speed.vx - body.vx) * cosH + (speed.vy - body.vy) * sinH : 0;
  for (const piece of load.pieces) {
    if (!piece.aboard || piece.strap <= 0 || (piece.kind === 'car' && !load.carsOk)) continue;
    // (a log or pipe waiting its turn in its row, breakStraps, is not freed early by an impact)
    if (isRoundLoad(piece) && piece.releaseIn !== undefined) continue;
    const near = along === null ? 1
      : 1 - Math.min(1, Math.abs(piece.along - along) / body.spec.len);
    const chance = share * (0.6 + 0.4 * near) * (1.25 - 0.5 * piece.strap);
    if (!wearOnly) piece.damage = Math.min(1, piece.damage + share * 0.5);
    piece.strap = Math.max(0, piece.strap - share * near * HIT_WEAR);
    if (piece.strap <= 0 || (!wearOnly && rnd() < chance)) freePiece(body, piece, carried, speed);
  }
  load.damage = load.pieces.reduce((sum, piece) => sum + piece.damage, 0) / load.pieces.length;
}

/**
 * A hit on the trailer (damage.ts hit): a hard one loosens its load, from the side it came from;
 * a lighter one only wears the straps.
 * @param body the trailer
 * @param deltaV the speed change, m/s
 * @param fore where it came from along the trailer, unit (+ ahead)
 * @param rnd the random source
 * @param speed the trailer's velocity before the hit (the pieces keep going with it)
 */
export function loadHit(body: LoadBody, deltaV: number, fore: number, rnd: () => number,
  speed?: { vx: number; vy: number }): void {
  const load = body.load;
  if (!load) return;
  const major = layoutOf(body.spec.cargo)?.major;
  const from = major ? MAJOR_V0 : IMPACT_V0;
  const along = fore * body.spec.len / 2;
  if (deltaV <= from) {
    const low = from * WEAR_FROM_SHARE;
    if (deltaV > low) {
      loosen(body, WEAR_SHARE_MAX * (deltaV - low) / (from - low), along, rnd, speed, true);
    }
    return;
  }
  loosen(body, Math.min(1, (deltaV - from) / IMPACT_SPAN), along, rnd, speed);
}

/**
 * Takes the step's car-to-car impulse off a trailer (contact.ts noteStruck leaves it).
 * @param body the trailer
 * @returns the impulse, N s (0 for none)
 */
export function takeStruck(body: LoadBody): number {
  const impulse = body._struckNs ?? 0;
  body._struckNs = 0;
  return impulse;
}

/**
 * A hit on the trailer (damage.ts hit): the load feels the harder of the trailer's own speed
 * change and the impulse another car gave it, as the speed change of a STRIKE_REF_KG car.
 * @param body the trailer
 * @param dvx the trailer's velocity change this step, x, m/s
 * @param dvy the same, y, m/s
 * @param impulse the car-to-car impulse this step, N s
 * @param rnd the random source
 * @param speed the trailer's velocity before the hit
 */
export function loadStruck(body: LoadBody, dvx: number, dvy: number, impulse: number,
  rnd: () => number, speed: { vx: number; vy: number }): void {
  if (!body.load) return;
  const deltaV = Math.hypot(dvx, dvy);
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  const fore = deltaV > 1e-6 ? -(dvx * cosH + dvy * sinH) / deltaV : 0;
  loadHit(body, Math.max(deltaV, impulse / STRIKE_REF_KG), fore, rnd, speed);
}

/**
 * A roll's impact on the trailer (damage.ts hitRoll): it throws pieces by the impact's weight.
 * @param body the trailer
 * @param kind side, roof or wheels
 * @param weight the roll's own measure, rad/s
 * @param rnd the random source
 */
export function loadRoll(body: LoadBody, kind: string, weight: number, rnd: () => number): void {
  const load = body.load;
  if (!load) return;
  if (layoutOf(body.spec.cargo)?.major && weight < MAJOR_ROLL_W) return;
  const share = Math.min(1, ROLL_BASE + ROLL_PER_W * weight) * (kind === 'wheels' ? 0.33 : 1);
  loosen(body, share, null, rnd);
}

/**
 * Takes strap health from a signal: each piece its own share (a landing wears the pieces over the
 * rear axle most, a long corner the outer ones, rough ground all alike); a worn strap lets a piece
 * go on the event.
 * @param body the trailer
 * @param kind the signal
 * @param amount the strap taken from an average piece
 * @param rnd the random source
 */
function wearStrap(body: LoadBody, kind: 'landing' | 'lateral' | 'rough', amount: number,
  rnd: () => number): void {
  const load = body.load!;
  load.wear[kind] += amount;
  const half = body.spec.len / 2, halfWid = Math.max(0.5, body.spec.wid / 2);
  for (const piece of load.pieces) {
    if (!piece.aboard || piece.strap <= 0) continue;
    const weight = kind === 'landing' ? 0.6 + 0.8 * (1 - (piece.along + half) / (2 * half))
      : kind === 'lateral' ? 0.6 + 0.8 * Math.min(1, Math.abs(piece.across) / halfWid) : 1;
    piece.strap = Math.max(0, piece.strap - amount * weight);
    if (piece.strap <= 0 || (piece.strap < STRAP_LOOSE && rnd() < WORN_CHANCE)) {
      freePiece(body, piece);
    }
  }
}

/**
 * A landing: the fall speed of the tractor's suspension as its air time ends wears the straps.
 * @param tractor the tractor (its air time and fall speed)
 * @param body the trailer
 * @param rnd the random source
 */
function landing(tractor: { air?: number; zvF?: number; zvR?: number }, body: LoadBody,
  rnd: () => number): void {
  const load = body.load!, airborne = (tractor.air || 0) > 0.2;
  if (airborne) {
    load.airFall = Math.max(load.airFall, -Math.min(tractor.zvF ?? 0, tractor.zvR ?? 0));
  }
  if (load.wasAir && !airborne) {
    if (load.airFall > LAND_MPS) {
      wearStrap(body, 'landing', (load.airFall - LAND_MPS) * LAND_WEAR, rnd);
    }
    load.airFall = 0;
  }
  load.wasAir = airborne;
}

/**
 * A piece leaves the deck: past the open rear or over the side of a rolled trailer, with the
 * velocity it had on it (the trailer's, its own slide and, off the side, the speed the trailer's
 * turn gives that spot), at the trailer's roll angle and rate, so it carries on rather than
 * popping up.
 * @param body the trailer
 * @param piece the piece
 * @param how the way it left
 */
function leaveDeck(body: LoadBody, piece: LoadPiece, how: 'rear' | 'side'): void {
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  const along = piece.vs ?? 0, across = (piece.vc ?? 0) * (piece.side ?? 1);
  piece.vx = body.vx + cosH * along - sinH * across;
  piece.vy = body.vy + sinH * along + cosH * across;
  piece.exit = how;
  piece.rollW = (body as DeckBody).roll?.w;
  piece.rollPhi = leanOf(body as DeckBody);
  if (how === 'side') {
    // (yaw rate x the lever from the trailer's middle)
    const lead = piece.along + piece.slide, lateral = piece.across + (piece.cross ?? 0)
      * (piece.side ?? 1);
    piece.vx -= body.yawRate * (sinH * lead + cosH * lateral);
    piece.vy += body.yawRate * (cosH * lead - sinH * lateral);
  }
  release(body, piece);
}

/**
 * The straps' average over the pieces aboard (the dev line's number).
 * @param load the load
 * @returns 0..1, 0 with nothing aboard
 */
function meanStrap(load: CargoLoad): number {
  let sum = 0, count = 0;
  for (const piece of load.pieces) {
    if (!piece.aboard) continue;
    sum += piece.strap;
    count++;
  }
  return count ? sum / count : 0;
}

/**
 * The straps break: pieces are given their time to go.
 * @param body the trailer
 * @param rnd the random source
 */
function breakStraps(body: LoadBody, rnd: () => number): void {
  const load = body.load!;
  if (load.broken) return;
  load.broken = true;
  load.strap = 0;
  const turning = Math.abs((body as DeckBody).roll?.w ?? 0) >= CAR_FREE_W;
  for (const piece of load.pieces) {
    if (!piece.aboard) continue;
    const share = piece.kind === 'container' ? ROLL_SHARE_BOX : ROLL_SHARE;
    if (rnd() >= share) continue;
    if (turning && isRoundLoad(piece)) piece.releaseIn = laneRank(load.pieces, piece) * ROUND_GAP_S;
    else piece.releaseIn = piece.kind === 'car' && turning ? 0 : rnd() * ROLL_RELEASE_S;
  }
}

/**
 * How many pieces of the piece's own lane lie behind it (0: the tail's).
 * @param pieces the load's pieces
 * @param piece the piece
 * @returns its place in its lane from the tail
 */
function laneRank(pieces: LoadPiece[], piece: LoadPiece): number {
  const lane = laneOf(piece);
  return pieces.filter((other) => other.aboard && laneOf(other) === lane
    && other.along < piece.along).length;
}

/**
 * A heavy load leaning far (past TIP_SNAP of the way to its balance point) for TIP_SNAP_S s snaps
 * its straps before it goes over.
 * @param body the trailer
 * @param lean the roll angle, rad
 * @param dt the step, s
 * @param rnd the random source
 */
function snapOnLean(body: LoadBody, lean: number, dt: number, rnd: () => number): void {
  const load = body.load!;
  const track = (body.spec as { trackWidth?: number }).trackWidth || 1.5;
  const balance = Math.atan2(track / 2, body.spec.cg || 1.5);
  load.leanS = Math.abs(lean) >= TIP_SNAP * balance ? load.leanS + dt : 0;
  if (load.leanS >= TIP_SNAP_S) breakStraps(body, rnd);
}

/**
 * The trailer's state breaks the straps: it is rolling or lying over, or a heavy load leans far;
 * then the pieces whose time has come go.
 * @param body the trailer
 * @param dt the step, s
 * @param rnd the random source
 */
function readState(body: LoadBody & { roll?: { phase?: string; phi?: number } | null }, dt: number,
  rnd: () => number): void {
  const load = body.load!, roll = body.roll;
  if (roll && roll.phase) {
    if (roll.phase !== 'tipping') breakStraps(body, rnd);
    else if (load.fullKg - load.emptyKg >= HEAVY_KG) snapOnLean(body, roll.phi || 0, dt, rnd);
  } else load.leanS = 0;
  if (!load.broken) return;
  for (const piece of load.pieces) {
    if (!piece.aboard || piece.releaseIn === undefined) continue;
    piece.releaseIn -= dt;
    if (piece.releaseIn <= 0) {
      piece.releaseIn = undefined;
      freePiece(body, piece);
    }
  }
}

/**
 * Strap wear from really rough driving: one physics step.
 * @param tractor the tractor (its air time and fall speed)
 * @param body the trailer
 * @param dt the step, s
 * @param rnd the random source
 */
export function stepLoad(tractor: { air?: number; zvF?: number; zvR?: number },
  body: LoadBody, dt: number, rnd: () => number): void {
  const load = body.load;
  if (!load) return;
  readState(body, dt, rnd);
  landing(tractor, body, rnd);
  // a corner held hard
  const lateralG = Math.abs(body.yawRate) * Math.hypot(body.vx, body.vy) / GRAVITY;
  load.latS = lateralG > LAT_G ? load.latS + dt : 0;
  if (load.latS > LAT_S) wearStrap(body, 'lateral', LAT_WEAR * dt, rnd);
  // kerbs and rough ground: the ground under the axles moving
  load.roughS = Math.max(0, load.roughS - dt);
  stepDeck(body as never, load.deck, dt, (piece, how) => leaveDeck(body, piece, how));
  load.strap = meanStrap(load);
  const ground = Math.max(Math.abs(body.groundVF || 0), Math.abs(body.groundVR || 0));
  if (ground > ROUGH_MPS && ground < ROUGH_MAX_MPS && load.roughS <= 0
    && Math.hypot(body.vx, body.vy) > ROUGH_FROM_MPS) {
    load.roughS = ROUGH_GAP_S;
    wearStrap(body, 'rough', (ground - ROUGH_MPS) * ROUGH_WEAR, rnd);
  }
}
