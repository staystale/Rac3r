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
// stepfade passed 12-12.)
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
  // ?aitrailers (owner 12-08): the AI tractors tow a trailer when the player's rig does (the same
  // type; game/grid.ts, game/ai.ts, game/rigstep.ts)
  aitrailers: atLoad('aitrailers'),
  // ?trafficgone (owner 12-08): a stopped or badly damaged traffic car is deleted out of view, not
  // put back after 6 s in view (ai/trafficStep.ts goneStuck)
  trafficgone: atLoad('trafficgone'),
  // ?hwlorries (owner 12-08): articulated lorries with real trailers in the highway traffic
  // (ai/trafficRig.ts)
  hwlorries: atLoad('hwlorries'),
  // ?soundtest=1: the listening page over the menu and the demo renderer of tools/soundemo.mjs
  // (audiosoundtest.ts); not part of the game
  soundtest: atLoad('soundtest'),
  // ?dakar (owner 12-06): the Paris-Dakar stages - open desert, checkpoint gates, a map and a
  // compass (dakar.ts, game/gates.ts, hud/compass.ts, menu/dakarmap.ts)
  dakar: atLoad('dakar'),
  // ?morestones (owner 12-12: "small stones standard on every level, movable"; only on off-road
  // ground): small loose stones beside the rally stages' and the Dakar stages' routes and in
  // patches on the highways' verges (world/morestones.ts, highway/vergestones.ts)
  morestones: atLoad('morestones'),
  // ?pebblefix (owner 12-12: "yes mostly, a few is ok"): no loose stone inside a solid prop (moved
  // to the nearest free spot), and most of Spikes Peak's and Col de Turini's pebbles that lay on
  // the road moved off it, a few left on the straights (world/morestones.ts,
  // world/levels/spikesdress.ts)
  pebblefix: atLoad('pebblefix'),
  // ?dakarhills (owner 12-12: "more steep hills and pits ... a bit more extreme, not everywhere"):
  // seeded steep hills and deep pits on the three Dakar stages (src/dakarhills.ts)
  dakarhills: atLoad('dakarhills'),
  // ?turini (owner 11-09, TODO 3c item 2): Col de Turini, the Monte-Carlo night stage traced
  // from the map data (world/levels/turini.ts, docs/specs/wrc-turini.md)
  // ?turiniclear: Turini's mid-stage dressing on the racing line moves to the outside of its bend
  // (world/levels/turiniclear.ts)
  turiniclear: atLoad('turiniclear'),
  // ?safariford: Safari's two splashes as a shallow stream band across the road, not round pools
  safariford: atLoad('safariford'),
  turini: atLoad('turini'),
  // ?ouninpohja (TODO 3c item 2): Ouninpohja, the Rally Finland gravel stage with jump crests
  // (world/levels/ouninpohja.ts, docs/specs/wrc-ouninpohja.md)
  ouninpohja: atLoad('ouninpohja'),
  // ?sardinia (TODO 3c item 2): Sardinia, the Rally Italia Sardegna rough gravel stage
  // (world/levels/sardinia.ts, docs/specs/wrc-sardinia.md)
  sardinia: atLoad('sardinia'),
  // ?safari (TODO 3c item 2): Safari, the Kenya red-earth stage (world/levels/safari.ts,
  // docs/specs/wrc-safari.md)
  safari: atLoad('safari'),
  // ?acropolis (TODO 3c item 2): Acropolis, the Greek mountain-gravel stage
  // (world/levels/acropolis.ts, docs/specs/wrc-acropolis.md)
  acropolis: atLoad('acropolis'),
  // ?sst (owner 11-09: "Sst it is then"): the Stadium Super Trucks tracks - venues with jump ramps
  // (world/levels/sst-venues.ts, docs/specs/sst.md)
  sst: atLoad('sst'),
  // ?ttfeel (owner 12-08: "maybe check them too", after the Super Trucks that spun): the trophy
  // truck's weight, tyres and axle stiffness from its real numbers (ttfeel.ts)
  ttfeel: atLoad('ttfeel'),
  // ?dakarhint (owner 12-06 v2, to judge): a gold tick on the compass ring
  // toward the next gate
  dakarhint: atLoad('dakarhint'),
  // more lorry CARGO (docs/specs/cargo.md): the timber trailer with logs, a military flatbed with
  // a tarpaulin, and a car transporter, loaded and empty
  cargomore: atLoad('cargomore'),
  cargoloose: atLoad('cargoloose'),
  // ?strapwear (owner 12-12): lighter hits wear a load's straps, and the hit that loosens a piece
  // starts lower (4.5 / 12 m/s, was 6 / 16), on every load, most on a car transporter
  // (physics/cargoloose.ts loadHit)
  strapwear: atLoad('strapwear'),
  // ?stubkink (owner 12-12): the arms a torn wheel left on the car are kinked by the corner's
  // impact damage like an attached wheel's (scaled by the arm's drawn width), upright and rolled
  // (render/cars.ts drawLostWheel, render/carunder.ts), and a thrown arm, shaft or rod is never
  // straight (render/carparts.ts drawnBit)
  stubkink: atLoad('stubkink'),
  longcam: atLoad('longcam'),
  // ?rigpull (owner 12-12, option A): the motorway's crown halved (0.03 to 0.015, every highway
  // road type) and the trailer's body gets its own slope force, so a rig no longer drifts to the
  // low side of the road
  rigpull: atLoad('rigpull'),
  // ?finishplace (owner 12-12: the finish jingle after a stage): the player's place from the
  // results table (raceflow.ts endRace), stages and penalties included
  finishplace: atLoad('finishplace'),
  // ?jingleclear (owner 12-12): the results screen stops the finish cheer, turns the race bus
  // down as behind the menu, plays the place jingle 3 dB louder and pulses the player's row on
  // its notes (menuflow.ts stepResults, menu/race.ts, the highway's table too); the four cheers
  // play equally loud (moresounds.ts CHEER_MATCH_DB)
  jingleclear: atLoad('jingleclear'),
  // ?feltgrip (owner 12-12: the AI slows too much for patches of snow and ice): the road's own
  // surface is planned as it is, a patch on it (snow, ice, oil, water, wear mud) by a share of its
  // grip loss that grows with its length along the line (none under 15 m), the slowing a surface
  // change asks for no harder than a lift, and each driver feels its grip from its tyres' slip and
  // scales its speeds by it (ai/patchPlan.ts, line.ts, driverFelt.ts)
  feltgrip: atLoad('feltgrip'),
  // ?soundgone (owner 12-12): a sound tied to a place (a crash, a train, an animal) keeps playing
  // there and follows its distance from your car after a RESET; a RESTART flushes every sound of
  // the old race; a car taken away takes its crash sounds, its idle and its fuel flow with it
  // (audiocrash.ts, audiosfx.ts, game/crashsounds.ts, game/aiengines.ts, game/pitstop.ts)
  soundgone: atLoad('soundgone'),
  // CAR BATCH 13 (newcars18.ts, newcars19.ts, render/newcarlooks17.ts), each its own switch
  leeon: atLoad('leeon'),
  i30n: atLoad('i30n'),
  amggt: atLoad('amggt'),
  vantage: atLoad('vantage'),
  s720: atLoad('s720'),
  w190evo2: atLoad('w190evo2'),
  cinq2: atLoad('cinq2'),
  i20n: atLoad('i20n'),
  see3: atLoad('see3'),
};
