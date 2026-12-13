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
// passed 12-01; pittiming passed 12-01; aisight passed 12-01; upgradelooks, rustgrade, paintlock,
// springcolours, upgradeprice, roadversions, hairpinfollow, pitstuck, cooldownplain and the car
// batches' switches - batch 3 (sixcento, sharade, adumb, pugoat208, swiff, pumah, meggarn,
// coupay, flabia, delta, lunchia037), batch 4 (s1rx, ds3rx, c30rx, rxlite, c2s16, kalina,
// puntos16, folk240, folk900, folk740) and batch 5 (twocv, fyat126, trabunt, kar, jass, sandyro,
// kiyaseed, madzafree, capuchino, beet, copenn, jimminy) - passed 12-02; crashsfx and
// crowdwind, tyreliquid, aiengines,
// crashlayers, sounddist, siren, armsgone, rimdrag, snowedge,
// treeshadow passed 12-06; moresounds, limiter and aisqueal passed 12-07; the car batches'
// switches - batch 8
// (transporta, berlingoh, vivarro, connectt, monsta), batch 9 (kwattro, metro, rs200, em3e30,
// alfa155, accord, primerah, vectrah, lagoona, xsarah), batch 10 (beetel, uno, cleo12, pandah,
// aygoh, mikra13, fiestah, fokuss, crex, pulsah) and batch 11 (break306, passatt, mondayoest,
// rs4, eleven, monno, diabolo, f355, challenga, eks5) - passed 12-07;
// barelimbs, f1teams, localseason, seasongrass, tapstart2,
// soundtwins, surfacevar, rollstart2, watersplash, smokefade2, f1spread passed 12-08; car batch 7
// (hylux, discoverer, patroll, p405, zx16v, countryman, kamass, unimug), the two Stadium Super
// Trucks (sst1, sst2: the cars; ?sst, the tracks, is still under test) and the Next Gen Cup cars
// (nextgen1-3), aiupgrades, sstlook (the trucks rebuilt from real numbers) passed 12-08;
// beetlefix (option A: the full-width body, blunter ends), clockfix passed 12-09;
// bowwave passed 12-10; car batch 12 (xjr9, c9, r18tdi, p908, silverardo, bigfut, fent942,
// mf8s, nova500, renolt4, citarro, looserocks) passed 12-12; cargo, cargospill, cargoroll,
// truckdebris, rollsound, bentarms, wrcshade,
// stepfade passed 12-12; morestones, rigpull, finishplace, trafficgone, car batch 13 (i20n,
// see3, leeon, i30n, amggt, vantage, s720, w190evo2, cinq2), the levels dakar, dakarhint, turini,
// turiniclear, ouninpohja, sardinia, safari, safariford, acropolis and sst, ttfeel, jingleclear
// and soundgone, then strapwear, cargomore, cargoloose, hwlorries, longcam, pebblefix and
// dakarhills, passed 12-12; aitrailers (AI rigs tow random trailers) passed 12-13.)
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
  // ?pinsnap: only a real reset (vehicle.ts reset) lines a trailer up behind its cab; a cab roll's
  // push is no reset, so a trailer whose pin snapped goes over with its load
  // (physics/trailer.ts wasReset)
  pinsnap: atLoad('pinsnap'),
  // ?b12traffic (owner rule: every road car in the traffic at its real share): the Fyat Nova
  // 500 F and the Renolt Four in the highway traffic, their weight off the generic hatch
  // (newcars17.ts BATCH12_TRAFFIC, ai/trafficCtx.ts)
  b12traffic: atLoad('b12traffic'),
  // ?soundtest=1: the listening page over the menu and the demo renderer of tools/soundemo.mjs
  // (audiosoundtest.ts); not part of the game
  soundtest: atLoad('soundtest'),
  // ?loosesolid (owner 12-12): a loose container is the 12.19 x 2.44 m box it is drawn as (not a
  // circle at its middle), keeps its real 18 t and a box's moment of inertia, so a car barely
  // moves it and does not spin it, and a rolled trailer is no longer driven through
  // (cones/coneLong.ts, cones/coneCar.ts)
  loosesolid: atLoad('loosesolid'),
  // ?rollwall (owner 12-13: the invisible wall beside a rolled trailer): a trailer lying on its
  // side collides as the shape it is drawn as (render/rollbody.ts's section at the picture's roll
  // step, its wheels and the load's pieces), not as its upright 2.55 m width
  // (physics/rollfoot.ts, contact.ts, cones/coneCar.ts)
  rollwall: atLoad('rollwall'),
  // ?stubkink (owner 12-12): the arms a torn wheel left on the car are kinked by the corner's
  // impact damage like an attached wheel's (scaled by the arm's drawn width), upright and rolled
  // (render/cars.ts drawLostWheel, render/carunder.ts), and a thrown arm, shaft or rod is never
  // straight (render/carparts.ts drawnBit)
  stubkink: atLoad('stubkink'),
  // ?feltgrip (owner 12-12: the AI slows too much for patches of snow and ice): the road's own
  // surface is planned as it is, a patch on it (snow, ice, oil, water, wear mud) by a share of its
  // grip loss that grows with its length along the line (none under 15 m), and each driver feels
  // its grip from its tyres' slip and scales its speeds by it (ai/patchPlan.ts, line.ts,
  // driverFelt.ts)
  feltgrip: atLoad('feltgrip'),
  // ?turiniprops (CI propcheck: 9 solid props on Col de Turini's road): a corner block or crowd
  // moved off its bend must clear EVERY leg of the road (it landed on the hairpin's other leg), a
  // one whose body overlaps the road moves too, a sponsor board lying on any leg is dropped
  // (world/levels/turiniclear.ts offTheRoad)
  turiniprops: atLoad('turiniprops'),
  // ?leakclick (owner 12-13: a repeated clicking after a tanker tipped and leaked): a car or
  // trailer lying still on a loose part no longer sounds a drive-over again every 0.3 s for ever;
  // only a car moving 0.5 m/s or more drives over a part (cones/coneCar.ts hitByCar)
  leakclick: atLoad('leakclick'),
  // ?turinigrade=0.5 (owner 12-13: Turini's snowy hills are too steep to climb, even on studs): a
  // dial 0..1 that scales the stage's whole climb (the rise after the hairpin flattening) to that
  // share of today's; 0 / absent leaves the stage as it was (world/levels/turini.ts)
  turinigrade: dialAtLoad('turinigrade'),
  // ?hissmatch (owner 12-13: the puncture's hiss can't be heard; "all the hisses the same volume"):
  // the tail of the puncture, the slow puncture and the blow-out and the slow tyre-leak loop each
  // play at the same level, the puncture tail at HISS_LEVEL_DB (audioliquid.ts); the blasts stay
  hissmatch: atLoad('hissmatch'),
  // ?trailwheels (owner 12-13: the trailer's wheels act as normal wheels): each of a trailer's six
  // wheels reads its own ground for its grip (the axle group's force is the sum of the wheels'),
  // wears the ground as a car's tyre does (one pass per wheel per cell it enters), and leaves
  // tracks, skid marks and spray where it is drawn (world/trailwear.ts, physics/trailer.ts,
  // marks.ts)
  trailwheels: atLoad('trailwheels'),
  // ?aisteer (owner 12-13: the AI leaves the track, piles up at the first corner, steers at nothing
  // on straights): the steering aims at the line's heading a look-ahead (2 m + 0.15 s) on, a lead
  // worth 2-3x the car's own turn at speed (the car yawed 1.6x the line's rate, the steer swinging
  // +-2 deg every 0.7 s); only AIM_PREVIEW of that lead is kept, the heading error at the front
  // axle whole (ai/driverSteps.ts steerAim)
  aisteer: atLoad('aisteer'),
};
