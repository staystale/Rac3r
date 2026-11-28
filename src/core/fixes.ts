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
// pitfit passed 11-22; oldwobbly, hillcursor and recoverwin passed 11-22; debrisgrid, venuegrid,
// prescot, shelsleywoods, stonesolid, spikedrops, dropblend, dropdepth, droplip, dropstreaks and
// dropposts passed 11-28.)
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
  // the ~5 km course (owner: "nearly 10 minutes"; connecting bends): world/levels/venues/spikes5.ts
  spikeshort: atLoad('spikeshort'),
  // the hill shade's height term from the nearest road on a climbing level (render/glshade.ts)
  climbshade: atLoad('climbshade'),
  // no rally tape on the hill climb (world/load.ts tapePass: ~1600 tape posts on SPIKES PEAK -
  // the loose objects first thought to be floodlight tyre rings, owner's yes 11-22)
  hillnotape: atLoad('hillnotape'),
  // SPIKES PEAK'S REWORK (owner on round203), each its own switch: the two-way road's centre
  // line; the scenery stones; the movable stones (cones/stones.ts: a 2 % puncture a hit, likelier
  // driven over each hit); the drops' looks - scree on steep ground, a drop shadow, height haze
  // (world/levels/spikes*.ts)
  spikemarks: atLoad('spikemarks'),
  spikestones: atLoad('spikestones'),
  spikerocks: atLoad('spikerocks'),
  spikescree: atLoad('spikescree'),
  spikeshadow: atLoad('spikeshadow'),
  spikehaze: atLoad('spikehaze'),
  // PIT STOPS STEP 3 (owner 11-22, the plan approved): fuel in races with pit stops - its use and
  // weight, refuelling where a race needs it, the gauge, the AI's fuel stops (game/fuel.ts)
  fuel: atLoad('fuel'),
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
  // CAR BATCH 2: the Fjord Sierrah RS Cossie (a Ford Sierra RS Cosworth), ROAD / Hatch, in the
  // traffic at its real share (newcars3.ts)
  sierrah: atLoad('sierrah'),
  // CAR BATCH 2: the Pugoat 205 GTEye (a Peugeot 205 GTI 1.9), ROAD / Hatch, in the traffic at its
  // real share (newcars3.ts)
  pugoat205: atLoad('pugoat205'),
  // CAR BATCH 2: the Renolt Cinq GT Turbo (a Renault 5 GT Turbo), ROAD / Hatch, in the traffic at
  // its real share (newcars3.ts)
  cinq: atLoad('cinq'),
  // a reset only ever back onto road the car has driven this lap (game/drivenspot.ts; owner 11-23:
  // never onto the bit a cut reached, never the other road at a crossing)
  resetdriven: atLoad('resetdriven'),
  // ?resetdriven's record follows the car step by step while it stays on the road (a hairpin's
  // inside line froze it for the rest of the race), a rejoin within the race's cut slack, and a
  // held record let go after RELEASE m on the road (game/drivenspot.ts)
  resetfollow: atLoad('resetfollow'),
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
  // AI PIT LANES (owner 11-28: "stick to the side of the pit lane without the bays and only drive
  // over the bays when they turn into their own"): the AI keep the fast lane, weave into their own
  // box and out again when the lane behind is clear, follow the car ahead on the lane; one put
  // back from the pit lane goes back before its entrance (ai/driverPits.ts, game/ai.ts)
  pitlanes: atLoad('pitlanes'),
};
