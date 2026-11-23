// core/fixes.ts - FIXES UNDER TEST: each behind its own ?switch for the owner's phone test. On the
// owner's OK a fix becomes the default, its flag here and the old path are deleted (one system).
// (The 11-01 round - wheelgone, heavywet, menureset, menucar, ainumbers, markage, treenight,
// hwsnow - the driving root fix (wheelspin), evenlap, flatsize and the realism round - the K13
// dials, pedalramp, lockfade, spinmarks, smokefade, dustlinger, musclegears - and smokeover,
// heatease, flatgrip, towplus passed 11-02;
// aicool, smokeearly, airfx, smokelinger, aidust, realcars, jokerhint, puffpool, pitsolid,
// muscletyres, namefix, bhbridges,
// menustyle, testgarage, ai10, k12, resetin, belly, agtyre, ai20, aifast, aisafe passed 11-03;
// drycover, rimsoft, bushmark, leafpop, aireact, skillband,
// bhquiet, aiweave, jokerflow, aisliders, hudlean, aibands, puffroom, aigrip,
// aidodge, ailines, ailook, dodgefar, markjump passed 11-04; credits, bigbrands, crossings,
// fencedrag, tyresleep, burstcap, stackvary, linewall, tallfence, rollway, castlecumvenue,
// rollover, rollbody, snotterton, sidedraft passed 11-08; oultonpork, sillystone, runoff, laplen,
// oncoming, oultonrails, cadwallop, malarkey, medians, twoway, clearance, passcare, gantry,
// anglesleazy, goodwoody, croughed, jerseyover, shoulder, laybys, farlaybys, barrierends,
// hwpick, desertroom, spa, offaim passed 11-09; nordschlep, worldcat, hwfinish,
// roundit, monza, spaforest, holdoncoming, lemans, suzuka, fences, desertjunk, knobhillvenue,
// dieatona, thrustonvenue, roofflaps, yasmarina, rocklook, badwood, hudon, resethazard, sticksize,
// bushflat passed 11-10; trafficeven, speeders, breakdowns, vergereset, desertmore, bathurst,
// medianlamps, hwstations, desertroads, drivebridges passed 11-11; roadparity, bridgecars,
// railbridges, roadtunnels, wobbly, stadeprance, police, trainlights, moveover, roadrage,
// stationstops, carcache, carcull, coverlight passed 11-12; nighthw, exitpuns, hjfirs, rollhold,
// stuckreset, croughedrx, tiledensity, aipace (its live pause-menu dials removed), aislide passed
// 11-15; gpustat (now always with ?report=1), hwtrips, pembreezy, and the new cars porch,
// seven, transfit, trophy, civvic, defunder, focust and launchramp passed 11-16; then focustlook,
// cleo (as the Clio III Cup), cleoroad, transfitlwb, transfitswb, saxo, strange, saxovtr,
// fuelcarry and rollguard passed 11-16; then ts010 (with its PROTOTYPE class), tesla,
// routemonster and m4gt3 passed 11-16; then corolla, reversefix, f1menu, r13, ibiza and a4avant
// passed 11-16; lowrange, dmgmore, transitcustom, e36peak and schoolbus passed 11-17; dmgmore2,
// marktrack, scanyah (the tractor) and tipping passed 11-17; resetclean, lamps, fpshud, marksage
// blighty, flagfix, trailer, boxhold and gridlen passed 11-21; rollgreen and hwfan passed 11-21;
// hazard, softback, brakepedal, gapdest and revstuck passed 11-22, aitune, gapcommit and
// contactcost dropped; passearly, passwide, trailroll, revroom, stagedone and ghost passed 11-22;
// stagetimes, stagepos and stagehold passed 11-22; spikecap passed 11-22; pitstops, pittyretemp and
// pitfit passed 11-22; oldwobbly, hillcursor and recoverwin passed 11-22.)
import { envValue } from './debug.ts';

/**
 * A switch read as this module loads: the circuits are traced as their level modules load,
 * before main.ts copies the settings in. The page's ?name=1, or NAME=1 for the node tools.
 * @param name the switch
 * @returns true when on
 */
export function atLoad(name: string): boolean {
  const where = (globalThis as { location?: { search?: string } }).location;
  return new URLSearchParams((where && where.search) || '').get(name) === '1'
    || envValue(name.toUpperCase()) === '1';
}

/**
 * A numeric switch read as this module loads (a test dial): the page's ?name=0.5, or NAME=0.5
 * for the node tools; clamped to 0..1, 0 when absent.
 * @param name the switch
 * @returns the dial, 0..1
 */
