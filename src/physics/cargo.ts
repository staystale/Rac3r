// physics/cargo.ts - THE TRAILERS' BODIES AND LOADS (docs/specs/cargo.md, owner 12-07: "lorries and
// artics with CARGO a separate option (flatbed, box, ... fuel, milk"; phase A: your own rig). A
// load is not a vehicle: a number (how heavy, how high its middle is) and a picture on the deck,
// and for a tanker a liquid that can get out (world/oil.ts). The trailer stays the one pinned
// body of physics/trailer.ts: its mass and the height of its centre of gravity change, and with
// them the pin's weight on the tractor, its acceleration and braking, and the sideways g at which
// it lifts.

/** A trailer body with a load: what the garage's TRAILER row cycles through. */
export interface CargoChoice {
  id: string; name: string;
  // the body's picture (render/cargolooks.ts) and what rides on it
  body: 'flatbed' | 'box' | 'tanker' | 'haulage' | 'military' | 'transporter'; load: string;
  // kg: the empty trailer and its load; m: the height of the whole's centre of gravity
  emptyKg: number; loadKg: number; cgM: number;
  // a tanker's liquid (a leak spills it: world/oil.ts) and its litres
  liquid?: 'fuel' | 'milk' | 'oil'; litres?: number;
}

/** The oil tanker's choice id (listed only with ?oiltanker: physics/trailer.ts). */
export const OIL_TANKER = 'tanker-oil';

// EST throughout (the sizes of a UK 44-tonne artic's trailers: a flatbed ~6.2 t empty, a dry box
// ~7.8 t, a road tanker ~6 t; a 40 ft container 3.8 t empty with ~14 t in it; steel pipes, 20 t;
// palletised goods, 14 t; diesel 0.84 kg/L, milk 1.03 kg/L in 25,000-26,000 L): the whole's
// centre of gravity is each part's mass at its own height - the empty trailer's ~0.9-1.4 m, the
// load's on the deck (1.3 m) plus half its stack (pipes 1.2 m high, pallets 1.8 m, a container
// 2.6 m, a box's load 1.5 m, a tank's centre 1.8 m).
export const CARGO_CHOICES: CargoChoice[] = [
  { id: 'flatbed-pipes', name: 'FLATBED · STEEL PIPES', body: 'flatbed', load: 'pipes',
    emptyKg: 6200, loadKg: 20000, cgM: 1.66 },
  { id: 'flatbed-pallets', name: 'FLATBED · PALLETS', body: 'flatbed', load: 'pallets',
    emptyKg: 6200, loadKg: 14000, cgM: 1.8 },
  { id: 'flatbed-container', name: 'FLATBED · CONTAINER', body: 'flatbed', load: 'container',
    emptyKg: 6200, loadKg: 18000, cgM: 2.16 },
  { id: 'box', name: 'BOX · FREIGHT', body: 'box', load: 'freight',
    emptyKg: 7800, loadKg: 12000, cgM: 1.58 },
  // the second wave: a timber trailer with logs (22 t on bolsters 1.2 m up, the stack
  // 1.6 m high), a military flatbed with a tarpaulin over crates (12 t), a two-deck car transporter
  // with eight cars (1.3 t each; the upper deck 3.6 m up) or empty (9 t, the decks and ramps)
  { id: 'haulage-logs', name: 'TIMBER · LOGS', body: 'haulage', load: 'logs',
    emptyKg: 6000, loadKg: 22000, cgM: 1.76 },
  { id: 'military-tarp', name: 'MILITARY · TARPAULIN', body: 'military', load: 'crates',
    emptyKg: 6000, loadKg: 12000, cgM: 1.77 },
  { id: 'transporter-loaded', name: 'CAR TRANSPORTER · LOADED', body: 'transporter',
    load: 'cars', emptyKg: 9000, loadKg: 10400, cgM: 2.28 },
  { id: 'transporter-empty', name: 'CAR TRANSPORTER · EMPTY', body: 'transporter',
    load: 'none', emptyKg: 9000, loadKg: 0, cgM: 1.8 },
  { id: 'tanker-fuel', name: 'TANKER · FUEL', body: 'tanker', load: 'fuel', liquid: 'fuel',
    litres: 25000, emptyKg: 6500, loadKg: 21000, cgM: 1.61 },
  { id: 'tanker-milk', name: 'TANKER · MILK', body: 'tanker', load: 'milk', liquid: 'milk',
    litres: 26000, emptyKg: 6000, loadKg: 26800, cgM: 1.66 },
  // (?oiltanker, owner 12-13) a road tanker of heavy / lube oil: 24,000 L at 0.90 kg/L (lube base
  // oils 0.85-0.92, heavy fuel oil 0.92-0.99: EST, mid of the lube range) = 21,600 kg; the shell
  // as the fuel tanker's, the centre of gravity 1.60 m (the denser load sits a touch lower than
  // the diesel's 1.61 m). Only listed in the garage and the traffic with the switch on
  { id: 'tanker-oil', name: 'TANKER · OIL', body: 'tanker', load: 'oil', liquid: 'oil',
    litres: 24000, emptyKg: 6500, loadKg: 21600, cgM: 1.6 },
];

/**
 * A garage choice's cargo, .
 * @param choiceId the TRAILER row's choice
 * @returns its body and load, or undefined (the curtainsider or none)
 */
export function cargoOf(choiceId: string | undefined): CargoChoice | undefined {
  if (!choiceId) return undefined;
  const choice = CARGO_CHOICES.find((entry) => entry.id === choiceId);
  return choice;
}

// the springs' and tyres' give of the half-loaded curtainsider, which lifts at 0.45 g with its
// middle 1.5 m up on a 2.04 m track (physics/trailroll.ts): kept for every body, so a higher load
// lifts at a lower g (track / 2 / height x (1 - give))
const REFERENCE_TIP_G = 0.45, REFERENCE_CG_M = 1.5, REFERENCE_HALF_TRACK_M = 1.02;
export const REFERENCE_TIP_GIVE = 1 - REFERENCE_TIP_G * REFERENCE_CG_M / REFERENCE_HALF_TRACK_M;

/**
 * The sideways g at which a body with its load lifts its inside wheels.
 * @param cgM the height of its centre of gravity, m
 * @returns g
 */
export function cargoTipG(cgM: number): number {
  return REFERENCE_HALF_TRACK_M / cgM * (1 - REFERENCE_TIP_GIVE);
}
