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
// dakarhills, passed 12-12; aitrailers (AI rigs tow random trailers) passed 12-13; trailwheels,
// hissmatch, leakclick, loosesolid, rollwall, pinsnap, stubkink, feltgrip and b12traffic passed
// 12-13; soundlevels, oiltanker, rigstart, rigfollow and airework passed 12-13; walkstyle and
// car batch 14 (pickanto, tiposw, a3t, rs2avant, manta400, pug206, xsarakit, polorx) passed
// 12-14.)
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
  // ?dakar456=1 (owner 12-13: more Dakar stages, a rocky canyon, a dune sea and a dried salt lake,
  // each its own time of day): the menu lists Pairs-Dakkar 4, 5 and 6, built by the same
  // generator with a theme of how much of each feature it lays (dakartheme.ts); off, the three
  // stages are as they were
  dakar456: atLoad('dakar456'),
  // ?soundtest=1: the listening page over the menu and the demo renderer of tools/soundemo.mjs
  // (audiosoundtest.ts); not part of the game
  soundtest: atLoad('soundtest'),
  // ?turiniprops (CI propcheck: 9 solid props on Col de Turini's road): a corner block or crowd
  // moved off its bend must clear EVERY leg of the road (it landed on the hairpin's other leg), a
  // one whose body overlaps the road moves too, a sponsor board lying on any leg is dropped
  // (world/levels/turiniclear.ts offTheRoad)
  turiniprops: atLoad('turiniprops'),
  // ?turinigrade=0.5 (owner 12-13: Turini's snowy hills are too steep to climb, even on studs): a
  // dial 0..1 that scales the stage's whole climb (the rise after the hairpin flattening) to that
  // share of today's; 0 / absent leaves the stage as it was (world/levels/turini.ts)
  turinigrade: dialAtLoad('turinigrade'),
  // ?turinirework=1 (owner 12-13: the loopy Col de Turini sections, split in two): the menu lists
  // Col de Turnip 1 and 2 instead of the one stage - the road reworked (no crossing, legs clear
  // apart, venues/turini-rework.ts), the climb at 0.35, every prop kept off every leg by its whole
  // footprint (world/levels/turinirework.ts, turinifoot.ts); off, the old stage is as it was
  turinirework: atLoad('turinirework'),
  // ?stubtuck=1 (owner 12-13: arms still stick out past the car's side, rolled too): the leftover
  // arms of a torn wheel on a closed car (below the hit size that throws the wishbone) are bent in
  // until their tip sits at or inside the drawn body outline, upright and rolled; a bigger hit
  // takes more in (render/armtuck.ts)
  stubtuck: atLoad('stubtuck'),
  // ?draworder=1 (owner 12-13: sparks glowed through a car's roof; headlight beams lit a petrol
  // canopy's roof): a spark under a car is hidden by its body (the night's spark light is clipped
  // off the cars' footprints), and the night's dark goes back over every roof - a canopy, a
  // shop, a services hall, a shack, a rock arch's span - after every light (render/lightroofs.ts)
  draworder: atLoad('draworder'),
  // ?jokeridx=1: a driver that switches onto the joker branch (or the pit lane) carries the new
  // path and its index on through the rest of that drive step, not the main line's index with
  // the branch's path (hairpinFollow planDecel read past the branch's end and threw)
  jokeridx: atLoad('jokeridx'),
  // ?jokercost=1: the results table's guess for an unfinished car that has not taken its joker
  // is the venue's measured joker cost (JokerRule.estCost), not 5 s for every track
  jokercost: atLoad('jokercost'),
  // ?nookwedge=1: the AI's speed plan counts no braking while a car is in the air over a kicker's
  // gap (ai/airSpan.ts), so it brakes before the kicker, not after the landing (Nitrous Nook: it
  // landed 6 m/s over the plan, 45 m short of the hairpin, and wedged on the bank)
  nookwedge: atLoad('nookwedge'),
  // ?dirtbank=1: the speed plan's braking into a bend counts 0.8 of the cornering grip as the
  // friction circle's radius (ai/planBrake.ts), so the AI is slower into bends it brakes for and
  // keeps its front (Nitrous Nook's bend after the crossover: it slid 6 m wide onto the bank)
  dirtbank: atLoad('dirtbank'),
  // ?resultspen=1 (owner 12-13: penalties written but not applied to the places): the results
  // table's TIME is the time as driven, PEN the penalty, GAP and the order from both (a TOTAL
  // column where it fits); a stage car's predicted time (home before your green, or not yet
  // started when you finish) gets its driver's own spread, so a field at the pace cap does not
  // finish on one identical time (game/grid.ts, menu/race.ts)
  resultspen: atLoad('resultspen'),
  // ?chevronsound=1 (owner 12-13: a chevron hit sometimes plays nothing): a board a car hits is
  // never silent for a count of reasons measured in the real game - a hit at 1.0..1.5 m/s
  // closing speed plays the pole layer at its quietest (the floor was the damage floor, the tyre
  // thud's is 1.0), a sub-floor graze no longer starts the 0.3 s cooldown a real hit then fails
  // against, a board's layer takes the oldest voice when four car crashes fill them (it was
  // dropped), and a car driving over a flattened board plays the light part-over sound
  // (crashqueue.ts, audiocrash.ts, cones/coneCar.ts)
  chevronsound: atLoad('chevronsound'),
  // ?menudenied=1 (owner 12-13: a negative tone on a greyed-out menu button): a locked button is
  // not HTML-disabled (that fires no click) but greyed by the class is-locked, aria-disabled; a
  // press plays 'menu-denied' (the fail sound's opening, brief, at the back press's level) and
  // does nothing else; off, the disabled buttons are silent as before (menu/widgets.ts lockButton)
  menudenied: atLoad('menudenied'),
  // ?loadall=1 (owner 12-14: every slow switch gets the one loading screen): leaving a race for
  // the menu (the pause menu's TRACK SELECT / MAIN MENU, the results' buttons) builds the menu
  // race's level, a freeze with no sign of work; with this on it goes behind the loading screen,
  // titled MENU, when the menu's level is another one (game/menuflow.ts enterMenu)
  loadall: atLoad('loadall'),
  // ?loadtips=1 (owner 12-14): every loading screen shows one tip under its bar, picked at random,
  // never the same twice in a row (menu/loadtips.ts, menu/loadscreen.ts); its timing is unchanged
  loadtips: atLoad('loadtips'),
  // ?lplates=1: the Kiya Pickanto wears learner plates (a white square with a red L) on its front
  // and rear edges; with ?lroof=1 also a driving-school roof sign (render/lplates.ts)
  lplates: atLoad('lplates'),
  lroof: atLoad('lroof'),
  // ?freetrailer=1 (COLLISIONS part 1): a trailer off its pin is a contact body. The contact pass
  // runs for a rig alone on the road once its trailer is free (it ran only with AI or traffic, so
  // the cab and its loose trailer drove through each other), and a trailer fresh off its pin stays
  // out of its own cab's contact until the two have been clear once (its nose lies over the cab's
  // tail on the pin, and the contact threw them 2 m apart) (contact.ts, game/sim.ts)
  freetrailer: atLoad('freetrailer'),
  // ?rolledcar=1 (COLLISIONS part 1): a rolled car's box across it is its drawn rolled body's, as
  // a rolled trailer's is (physics/rollfoot.ts), not the upright box it keeps
  rolledcar: atLoad('rolledcar'),
  // ?rigputback=1 (COLLISIONS follow-up, Old Wobbly): a towing AI rig put back by a stuck or
  // injured reset stands as the player's rig does (along the road, inside the edge, its trailer
  // following the road's line behind it, the next spot back where it does not fit). The new
  // trailer was laid straight behind a cab half over the edge, the world clamp shoved it 2.6-3.6 m
  // off the pin on its first step, and the joint threw the cab at 120 km/h and broke the pin,
  // over and over (game/ai.ts aiReset, game/airigspot.ts). Also YOUR reset keeps clear of the
  // trailers the AI tow, a trailer left loose on the road too: put down on one, the contact
  // shoved your cab 0.5 m on its first step, the pin gap threw it at 8.8 m/s and the pin broke
  // (game/resetspot.ts resetOthers)
  rigputback: atLoad('rigputback'),
  // ?loosemass=1 (COLLISIONS part 2): every loose object (pallets, logs, pipes, crates, barrels,
  // bales, cones, tyres, parts, stones) meets a car by the real two-body impulse by mass, the
  // loose container's (cones/coneLong.ts twoBodyHit), each kind keeping its own restitution. It
  // had the car's speed x (1 + e) whatever its weight (a cone flew at 2.45 x the car's speed), the
  // car lost a capped share, and a stone or a piece off a trailer was scaled down by hand; a
  // car's reach also runs to a long car's nose, as a lorry met objects half inside its front
  // (cones/coneCar.ts transferMomentum, carReachM; cones/coneStep.ts). A loose thing sliding on the
  // default drag slows at a constant friction (4.5 m/s2), and a banger / caravan / podium bounces
  // off a car as a car does (contact.ts CAR_E)
  loosemass: atLoad('loosemass'),
  // ?fafe=1: the Fafe rally stage (Rally de Portugal) in the menu: a gravel road east of Fafe
  // traced from the map with its heights, half scale, plantations, crowds and one authored jump
  // crest (world/levels/fafe.ts)
  fafe: atLoad('fafe'),
  // ?panzer=1: the Panzerplatte rally stage (Rallye Deutschland) in the menu: the concrete-slab
  // Ringstrasse of the Baumholder range traced from the map, half scale, hinkelstein stones along
  // its edge (world/levels/panzer.ts)
  panzer: atLoad('panzer'),
  // ?condor=1: the El Condor rally stage (Rally Argentina) in the menu: the Altas Cumbres gravel
  // road above Cordoba traced from the map with its heights, half scale, granite boulders and
  // crowds on knolls of rock (world/levels/condor.ts)
  condor: atLoad('condor'),
  // ?whaanga=1: the Whaanga Coast rally stage (Rally New Zealand) in the menu: the gravel coast
  // road south of Raglan traced from the map with its heights, half scale, the sea drawn as
  // scenery water on one side (world/levels/whaanga.ts)
  whaanga: atLoad('whaanga'),
  // ?tcmap=1: the TEST CENTRE level: a UK learner-driver training ground, 600 x 450
  // m, in the test grounds' list: a ring road (lap, RESET, line), eight roundabouts, car parks
  // with forward, reverse and parallel bays (Level.bays), a wet skid pan, an 8 % hill start,
  // a zebra, a coned course, houses, a dual carriageway with slip roads (world/levels/
  // testcentre.ts); no parking AI, missions or licence yet
  tcmap: atLoad('tcmap'),
  // ?tcpark=1 (with ?tcmap=1; step 4 of the Test Centre plan): the AI parks. On a level with bays
  // (Level.bays) a driver now and then leaves the ring along the road to a car park, picks a free
  // forward bay, drives in nose first at walking pace, stands square in it, backs out, drives
  // back to the ring and waits for a gap before it joins (ai/driverPark.ts, parkPick.ts,
  // parkPlan.ts, parkFollow.ts, parkRoute.ts); off, no driver parks
  tcpark: atLoad('tcpark'),
  // ?corsica=1: the Corsica rally stage (Tour de Corse) in the menu: a narrow twisty mountain
  // tarmac road above Vico traced from the map with its heights, half scale, stone walls and
  // maquis scrub (world/levels/corsica.ts)
  corsica: atLoad('corsica'),
  // ?mexico=1: the Mexico rally stage (Rally Guanajuato) in the menu: a high dry gravel road
  // near Guanajuato traced from the map with its heights, half scale, cactus and scrub
  // (world/levels/mexico.ts)
  mexico: atLoad('mexico'),
  // ?tclicence=1: in the Test Centre (?tcmap) every car wears L plates, front and rear, at its real
  // nose and tail; the other cars there also carry the driving-school roof sign, yours does not
  // (render/lplates.ts wearsLPlates is the one rule, to change when the licence takes them off)
  tclicence: atLoad('tclicence'),
  // ?markcull=1: the painted road marks that are wholly off the screen are not stroked: every
  // mark's box is worked out once per level and tested against the view each frame
  // (render/paintcull.ts); the pixels on screen are the same
  markcull: atLoad('markcull'),
  // ?japan=1: the Japan rally stage (Rally Japan) in the menu: a narrow tarmac road through dense
  // cedar forest in the Aichi hills east of Toyota, traced from the map with its heights, half
  // scale, guard rails on the bends (world/levels/japan.ts)
  japan: atLoad('japan'),
  // ?croatia=1: the Croatia rally stage (Croatia Rally) in the menu: a fast bumpy tarmac county
  // road in the Zagorje hills with cut and patched stretches, villages and vineyards, traced from
  // the map with its heights, half scale (world/levels/croatia.ts)
  croatia: atLoad('croatia'),
  // ?estonia=1: the Estonia rally stage (Rally Estonia) in the menu: a fast gravel county road east
  // of Elva with big authored jumps, pine and birch forest and open fields, traced from the map
  // with its heights, half scale (world/levels/estonia.ts)
  estonia: atLoad('estonia'),
  // ?enginedeath=1 (owner 12-14): SEVERE damage kills the engine through the one seized state
  // (physics/enginedeath.ts): the engine's corner pair (the front pair, the rear pair for a mid or
  // rear engine) crushed to 0.98 by a hit, or all four corners' mean over 0.8. A pop and the
  // engine winding down and cutting out (sfx 'engine-death'), grey then black smoke, the engine
  // loop off, no starter; a RESET mends it as a seize, an AI is put back by the usual hurt wait
  // (game/ai.ts); the dev readout names the rule (hud/controls.ts)
  enginedeath: atLoad('enginedeath'),
  // ?oillight=1 (owner 12-14): the oil pressure light comes on (amber) as soon as oil leaks, not
  // only when the sump is nearly empty; the seize timing is untouched (physics/engineheat.ts
  // engineLights)
  oillight: atLoad('oillight'),
  // ?overbrake=1: the pro AI on a fast hard-surface stage (Panzer Pancake) brakes earlier into a
  // bend after a long straight: the plan's friction circle is 0.8 of the cornering grip up to
  // 22 m/s, falling to 0.6 at 32 m/s (ai/planBrake.ts). It braked into the bend, the front
  // saturated and the car slid 22-28 m wide (the over-slide brake release was not the cause)
  overbrake: atLoad('overbrake'),
  // ?lorrysounds=1: a lorry or bus (carclass type Truck or Bus, a tractor unit with or without
  // its trailer) hisses its air brake once as it comes to a stop (below 1 m/s after over 5 m/s),
  // and beeps (2 s file, looped) while it reverses (along-speed under -0.5 m/s); the player's,
  // the field's and the traffic's by distance, the nearest 3 beepers only (game/lorrysounds.ts)
  lorrysounds: atLoad('lorrysounds'),
  // ?gravelai=1: the speed plan's braking into a bend counts the cornering already using the
  // grip on loose ground too (ai/planBrake.ts bendsTakeGrip; it was grip 0.7 and up only): on
  // gravel the pro AI braked at the limit into a bend taking 0.5-0.7 g across, slid and ran wide
  gravelai: atLoad('gravelai'),
  // ?names=1 (owner 12-14): every AI racer has a driver name (a parody pun, drivernames.ts, dealt
  // by the race's seed, game/gridnames.ts) shown with its number on the results table and podium;
  // SETTINGS takes your own name (menu/namefield.ts, checked by namefilter.ts: swearing, slurs and
  // spaced / dotted / leetspeak spellings turned down), kept in the profile, shown on your row
  // (YOU when none)
  names: atLoad('names'),
  // ?racenum=1 (owner 12-14): ONE driver number 1-99 picked in SETTINGS beside your name (menu/
  // racenumrow.ts, profile.raceNum), gone from the paint shop; the car wears it at every
  // organised event (circuits, rallycross, stages, hill climbs, ovals: world/levels/category.ts
  // isOrganised) and none in free driving (highway, Test Centre, test grounds); the AI field
  // never uses it; your results row shows it
  racenum: atLoad('racenum'),
  // ?wrclabel=1 (owner 12-14): every WRC stage's menu label reads "WRC · COUNTRY" (WRC · MONTE 1/2)
  // instead of "RALLY STAGE · COUNTRY", on the track list and the setup screen (menu/tracks.ts
  // kindOf); Killder, Sweaty Lamb and the generated stages keep RALLY STAGE
  wrclabel: atLoad('wrclabel'),
  // ?buildlist=1 (owner 12-14): a car's class never changes; the race SERIES pages and pickers of
  // the Test-mode garage (BTCC, GT3, Group B ...) also list the road cars eligible for them (the
  // class's builds, carclass.ts) at race spec under their race names, each car once in a list;
  // picking one drives it at its race levels, picking it from its road class at stock. The
  // Test-mode garage's UPGRADES controls are locked (Story is where levels change). The AI field
  // of a series draws from the same list at race spec
  buildlist: atLoad('buildlist'),
  // CAR BATCH 15 (newcars22.ts, render/newcarlooks19.ts): eight race builds of roster road cars,
  // reached by levels (the Xsarah Kit Car's pattern), each its own switch; off, the car stays a
  // plain road car
  // ?gtrgt3=1: the Nissun GT-Arr GT3 (GT3) build of the roster's road car
  gtrgt3: atLoad('gtrgt3'),
  // ?huragt3=1: the Lamburghini Hurrikan GT3 Evo (GT3) build of the roster's road car
  huragt3: atLoad('huragt3'),
  // ?vantgt3=1: the Aston Martyr Vantage GT3 (GT3) build of the roster's road car
  vantgt3: atLoad('vantgt3'),
  // ?astrabtcc=1: the Vaxhaul Ashtray BTCC (BTCC) build of the roster's road car
  astrabtcc: atLoad('astrabtcc'),
  // ?i30btcc=1: the Hiyundai i30 N BTCC (BTCC) build of the roster's road car
  i30btcc: atLoad('i30btcc'),
  // ?rs200gb=1: the Fjord Arr-Ess 200 Evo (Group B) build of the roster's road car
  rs200gb: atLoad('rs200gb'),
  // ?cinqmaxi=1: the Renolt Cinq Maxi Turbo (Group B) build of the roster's road car
  cinqmaxi: atLoad('cinqmaxi'),
  // ?corsas1600=1: the Vaxhaul Coarsa S1600 (RX Super 1600) build of the roster's road car
  corsas1600: atLoad('corsas1600'),
};
