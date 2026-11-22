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
// stagetimes, stagepos and stagehold passed 11-22; spikecap passed 11-22.)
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
  // A STAGE'S QUEUE PAST ITS RUN-UP (owner on round205: no cars seen behind at a start - they were
  // there on the set stages; on a generated stage, whose run-up is 45 m, the fifth queued car's
  // place fell past it onto the ghost segment, 174-183 m away): the queue carried on straight back
  // from the run-up's start (game/grid.ts gridPos)
  queuefit: atLoad('queuefit'),
  // SPIKES PEAK, THE HILL CLIMB, round 2 (owner 11-22: its own track type, the real course at half
  // scale): the road and its climb, in TEST MODE's track lists (world/levels/spikes.ts)
  spikespeak: atLoad('spikespeak'),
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
  spikescree: atLoad('spikescree'),
  spikeshadow: atLoad('spikeshadow'),
  spikehaze: atLoad('spikehaze'),
  // SPIKES PEAK's drops as cliffs (render/dropcliff.ts; owner 11-22: "too distinct / not clearly
  // drops"), each its own: darkness and haze by depth below the road (in place of the steepness's
  // darkening); a light rock rim where the ground breaks away, a dark band below it; rock and scree
  // streaks down the fall; reflector posts and boulders along the drops' edges
  dropdepth: atLoad('dropdepth'),
  droplip: atLoad('droplip'),
  dropstreaks: atLoad('dropstreaks'),
  dropposts: atLoad('dropposts'),
  // the climb's steep ground drawn with soft, wobbling edges, nearby patches run together (owner
  // 11-22: "smoother but random edges ... one section or a smooth blend"; render/shadeblend.ts)
  dropblend: atLoad('dropblend'),
  // CROSSOVER CROSS, the head-to-head swap-over outdoors (world/levels/crossovercross-venue.ts),
  // under RALLYCROSS
  crossovercross: atLoad('crossovercross'),
  // NITROUS NOOK, the outdoor Nitro-style rallycross with its gap jump over the track
  // (world/levels/nitrousnook-venue.ts), under RALLYCROSS; a car in the air passes over the cars
  // under it (contact.ts apartInAir)
  nitrousnook: atLoad('nitrousnook'),
  // PIT STOPS (owner 11-15 / 11-22, TODO 16): the pit lane as the race uses it (world/pitlane.ts),
  // Le Manky's 24-hour pit lane from the map data, and your car's stop - the limiter, your box, the
  // PIT STOP menu, the work, GO (game/pitstop.ts, menu/pitmenu.ts, menu/pitrow.ts)
  pitstops: atLoad('pitstops'),
  // a fresh set fitted in a pit stop starts at 50 C on all four (owner 11-22: "the temps should
  // reset to 50° all round"; world/pitlane.ts fitFreshTyreTemps)
  pittyretemp: atLoad('pittyretemp'),
  // the pit stop's layout fixes (foreman 11-22: "nothing essential in a scrolling panel; HUD
  // corners have one owner"): the PIT STOP menu compact on a short (landscape) screen - every row,
  // CONFIRM & GO and CANCEL without scrolling; the PIT LIMITER light kept clear of the minimap and
  // the right column (menu/pitmenu.ts, hud/overlays.ts)
  pitfit: atLoad('pitfit'),
};
