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
// dropposts passed 11-28; pitlanes, aispeed, aiexit, aipedals, spikespeak, spikeshort, spikemarks,
// spikestones, spikerocks, spikescree, spikeshadow and spikehaze passed 11-29; climbshade and
// hillnotape passed 11-29; beached, nitrousnook, nnarmco, limiters, cooldown, pitmouth,
// crossovercross, reachskip and driftbrake passed 11-29; fuelgauge passed 11-29; resetdriven,
// resetfollow, fuel, fuelstart and car batch 2's last seven - novice, gulfmk2, escourt, silica,
// sierrah, pugoat205 and cinq - passed 11-29; nanguard passed 11-29; drycoats, hillflat,
// hillgrade, flowtraffic and wallmoves (its step 1, FLASH) passed 11-29; looseline (replacing
// pbzline) and shelsley passed 11-29; tunnelskew passed 11-29; climbends dropped 11-30;
// gravelwear, gravelspin, wallshoulder, pitpick and classes2 passed 12-01; upgrades and faults
// passed 12-01; pittiming passed 12-01; aisight passed 12-01.)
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
  // a chasing police car sounds a siren, the light bar's twin (game/sirens.ts, audiosiren.ts)
  siren: atLoad('siren'),
  // CAR BATCH 3, RALLY (owner-approved 11-29), each its own switch (newcars4.ts): the Fjord Pumah
  // S1600 (Ford Puma S1600), the Renolt Meggarn Maxi (Renault Megane Maxi), the Hiyundai Coupay
  // Kit (Hyundai Coupe Kit), the Skode Flabia R5 (Skoda Fabia R5), the Lunchia Delta Intergrill
  // (Lancia Delta HF Integrale Group A), the Lunchia 037 (Lancia 037 Rally)
  pumah: atLoad('pumah'),
  meggarn: atLoad('meggarn'),
  coupay: atLoad('coupay'),
  flabia: atLoad('flabia'),
  delta: atLoad('delta'),
  lunchia037: atLoad('lunchia037'),
  // AN AI ON ITS PIT STOP NOT PUT BACK (owner 11-29: "Ai stopping for pit stops seem to reset where
  // they stop"): on its stop's pit lane the BEACHED and NO PROGRESS watches do not run, none of its
  // time in the box carries out of it, and waiting behind another car on its stop is a queue;
  // wedged, crashed or turned round there, STAYED still fires (game/aistuck.ts onPlannedStop)
  pitstuck: atLoad('pitstuck'),
  // CAR BATCH 4, RALLYCROSS (owner 11-29: the padding plan's batch 4), each its own car
  // (newcars5.ts, render/rxcarlooks.ts): the RX Supercars - the Ordi Ess1 RX Kwattro (Audi S1
  // EKS RX), the Citrone DeeEss3 RX (Citroen DS3 RX), the Volvoh See30 RX (Volvo C30 RX)
  s1rx: atLoad('s1rx'),
  ds3rx: atLoad('ds3rx'),
  c30rx: atLoad('c30rx'),
  // the Super 1600s - the Citrone See2 (Citroen C2), the Larder Kalina (Lada Kalina), the Fyat
  // Puntoh (Fiat Punto)
  c2s16: atLoad('c2s16'),
  kalina: atLoad('kalina'),
  puntos16: atLoad('puntos16'),
  // the Olsbugs RX Lite (the Olsbergs MSE RX Lites car), a class of its own (one-make)
  rxlite: atLoad('rxlite'),
  // the folkrace beginner RX cars - the Volvoh 240, the Sarb 900, the Volvoh 740
  folk240: atLoad('folk240'),
  folk900: atLoad('folk900'),
  folk740: atLoad('folk740'),
  // CAR BATCH 3, RALLY, half 1 (newcars4.ts): the Fyat Sixcento Kit (Fiat Seicento Kit Car), the
  // Dyehatsu Sharade GTti (Daihatsu Charade GTti, Group A), the Vaxhaul Adumb R2 (Opel Adam R2),
  // the Pugoat 208 Rally4 (Peugeot 208 Rally4), the Suzooki Swiff S1600 (Suzuki Swift S1600)
  sixcento: atLoad('sixcento'),
  sharade: atLoad('sharade'),
  adumb: atLoad('adumb'),
  pugoat208: atLoad('pugoat208'),
  swiff: atLoad('swiff'),
  // CAR BATCH 5, BEGINNERS (owner 11-29: the padding plan's batch 5), each its own car and in the
  // traffic at its real share (newcars6.ts, render/beginnerlooks.ts): the city cars - the Citrone
  // Too-See-Vee (Citroen 2CV), the Fyat 126, the Trabunt 601
  twocv: atLoad('twocv'),
  fyat126: atLoad('fyat126'),
  trabunt: atLoad('trabunt'),
  // the hatches - the Fjord Kar (Ford Ka), the Honder Jass (Honda Jazz), the Darcia Sandyro (Dacia
  // Sandero), the Kiya Seed (Kia Ceed: ?kiyaseed, not ?seed), the Madza Free (Mazda3)
  kar: atLoad('kar'),
  jass: atLoad('jass'),
  sandyro: atLoad('sandyro'),
  kiyaseed: atLoad('kiyaseed'),
  madzafree: atLoad('madzafree'),
  // the kei roadsters - the Suzooki Capuchino, the Honder Beet, the Dyehatsu Copenn - and the
  // Suzooki Jimminy (Suzuki Jimny)
  capuchino: atLoad('capuchino'),
  beet: atLoad('beet'),
  copenn: atLoad('copenn'),
  jimminy: atLoad('jimminy'),
  // ?cooldownplain (owner 11-30: "AI on the celebration lap do some strange things. They should
  // just follow their normal behaviour, just slower"): a finished AI car is its normal driver
  // under a speed cap (game/cooldown.ts coolCap), not held to a throttle
  cooldownplain: atLoad('cooldownplain'),
  // THE AI REWORK, F: a driver reacts only to the cars it can see (walls, buildings, rock faces
  // block the view), after its reaction time; no field-wide side round a crash (ai/sight.ts)
  aisight: atLoad('aisight'),
  // ?testreset (owner 12-01: "any cars upgraded in test mode should reset after every race back to
  // their stock setting"; 12-02: "everything in the test garage resets"): TRY's levels drive the
  // next run, then every car's saved levels go back to stock when you leave the race or drive;
  // a restart keeps them (menuflow.ts resetTried)
  testreset: atLoad('testreset'),
  // ?upgradeprice (owner 12-01: "price should start around £220 and can go up to like 10-20k ...
  // cheaper cars have cheaper parts and upgrades, but expensive or modded cars cost even more"):
  // the upgrade screen shows the chosen level's price, never charged in TEST (upgradeprice.ts)
  upgradeprice: atLoad('upgradeprice'),
  // ?upgradelooks (owner 12-01: "make different body mods appear at different stages, so more
  // often an upgrade has a visual result too"): the visible upgrades ladder on the car - the cage,
  // flares, wings, pipes, flaps, straps, the worn looks (upgradelooks.ts, render/upgradeparts.ts)
  upgradelooks: atLoad('upgradelooks'),
  // ?rustgrade (owner 12-01, with ?upgradelooks: "when quality is low, like 1, the car is almost
  // completely rusted"): the worn looks graded by QUALITY alone (upgradelooks.ts WORN_GRADED)
  rustgrade: atLoad('rustgrade'),
  // ?paintlock (owner 12-01: "something you have to upgrade to, but only a few times"): the
  // garage's PAINT unlocks at QUALITY 5+ and BODY 3+, the car's current levels (menu/paintlock.ts)
  paintlock: atLoad('paintlock'),
  // ?springcolours (owner 12-02: "each pip of upgrade should have a different spring colour after
  // the stock level has been passed"): SUSPENSION above stock colours the car's springs, on the
  // car and thrown in a crash (render/springcolours.ts)
  springcolours: atLoad('springcolours'),
  // ?roadversions (owner 12-01: "surely we can just change livery and change the stats of those
  // rally cars to be accurate for road"): each batch 3 / 4 rally or RX car is its road car, its
  // rally spec reached by levels, its race parts shown by them (roadversions.ts)
  roadversions: atLoad('roadversions'),
  // ?aiupgrades (owner 12-02: "AI should have random upgrades applied for a race, within spec for
  // that race; same for test"): each AI car its own seeded levels over its anchor, its mods, faults
  // and looks; TEST's setup has an AI UPGRADES toggle (game/aiupgrades.ts, menu/setup.ts)
  aiupgrades: atLoad('aiupgrades'),
  // following into a hairpin: the boxed follow cap brakes as the speed plan does (the plan's 0.70
  // x the car's factors x the line's grip, not 0.9) - ai/hairpinFollow.ts
  hairpinfollow: atLoad('hairpinfollow'),
  // held up behind a slower car and closing on it slowly, an AI lifts first and brakes only if
  // the gap keeps closing (ai/liftFirst.ts)
  liftfirst: atLoad('liftfirst'),
};