export function dialAtLoad(name: string): number {
  const where = (globalThis as { location?: { search?: string } }).location;
  const raw = new URLSearchParams((where && where.search) || '').get(name)
    ?? envValue(name.toUpperCase());
  const value = Number(raw);
  return raw == null || !Number.isFinite(value) ? 0 : Math.min(1, Math.max(0, value));
}

/** The switches under test, all off on the plain link. */
export const FIX = {
  // Pembreezy RX's racing line kept further from the edge on its gravel (Level.looseLineMargin,
  // ai/line.ts looseLimits): the AI ran wide off its S-bends' exits into the bales
  pbzline: atLoad('pbzline'),
  // the AI's held drift on loose ground not held while the car is over its speed plan: it brakes
  // first (ai/driverPedals.ts pedals; the drift held its throttle and no brake before)
  driftbrake: atLoad('driftbrake'),
  // a chasing police car sounds a siren, the light bar's twin (game/sirens.ts, audiosiren.ts)
  siren: atLoad('siren'),
  // THE HILL CLIMB'S GRADE, step 1 (owner 11-22: a real 7 % climb): the endless road rising
  // HILL_GRADE along its length (highway/hillgrade.ts) - the engine piece, measured alone
  hillgrade: atLoad('hillgrade'),
  // SPIKES PEAK, THE HILL CLIMB, round 2 (owner 11-22: its own track type, the real course at half
  // scale): the road and its climb, in TEST MODE's track lists (world/levels/spikes.ts)
  spikespeak: atLoad('spikespeak'),
  // SHELSLEY SQUALLS, the English hill climb (world/levels/shelsley.ts), under HILL CLIMBS
  shelsley: atLoad('shelsley'),
  // PRESCOT FREE, the second English hill climb (world/levels/prescot.ts), under HILL CLIMBS
  prescot: atLoad('prescot'),
  // the ~5 km course (owner: "nearly 10 minutes"; connecting bends): world/levels/venues/spikes5.ts
  spikeshort: atLoad('spikeshort'),
  // the hill shade's height term from the nearest road on a climbing level (render/glshade.ts)
  climbshade: atLoad('climbshade'),
  // no rally tape on the hill climb (world/load.ts tapePass: ~1600 tape posts on SPIKES PEAK -
  // the loose objects first thought to be floodlight tyre rings, owner's yes 11-22)
  hillnotape: atLoad('hillnotape'),
  // the kept drop code switched on: a bend's outside falls away past its verge (hillground.ts)
  spikedrops: atLoad('spikedrops'),
  // SPIKES PEAK'S REWORK (owner on round203), each its own switch: the road as true curves (its
  // corners looked "hexagonal"); the two-way road's centre line; the scenery stones; the movable
  // stones (cones/stones.ts: a 2 % puncture a hit, likelier driven over each hit); the drops' looks
  // - scree on steep ground, a drop shadow, height haze (world/levels/spikes*.ts)
  spikesmooth: atLoad('spikesmooth'),
  spikemarks: atLoad('spikemarks'),
  spikestones: atLoad('spikestones'),
  spikerocks: atLoad('spikerocks'),
  // SPIKES PEAK's scenery stones (?spikestones) and the drops' boulders (?dropposts) solid -
  // rock props as anywhere (world/barriers.ts solidsFromProps); they had no solid (owner 11-23)
  stonesolid: atLoad('stonesolid'),
  // both hill climbs' roads fitted as smooth curves within 0.75 m of the trace (owner 11-23:
  // "segmented corners"; world/levels/climbcurves.ts)
  climbcurves: atLoad('climbcurves'),
  // SHELSLEY SQUALLS: the road out of sight past the start and the finish (250 m each), the
  // woods across the whole map (owner 11-23: "trees only next to the road"; shelsleydress.ts)
  shelsleywoods: atLoad('shelsleywoods'),
  spikescree: atLoad('spikescree'),
  spikeshadow: atLoad('spikeshadow'),
  spikehaze: atLoad('spikehaze'),
  // PIT STOPS STEP 3 (owner 11-22, the plan approved): fuel in races with pit stops - its use and
  // weight, refuelling where a race needs it, the gauge, the AI's fuel stops (game/fuel.ts)
  fuel: atLoad('fuel'),
  // CAR BATCH 1 (owner 11-22): the Fjord Fiester (a Ford Fiesta Mk7 1.25), ROAD / Hatch, in the
  // traffic at its real share (newcars2.ts)
  fiester7: atLoad('fiester7'),
  // CAR BATCH 1: the Vaxhaul Coarsa (a Vauxhall Corsa C 1.2 16V), ROAD / Hatch, in the traffic at
  // its real share (newcars2.ts)
  coarsa: atLoad('coarsa'),
  // CAR BATCH 1: the Folksvagon Pollo (a Volkswagen Polo Mk5 6R 1.2), ROAD / Hatch, in the traffic
  // at its real share (newcars2.ts)
  pollo: atLoad('pollo'),
  // CAR BATCH 1: the Vaxhaul Ashtray (a Vauxhall Astra J 1.6), ROAD / Hatch, in the traffic at its
  // real share (newcars2.ts)
  ashtray: atLoad('ashtray'),
  // CAR BATCH 1: the Nissun Cashcow (a Nissan Qashqai J11 1.5 dCi), ROAD / SUV, in the traffic at
  // its real share (newcars2.ts)
  cashcow: atLoad('cashcow'),
  // CAR BATCH 1: the Toyoter Yawris (a Toyota Yaris Mk2 1.0 VVT-i), ROAD / Hatch, in the traffic at
  // its real share (newcars2.ts)
  yawris: atLoad('yawris'),
  // CAR BATCH 1: the Pugoat 106 (a Peugeot 106 phase 2 1.1), ROAD / Hatch, in the traffic at its
  // real (rare) share (newcars2.ts)
  pugoat106: atLoad('pugoat106'),
  // CAR BATCH 1: the Kiya Sportsage (a Kia Sportage QL 1.6 GDi), ROAD / SUV, in the traffic at its
  // real share (newcars2.ts)
  sportsage: atLoad('sportsage'),
  // CAR BATCH 1: the Skode Octayevia (a Skoda Octavia Mk3 Estate 1.6 TDI), ROAD / Estate, in the
  // traffic at its real share (newcars2.ts)
  octayevia: atLoad('octayevia'),
  // CAR BATCH 1: the Mershady Sprintah (a Mercedes Sprinter W906 313 CDI MWB high roof), ROAD /
  // Van, in the traffic at its real share of the vans (newcars2.ts)
  sprintah: atLoad('sprintah'),
  // CAR BATCH 2: the Madza MX-Fiver (a Mazda MX-5 NA 1.6), ROAD / Sports, in the traffic at its
  // real share (newcars3.ts)
  mxfiver: atLoad('mxfiver'),
  // CAR BATCH 2: the BMV Em3 (a BMW M3 E46 coupe), ROAD / Sports, in the traffic at its real share
  // (newcars3.ts)
  em3: atLoad('em3'),
  // CAR BATCH 2: the Mitsubushy Lanced Evo VI (a Mitsubishi Lancer Evolution VI GSR), ROAD /
  // Saloon, in the traffic at its real share (newcars3.ts)
  lanced: atLoad('lanced'),
  // CAR BATCH 2: the Honder Civvic Type Arr (a Honda Civic Type R FK8), ROAD / Hatch, in the
  // traffic at its real share (newcars3.ts)
  civvicr: atLoad('civvicr'),
  // CAR BATCH 2: the Toyoter Truenoh AE86 (a Toyota Sprinter Trueno GT-Apex), ROAD / Sports, in
  // the traffic at its real (vanishing) share (newcars3.ts)
  truenoh: atLoad('truenoh'),
  // CAR BATCH 2: the Vaxhaul Novice (a Vauxhall Nova GTE / GSi 1.6), ROAD / Hatch, in the traffic
  // at its real share (newcars3.ts)
  novice: atLoad('novice'),
  // CAR BATCH 2: the Folksvagon Gulf GTEye Mk2 (a VW Golf GTI Mk2 8v), ROAD / Hatch, in the
  // traffic at its real share (newcars3.ts)
  gulfmk2: atLoad('gulfmk2'),
  // CAR BATCH 2: the Fjord Escourt RS2000 (a Ford Escort Mk2 RS2000), ROAD / Saloon, in the
  // traffic at its real share (newcars3.ts)
  escourt: atLoad('escourt'),
  // CAR BATCH 2: the Toyoter Silica GT-Fore (a Toyota Celica GT-Four ST205), ROAD / Sports, in
  // the traffic at its real share (newcars3.ts)
  silica: atLoad('silica'),
  // TURBO LAG (owner-approved 11-23): a turbo engine's boost builds over its spool time after the
  // throttle opens, its torque capped meanwhile (physics/turbo.ts: the diesels and the turbos)
  turbolag: atLoad('turbolag'),
  // SPIKES PEAK's drops as cliffs (render/dropcliff.ts; owner 11-22: "too distinct / not clearly
  // drops"), each its own: darkness and haze by depth below the road (in place of the steepness's
  // darkening); a light rock rim where the ground breaks away, a dark band below it; rock and scree
  // streaks down the fall; reflector posts and boulders along the drops' edges
  dropdepth: atLoad('dropdepth'),
  droplip: atLoad('droplip'),
  dropstreaks: atLoad('dropstreaks'),
  dropposts: atLoad('dropposts'),
  // a reset only ever back onto road the car has driven this lap (game/drivenspot.ts; owner 11-23:
  // never onto the bit a cut reached, never the other road at a crossing)
  resetdriven: atLoad('resetdriven'),
  // the climb's steep ground drawn with soft, wobbling edges, nearby patches run together (owner
  // 11-22: "smoother but random edges ... one section or a smooth blend"; render/shadeblend.ts)
  dropblend: atLoad('dropblend'),
  // at night, a straight tunnel's underground stretch keeps only its own cars' light off the ground
  // above it - the road or ground on top, its cars and the lamps lit as anywhere (render/
  // lightdecks.ts paintUnderground; it had the night's dark put back over all of it, last)
  tunneltop: atLoad('tunneltop'),
  // CROSSOVER CROSS, the head-to-head swap-over outdoors (world/levels/crossovercross-venue.ts),
  // under RALLYCROSS
  crossovercross: atLoad('crossovercross'),
  // NITROUS NOOK, the outdoor Nitro-style rallycross with its gap jump over the track
  // (world/levels/nitrousnook-venue.ts), under RALLYCROSS; a car in the air passes over the cars
  // under it (contact.ts apartInAir)
  nitrousnook: atLoad('nitrousnook'),
  // its barriers tidied (owner 11-23 "messy Armco"): no fold, no end in the joker lane, no Armco
  // stub (world/levels/nitrousarmco.ts)
  nnarmco: atLoad('nnarmco'),
  // PERF (owner: "the AI doesn't need to worry about barriers as such"; every car, being exact):
  // the wall clamps skipped while no wall is within the car's reach (world/reachfield.ts)
  reachskip: atLoad('reachskip'),
  // FUEL'S START (decided 11-23, TODO 16): fuel on wherever pit stops are; a race over 3 laps
  // starts on half its fuel and the margin lap - always one stop; the AI the same (game/fuel.ts)
  fuelstart: atLoad('fuelstart'),
  // THE AI REWORK, E (owner-approved 11-23): an AI car off the road and slow for 4 s is put back,
  // queued or creeping (game/aistuck.ts) - no more 13-16 s beached at Ste Devote
  beached: atLoad('beached'),
  // THE AI'S COOL-DOWN LAP (owner 11-23): a finished AI car cruises (~72 km/h) while you finish,
  // instead of racing on and running dry (game/cooldown.ts)
  cooldown: atLoad('cooldown'),
  // SPEED LIMITERS (owner 11-23): the road cars their makers limit (the BMWs, the V70 R, the Focus
  // ST at 250, the Model 3 at 233) held to it; mods.topLimit lifts it for an upgrade
  limiters: atLoad('limiters'),
  // THE AI REWORK, A (owner-approved 11-23: faster corners): the plan's tight-corner factor
  // R / (R + 2 m), not 6 m - hairpins nearer the grip (ai/line.ts R_TIGHT_TRUE)
  aispeed: atLoad('aispeed'),
  // THE AI REWORK, C: the throttle opened as the wheel unwinds, within the grip circle that is
  // left (ai/exitthrottle.ts)
  aiexit: atLoad('aiexit'),
  // THE AI REWORK, D: one foot on the pedals - the brake, when pressed, wins; off it, the throttle
  // waits until the car is under the speed it wants (ai/onefoot.ts)
  aipedals: atLoad('aipedals'),
  // PIT LANE MOUTHS (owner 11-23: the pit lane "doesn't link up with the actual track"): a pit
  // lane's merging ends pulled onto the road, so its mouths are paved into it (world/venuepit.ts)
  pitmouth: atLoad('pitmouth'),
  // AI PIT ENTRY (the AI must make their stops): with its stop wanted, an AI plans its stop in its
  // box from before the turn in, on its plan's whole braking (ai/driverPits.ts boxDecel)
  pitentry: atLoad('pitentry'),
  // THE AI REWORK, D: a sliding front (understeer) brakes only when over the target speed; under
  // it, it lifts (ai/driverPedals.ts underFloorFrom)
  understeer: atLoad('understeer'),
};
