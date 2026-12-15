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
// 12-14; loosemass, enginedeath, oillight, menudenied, loadall, loadtips, lorrysounds,
// chevronsound, freetrailer, rolledcar, rigputback, nookwedge, dirtbank (folded into overbrake's
// ramp), overbrake, gravelai, stubtuck, draworder, jokercost, jokeridx and the WRC stages fafe,
// panzer, condor, whaanga, corsica, mexico, japan and croatia passed 12-14.)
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
  // ?hockenheim=1: Hockenheem, the Hockenheimring (Germany) at 1/2 of real length - the GP layout
  // since 2002 (4.574 km): the Parabolika, the Spitzkehre hairpin, the Motodrom stadium; listed
  // with the F1 circuits (world/levels/hockenheim-venue.ts)
  hockenheim: atLoad('hockenheim'),
  // ?mugello=1: Mugellow, the Mugello circuit (Tuscany, Italy) at 1/2 of real length - the GP
  // layout (5.245 km): the long start straight, San Donato, the two Arrabbiata rights, Bucine;
  // listed with the F1 circuits (world/levels/mugello-venue.ts)
  mugello: atLoad('mugello'),
  // ?aicorner=1 (owner 12-14: the AI makes mistakes off-road at every difficulty): the speed plan
  // takes the corner speed from the ground's own peak slip (a loose surface peaks at a big slip
  // angle, so the car is in a slide before it is at the steady-state grip: a margin that grows
  // with the surface's peakK and the corner speed, none on tarmac), and plans the lowest ice /
  // snow grip a corner touches (ai/cornerGrip.ts); off, the plan is as it was
  aicorner: atLoad('aicorner'),
  // ?aiwide=1 (owner 12-15: the AI runs wide and off the track in corners, and is 40 % slower
  // than a good player): the racing line's metres between two points are the points' REAL
  // spacing. A stage's lap lists its return leg as a few long segments, so total / count was
  // 1.4-2.1 x too big (every rally stage and Dakar): the planner read every radius too big
  // (corner speeds x 1.2-1.4), braked at 1.5-2 x its planned decel and looked half as far ahead
  // (ai/centreStep.ts); the stage-time prediction (lineRun) follows
  aiwide: atLoad('aiwide'),
  // ?drift=1 (owner 12-14: slide controller, drift track, drifting AI): the one AI holds a
  // target slip angle with the wheels and the throttle (ai/driftControl.ts) where the EVENT asks
  // for drift (a level's `drift` data: ai/driftEvent.ts), and the menu lists the drift track
  // (world/levels/drifttrack.ts); off, nothing here runs and the game is as it was
  drift: atLoad('drift'),
  // ?driftevent=1 (with ?drift; owner 12-15: drift events run like real ones): the drift
  // track's event is a SOLO QUALIFYING - every competitor (you and the AI count's opponents)
  // does two solo runs, one car on the track, the best counts; the AI's runs are simulated,
  // a board shows the standings between runs and a sheet ends it (game/driftqual.ts,
  // docs/specs/drift.md section 8); off, a drift track race is as it was
  driftevent: atLoad('driftevent'),
  // ?dakar456=1 (owner 12-13: more Dakar stages, a rocky canyon, a dune sea and a dried salt lake,
  // each its own time of day): the menu lists Pairs-Dakkar 4, 5 and 6, built by the same
  // generator with a theme of how much of each feature it lays (dakartheme.ts); off, the three
  // stages are as they were
  dakar456: atLoad('dakar456'),
  // ?stones2=1 (owner 12-14: too few small stones to hit on the off-road levels): every off-road
  // stage (the WRC stages, Dakar, the generated stages, a loose hill climb) is topped up to
  // STONES2_PER_KM loose stones a km, the stones lying nearer the road (world/morestones.ts); off,
  // the 150 a km rule leaves a stage that has 90 or more a km alone
  stones2: atLoad('stones2'),
  // ?softedge=1 (owner 12-14): the edge of every patch of loose ground (the Dakar salt lake's
  // pale crust, a sand or grass spot laid on a level) speckles into its neighbour with the same
  // squares the blend patches are (world/blend.ts addPatchEdgePatches); off, the ellipse edge is
  // a clean cut
  softedge: atLoad('softedge'),
  // ?saltwear=1 (owner 12-14): the salt lake is a ground of its own, SALT CRUST (world/
  // surfaces.ts): the dirt's grip, and a wear rule of the same kind as the others' - two passes
  // break the crust through to the dirt, by the dirt's own mud chance to mud when damp; off, the
  // pale patches are plain dirt
  saltwear: atLoad('saltwear'),
  // ?fluidsoak=1 (owner 12-14): oil, fuel and milk soak into soft ground (sand, gravel, dirt,
  // grass, mud, snow, the salt crust): they spread less, a stain fades from the ground in seconds
  // (world/oil.ts SOAK_S), darker than the liquid's own colour; each liquid's splash and bow wave
  // use its own colours (render/coverlooks.ts SPLASH_LOOK); off, as before
  fluidsoak: atLoad('fluidsoak'),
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
  // ?resultspen=1 (owner 12-13: penalties written but not applied to the places): the results
  // table's TIME is the time as driven, PEN the penalty, GAP and the order from both (a TOTAL
  // column where it fits); a stage car's predicted time (home before your green, or not yet
  // started when you finish) gets its driver's own spread, so a field at the pace cap does not
  // finish on one identical time (game/grid.ts, menu/race.ts)
  resultspen: atLoad('resultspen'),
  // ?projtime=1 (owner 12-15: 7 AI on exactly 2:21.35): a car still running when the stage or race
  // ends gets the time its OWN run gives - its time on the course / the share of the course it
  // has covered - not a cut-off or a prediction every equal car shares; a car with no run to
  // read (under 5 % of the course, not started, or home before your green) gets its predicted
  // time with its driver's own +-3 % spread (raceflow.ts projectedTime, game/grid.ts)
  projtime: atLoad('projtime'),
  // ?lplates=1: the Kiya Pickanto wears learner plates (a white square with a red L) on its front
  // and rear edges; with ?lroof=1 also a driving-school roof sign (render/lplates.ts)
  lplates: atLoad('lplates'),
  lroof: atLoad('lroof'),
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
  // ?tctraffic=1 (with ?tcmap=1): the Test Centre has LEARNER TRAFFIC, not racer AI: slow cars
  // (most with L plates) on the ring and the spine loop (Level.learners), giving way at the
  // roundabouts, parking in free bays with the racers' parking machine, and now and then a car
  // standing in a bay is woken (?parkedsys) and drives on; the AI count does nothing there
  // (ai/trafficLoop.ts, docs/specs/tctraffic.md); off, the level and the traffic are as before
  tctraffic: atLoad('tctraffic'),
  // ?parkedsys=1: ONE PARKED-VEHICLE SYSTEM (ai/standing.ts, docs/specs/parked-vehicles.md): every
  // car the game stops and lets go (the Test Centre's bay cars, breakdowns, fuel stops, waiting
  // police, an AI parked in a bay) is parked with its engine OFF (car.engineOff): no exhaust, no
  // backfires, no engine voice, no throttle, no lights, held by the handbrake; it wakes only by its
  // own rule (a timer, an event, a request), starts for 1 s, then goes. A bump only shoves it.
  // Off, every car stands as before
  parkedsys: atLoad('parkedsys'),
  // ?tclicence=1: in the Test Centre (?tcmap) every car wears L plates, front and rear, at its real
  // nose and tail; the other cars there also carry the driving-school roof sign, yours does not
  // (render/lplates.ts wearsLPlates is the one rule, to change when the licence takes them off)
  tclicence: atLoad('tclicence'),
  // ?tcmissions=1 (with ?tcmap=1; step 9 of the Test Centre plan): the MISSION ENGINE and
  // missions 1 and 2
  // (missions/*: a mission is data; the stop box is painted on the road, the walkthrough cards
  // guide.ts RULES tc1 / tc2 teach it, the end sheet is the results screen's); reached from the
  // Test Centre's setup (TEST GROUNDS) by MISSIONS; off, nothing changes
  tcmissions: atLoad('tcmissions'),
  // ?markcull=1: the painted road marks that are wholly off the screen are not stroked: every
  // mark's box is worked out once per level and tested against the view each frame
  // (render/paintcull.ts); the pixels on screen are the same
  markcull: atLoad('markcull'),
  // ?estonia=1: the Estonia rally stage (Rally Estonia) in the menu: a fast gravel county road east
  // of Elva with big authored jumps, pine and birch forest and open fields, traced from the map
  // with its heights, half scale (world/levels/estonia.ts)
  estonia: atLoad('estonia'),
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
  // ?racegrip=1 (owner 12-14): a road version at its race levels gets its series' race tyre through
  // the tyre system (racegrip.ts: GT3 / BTCC slicks, gravel, RX tyres; Test mode fits it free, the
  // AI builds carry it) and its race row's downforce with its BODY level (rallyBuildSpec); the
  // AI plans its speed for the grip it has. Road cars at road levels and every car below its race
  // levels are unchanged
  racegrip: atLoad('racegrip'),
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
  // CAR BATCH 16, THE DRIFT CARS (newcars23.ts, roadrows16.ts, render/newcarlooks20.ts), each its
  // own switch; off, the car is as before (a new car is not in the roster)
  // ?s13road=1: a new road Nissun Sylvya S13 (SR20DET 2.0 T, 151 kW), the old drift car its
  // Drift Pro build (id drift-s13 kept), reached by levels
  s13road: atLoad('s13road'),
  // ?s15=1: the Nissun Sylvya S15 Spek-Arr joins the roster with its Drift Pro build
  s15: atLoad('s15'),
  // ?rx7=1: the Madza RX-Sevven joins the roster with its Drift Pro build
  rx7: atLoad('rx7'),
  // ?chaser=1: the Toyoter Chasah Tourer Vee joins the roster with its Drift Pro build
  chaser: atLoad('chaser'),
  // ?skyline=1: the Nissun Skylane 25GT-T joins the roster with its Drift Pro build
  skyline: atLoad('skyline'),
  // ?supradrift=1: the Drift Pro build of the roster's Toyoter Soopra
  supradrift: atLoad('supradrift'),
  // ?zdrift=1: the Drift Pro build of the roster's Nissun 350Zed
  zdrift: atLoad('zdrift'),
  // ?e46drift=1: the Drift Pro build of the roster's BMV Em3
  e46drift: atLoad('e46drift'),
  // ?driftspec=1: a drift build's spec carries its race row's steering lock, cornering stiffness
  // and no aids from its race SUSPENSION level and its yaw inertia from its race BODY level
  // (driftspec.ts, carlevels.ts rallyBuildSpec); off, a drift build is its road car's physics
  driftspec: atLoad('driftspec'),
  // CAR BATCH 17, THE THIN CLASSES (newcars24.ts, newcars25.ts, render/newcarlooks21.ts), each its
  // own switch; off, the car is as before (a new car is not in the roster)
  // ?twingo=1: the new road Renolt Twingo RS 133 joins the roster with its Twingo R2 build,
  // reached by levels (newcars25.ts)
  twingo: atLoad('twingo'),
  // ?fiestar4=1: the Rally4 build of the roster's Fjord Fiester, reached by levels
  // (newcars25.ts); its engine-swap path to the RX car is kept
  fiestar4: atLoad('fiestar4'),
  // ?porch962=1: the Porch 962C joins the roster (Group C; newcars24.ts)
  porch962: atLoad('porch962'),
  // ?madza787=1: the Madza 787B joins the roster (Group C; its rotary voice is ?rotary, else
  // the four-cylinder note)
  madza787: atLoad('madza787'),
  // ?ordir10=1: the Ordi R10 TDI joins the roster (LMP1)
  ordir10: atLoad('ordir10'),
  // ?tundratt=1: the Toyoter Tundrah Trophy Truck joins the roster
  tundratt: atLoad('tundratt'),
  // ?torolocko=1: El Torro Locko monster truck joins the roster
  torolocko: atLoad('torolocko'),
  // ?jondear=1: the Jon Dear 8R 410 tractor joins the roster
  jondear: atLoad('jondear'),
  // ?passattfr=1: the Folkrace build of the roster's Folksvagon Passatt Variant, reached by
  // levels (newcars25.ts)
  passattfr: atLoad('passattfr'),
  // ?idr=1: the Folksvagon I.D. Arr electric hill-climb car joins the roster (Hillclimb Unlimited)
  idr: atLoad('idr'),
  // ?s800=1: the Honder S800 roadster joins the roster (Sports up to 1.2 L)
  s800: atLoad('s800'),
  // ?startsound=1: an engine going from OFF to ON plays its start sound by its fuel (petrol: the
  // small petrol start, diesel: the diesel van's; electric none) where the car is, as a world
  // sound: a parked car woken (ai/standing.ts), a police car waking, the engine back after an
  // engine death (a reset); a reset of a running car plays none (game/startsounds.ts)
  startsound: atLoad('startsound'),
  // ?rotary=1: the rotary engines (the RX-Sevven, the 787B) get a rotary engine voice of their
  // own, the pulse rate following rotors x rpm / 60 (enginefamily.ts, tools/lib/rotarybake.mjs);
  // off, they use the four-cylinder voice
  rotary: atLoad('rotary'),
  // ?colours3=1 (owner 12-15: every car has 3 colours that each show; the Supra's second did
  // nothing): a car's second and third colour land on real parts of the real car, one car at a
  // time (the Toyoter Soopra first: roof and wing end plates; tools/colouraudit.mjs counts them)
  colours3: atLoad('colours3'),
  // ?upvariety=1 (owner 12-15: every car takes ALL 10 levels of every upgrade and improves at each,
  // within its OWN limit): upgradeprofiles.ts gives each car the total gain at level 10 (power,
  // weight shed, grip, gear change), shared over its levels from stock to 10 (upgradevariety.ts),
  // and a build enters a race series by its actual spec - power to weight and drive against the
  // series' own cars - not by level numbers (seriesspec.ts, carclass.ts buildClassAt)
  upvariety: atLoad('upvariety'),
};
