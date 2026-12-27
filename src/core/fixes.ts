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
// panzer, condor, whaanga, corsica, mexico, japan and croatia passed 12-14; colours3, aiwide,
// wrclabel and stones2 passed 12-15; projtime, driftevent, drift, tctraffic, tcmissions,
// conekerb, ghostdodge, tcminimap, tyrerange, hwtracks, crestsign and mugello passed 12-16; then
// tcfix, tclicence, lplates, lroof, parkedsys, markcull, nostubs, leakends, aihandbrake, upvariety,
// startsound, rotary, nowhoosh, hockenheim, estonia, dakar456, turinigrade, softedge, saltwear,
// fluidsoak, names, racenum and resultspen passed 12-16 (end of day); tcfault dropped 12-16;
// buildlist, racegrip, axlegrip, enginelevel and tyres2 passed 12-19; hudcolours, hwlorries
// (8 % of the vehicles you see), loosesurf, picload and loadall passed 12-20.)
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
 * A whole number read as the page loads (?name=5, or NAME=5 for the node tools), 0 when absent.
 * @param name the parameter
 * @returns the number, 0 or more
 */
function numberAtLoad(name: string): number {
  const where = (globalThis as { location?: { search?: string } }).location;
  const text = new URLSearchParams((where && where.search) || '').get(name)
    ?? envValue(name.toUpperCase());
  return Math.max(0, Math.floor(Number(text) || 0));
}

/**
 * A decimal read as the page loads (?name=0.3, or NAME=0.3 for the node tools).
 * @param name the parameter
 * @param fallback the value when it is absent or not a number
 * @returns the number
 */
function decimalAtLoad(name: string, fallback: number): number {
  const where = (globalThis as { location?: { search?: string } }).location;
  const text = new URLSearchParams((where && where.search) || '').get(name)
    ?? envValue(name.toUpperCase());
  const value = text === null || text === undefined || text === '' ? NaN : Number(text);
  return Number.isFinite(value) ? value : fallback;
}

/** The switches under test, all off on the plain link. */
export const FIX = {
  // ?moreclimbs=1 (owner 12-25, more road hill climbs): three more English hill climbs at full
  // size, traced from OpenStreetMap - GURSTON FROWN (Wiltshire, 968 m, starts downhill), HAIRWOOD
  // HILL (Yorkshire, 1,432 m) and LOTION PARK (Shropshire, 1,346 m) - and one long European climb
  // at half size, LES DANGLERS (Saint-Ursanne - Les Rangiers, Switzerland, 2.6 km of the real 5.2)
  // - listed under HILL CLIMBS (world/levels/gurston.ts, harewood.ts, loton.ts, rangiers.ts); off,
  // the three the game has
  moreclimbs: atLoad('moreclimbs'),
  // ?albertpark=1: Albert Spark, the Albert Park Grand Prix circuit (Melbourne, Australia) at 1/2
  // of real length - the street circuit round the lake (5.278 km): the pit straight on Aughtie
  // Drive, the lake's north hairpin, Lakeside Drive; listed with the F1 circuits
  // (world/levels/albertpark-venue.ts)
  albertpark: atLoad('albertpark'),
  // ?interlagos=1: Interlagoon, the Interlagos Grand Prix circuit (Sao Paulo, Brazil) at 1/2 of
  // real length (4.309 km): the pit straight down to the Senna S, the Reta Oposta, the Descida do
  // Lago, the Ferradura and the Juncao up to the line, hilly; listed with the F1 circuits
  // (world/levels/interlagos-venue.ts)
  interlagos: atLoad('interlagos'),
  // ?imola=1: Imolasses, the Imola Grand Prix circuit (Italy) at 1/2 of real length (4.909 km): the
  // pit straight, the Tamburello and Villeneuve chicanes, the Tosa hairpin, the climb to Piratella,
  // the Acque Minerali, the Variante Alta and the drop through Rivazza, hilly, the river Santerno
  // and the park beside it; listed with the F1 circuits (world/levels/imola-venue.ts)
  imola: atLoad('imola'),
  // ?zandvoort=1: Zandvroom, the Circuit Zandvoort Grand Prix circuit (the Netherlands) at 1/2 of
  // real length (4.259 km): Tarzanbocht at the end of the start straight, the banked
  // Hugenholtzbocht and Arie Luyendykbocht, in the dunes; listed with the F1 circuits
  // (world/levels/zandvoort-venue.ts)
  zandvoort: atLoad('zandvoort'),
  // ?montreal=1: Notre-Dam, the Circuit Gilles Villeneuve Grand Prix circuit (Ile Notre-Dame,
  // Montreal) at 1/2 of real length (4.361 km): the Senna S, the L'Epingle hairpin, the long back
  // straight beside the rowing basin and the final chicane with the Wall of Champions; listed with
  // the F1 circuits (world/levels/montreal-venue.ts)
  montreal: atLoad('montreal'),
  // ?hwcards=1 (owner 12-20): the endless-road cards no longer paint a road in code first; every
  // card is its hand-made picture (art/hw-<scenery>-<road>.png), read at load, over a plain card
  // in the menu's colour that stays if the picture is missing (menu/roadpick.ts); off, as before
  hwcards: atLoad('hwcards'),
  // ?pitsall=1 (owner 12-21, EVERY CAR PITS): a car the pit box cannot hold whole (a bus longer
  // than it, a monster truck wider) opens the PIT STOP menu at 30 % of what the box can hold
  // (game/pitstop.ts inYourBox, as the AI's near-enough stop); a car longer than its box (a bus,
  // a rig with its trailer) is given a box only where the boxes it lies across are free, and none
  // of them goes to another car (world/pitpick.ts boxSpan); the PIT STOP menu fits a portrait
  // phone (menu/pitmenu.ts); off, as before
  pitsall: atLoad('pitsall'),
  // ?wideline=1 (owner 12-19, WIDE LINES): each corner of the AI racing line is solved again on
  // the speed plan's own time inside the road's limits, to a 1.2 m edge margin (ai/wideLine.ts,
  // ai/wideSolve.ts; was 1.6 m); the plan brakes by the ground's own braking grip (surface longK)
  // and a skilled driver plans up to 0.08 more of it (ai/line.ts, ai/traits.ts); off, as before
  wideline: atLoad('wideline'),
  // ?linevary=1 (owner 12-17 / 12-19): the laid tracks of the cars already through a stage (with
  // ?tracks) are laid by each driver's own live numbers - its skill's band line, its share of the
  // line's width, its corner habit (ai/laidline.ts) - with the incidents a live run has (an off, a
  // wide moment; smooth out and back); live driving is not changed; off, the old per-car wander
  linevary: atLoad('linevary'),
  // ?tracks=1 (owner 12-16, TYRE TRACKS AS ONE GLOBAL SYSTEM): every car's tyre tracks are kept
  // as lines in one store (world/trackline.ts) - the cars already through a stage are laid at load
  // with their real pass times, the cars on track write theirs live; a tile of the marks layer
  // coming into view is drawn from the store (marktrack.ts), each mark fading by its own pass
  // time, oldest first; the wear map replays a stored pass lazily when you come within 300 m
  // (world/trackwear.ts) so ruts, swept gravel and salt turned to mud act as for a car driving
  // it; off, everything as before
  tracks: atLoad('tracks'),
  // ?driftrec=1 (with ?report=1; owner 12-15, drift round 6 step 1; a DEV TOOL, not part of the
  // game, owner 12-16): your qualifying runs are recorded (game/driftrec.ts) and each posted ONCE
  // at its end as a "trace" post (ui/report.ts), for tools/drifttrace.mjs and the AI that learns
  // from you; off, nothing is sampled or posted
  driftrec: atLoad('driftrec'),
  // ?soundtest=1: the listening page over the menu and the demo renderer of tools/soundemo.mjs
  // (audiosoundtest.ts); not part of the game
  soundtest: atLoad('soundtest'),
  // ?tcmissions2=1 (with ?tcmap=1; owner 12-16: "the missions get progressively harder", "the
  // 5th, the full test"): the Test Centre's missions in a new order - 1 pull away and stop, 2 the
  // lap, 3 the CONE SLALOM (cones only, no painted route line, weave through then stop in a box),
  // 4 PARKING, 5 THE TEST (the examiner's route: pull away, the zebra, roundabouts, a hill start,
  // a parallel park, back to the office; majors fail at once, five minors fail) (missions/
  // testcentre.ts); off, the four missions as they were
  tcmissions2: atLoad('tcmissions2'),
  // ?tcexaminer=1 (with ?tcmissions2=1; owner 12-16 night: "imagine
  // it's from the examiner"): mission 5 has an EXAMINER who speaks through the walkthrough box a
  // few
  // seconds before each junction ("AT THE ROUNDABOUT, TAKE THE SECOND EXIT") and clears it when
  // the junction is done, instead of the blue boards (gone); the Test Centre gets UK paint (lane
  // arrows on side-road approaches, give-way triangles, ghost islands with keep-left bollards at
  // the roundabout entries); and KEEPING LEFT is tested in the test (over the centre line for
  // over 1 s is a minor, the wrong side for 3 s or the wrong way round a roundabout a fail)
  // (missions/examiner.ts, missions/keepleft.ts); off, everything as before
  tcexaminer: atLoad('tcexaminer'),
  // ?tclayout4=1 (with ?tcmap=1; owner 12-20, Test Centre round 4): the ring meets its four
  // roundabouts head-on (no weaving round them), the west mini roundabout is a plain give-way
  // crossroads, the turning heads in open tarmac are gone and the stub, the west road end and Oak
  // Close's cul-de-sac are hammerheads, and every marking follows the UK's diagrams (no split
  // arrows, no stray blocks; STOP line and word only with a STOP sign) (world/levels/tcroads.ts,
  // tcmarks.ts); off, the level as it was
  tclayout4: atLoad('tclayout4'),
  // ?story=1 (Story stage 1; docs/specs/story-stage1.md): STORY opens in the main menu with its own
  // save (apart from Test mode), the start (difficulty picked once, then name and race number),
  // the save code, RESTART STORY, and TEST MODE gated (greyed until the driving test is tried or
  // Story backed out of; then the Test Centre only until the licence) (story/save.ts,
  // menu/story.ts); off, the menu as it was
  story: atLoad('story'),
  // ?storyhub=1 (needs ?story=1; docs/specs/story-hub.md): STORY opens on YOUR HOME, a real little
  // level drawn by the game from above (a holiday park, your caravan and pitch), with the MONEY /
  // REP / LOAN strip and the hub menu (EVENTS, GARAGE, BUY & SELL, BANK, MORE) over it
  // (story/hubscene.ts, menu/storyhub.ts); off, the placeholder as it was
  storyhub: atLoad('storyhub') && atLoad('story'),
  // ?flylive=1 (needs ?storyhub=1): the Story fly over the LIVE game the whole way: the camera
  // lifts off the live menu race and lands live on your home (built at start-up, so it changes in
  // an instant); where the level changes, the real last frame glides on over it and fades into the
  // new level (game/handover.ts, hubscene.ts); the trip back goes to the menu track you left (still
  // built); off, the fly as it was
  flylive: atLoad('flylive') && atLoad('storyhub') && atLoad('story'),
  // ?flyfields=1 (owner 12-25; needs ?flylive=1; docs/specs/story-fly.md): the Story fly crosses
  // fields that never end: both levels lie on one land (world/countryside.ts frames), and pictures
  // of that land, painted by the game itself, travel over the screen on the compositor while the
  // level changes under them (game/flyfields.ts); off, the live fly as it was
  flyfields: atLoad('flyfields') && atLoad('flylive') && atLoad('storyhub') && atLoad('story'),
  // ?flysharp=1 (needs ?flyfields=1): the fly's ground is as fine as the live tiles just before
  // they take over (a denser sheet round the climb and landing, game/flydense.ts), and the trip's
  // clock follows true time: a slow frame moves the camera as far as it took, never slow motion
  flysharp: atLoad('flysharp') && atLoad('flyfields') && atLoad('flylive') && atLoad('storyhub')
    && atLoad('story'),
  // ?stickers=1 (owner 12-22): the STICKER EDITOR - a STICKERS button beside RIMS in the paint
  // menu of both garages; any approved sponsor or maker sticker on a car's bonnet, roof, boot or
  // wing, windscreen strip and doors in the TEST garage (kept per car in the profile, worn in races
  // and on the lift), only those from sponsor deals in Story (none yet); off, nothing shows
  stickers: atLoad('stickers'),
  // ?customlock=1 (owner 12-24): PAINT needs BODY 4 (QUALITY 5 as before), STICKERS sit behind
  // the same lock as PAINT, and Flogger's worn cars come with worn BODY as well as QUALITY, so a
  // car's looks are something you upgrade to. Off, nothing changes
  customlock: atLoad('customlock'),
  // ?sponsorboards=1 (owner 12-21, batches 1-2 approved): the trackside and roadside adverts - the
  // boards named for a tyre brand, a sponsor or a fuel station - show an approved sponsor's board
  // picture (sponsors.ts approved, sponsorboards.ts picks it from the level and the board's
  // place); a board naming a sponsor with approved art keeps it; exit signs, FINISH, STOP and the
  // like keep their labels (render/props/scenery.ts); off, the boards as they were
  sponsorboards: atLoad('sponsorboards'),
  // ?stagesigns=1 (owner 12-22: stage signs upside down, in odd places, in an old style): every
  // sign board reads the right way up (turned half a circle when the road runs west, as a
  // footbridge's label), and every old-style dark label board (SPECTATORS, a place name, FINISH,
  // STOP, JUMP, RAC3R; sponsorboards.ts isOldBanner) is not drawn, lit or solid on any level - the
  // yellow crest and dip signs (world/crestsigns.ts) warn of jumps; a sponsor picture, a small
  // sign, an exit panel and a test level's kept sign stay; off, the boards as they were
  stagesigns: atLoad('stagesigns'),
  // ?trackdressing=1 (owner 12-22: sponsor dressing like a real track has): approved sponsor
  // boards on the barrier lines of circuits and rallycross tracks, a sponsor banner on every
  // start and finish gantry, banners at a stage's hairpins and crowd spots, boards on a joker
  // lane (world/trackdressing.ts); a board lying on the road is moved off it; with ?stagesigns a
  // sponsor board stands where an old label board marked a spectator area, a start or finish, a
  // corner; never on a road, never on a built jump; off, the tracks as they were
  trackdressing: atLoad('trackdressing'),
  // ?dakarvoice=1 (owner 12-21: a Dakar co-driver of general phrases, not pace notes): on a Dakar
  // stage the co-driver voice says a few phrases - gate ahead, off course (bear left / right),
  // dunes or rocks ahead, a missed gate, a big hit, the last gate, the finish - from clips in
  // assets/codriver/dakar-voice/ (game/dakarvoice.ts); the CO-DRIVER mute and timing apply and
  // nothing is drawn; off, a Dakar stage is silent as it was
  dakarvoice: atLoad('dakarvoice'),
  // ?codriverreact=1 (owner 12-22: the co-drivers react to a crash and now and then complain):
  // on a rally stage with pace notes and, with ?dakarvoice=1, on a Dakar stage the co-driver
  // says a reaction as the car starts to tip, rolls over, takes a big hit or is wrecked, and a
  // short complaint now and then (sand in his eyes; mud on the windscreen); clips in
  // assets/codriver/reactions/ (game/codriverreact.ts); a reaction cuts a routine call off; the
  // CO-DRIVER mute applies and nothing is drawn; the CO-DRIVER screen gets a VOLUME slider
  // (every co-driver clip, default 75 %); the Dakar "taking damage" phrase stays for light
  // damage only (a big hit or a roll is the crash reaction's: one voice a hit); off, the
  // co-drivers as they were
  codriverreact: atLoad('codriverreact'),
  // ?codriverfirst=1 (needs ?codriverreact=1; owner 12-23: directions come first): a routine call
  // (or a Dakar phrase) is never cut by a crash reaction, the reaction waits for it (and is
  // dropped if it would be late); a due call goes before a waiting reaction; after the player's
  // RESET the calls for what is still ahead are said again and a short line is said first
  // ("like magic", "good as new"), from assets/codriver/reactions/ (game/codriverreact.ts); off,
  // the co-drivers as they were
  codriverfirst: atLoad('codriverfirst') && atLoad('codriverreact'),
  // ?storybank=1 (needs ?storyhub=1; docs/specs/story-requirements.md section 5): the home's BANK
  // opens BARCLUNKS, a parody bank in blues and greys: your payments, the loan you hold (PAY OFF
  // EARLY) and LOANS (the limit set by rep, three terms stated up front) (story/bank.ts,
  // menu/storybank.ts); the strip's LOAN figure shows what is owed; off, the "comes next" screen
  storybank: atLoad('storybank') && atLoad('storyhub') && atLoad('story'),
  // ?storyevents=1 (needs ?story=1; owner 12-24; docs/specs/story-events-next.md item 11): the
  // Story highway runs and street races draw their road and scenery from the rep ladder
  // (story/highwayrun.ts ROAD_REP, SCENERY_LADDER): countryside motorways first, the rest widen
  // with rep, no banner; off, every road evenly and the sceneries of SCENERY_REP. The same switch
  // also puts the fixed events in EVENTS (story/events.ts, menu/storyevents.ts; docs/specs/
  // story-events-table.md) and holds a street race to the car classes your rep has opened
  // (story/eventladder.ts); those parts need ?storymoney=1 and ?storycosts=1
  storyevents: atLoad('storyevents') && atLoad('story'),
  // ?storymoney=1 (needs ?storybank=1; owner 12-22; docs/specs/upgrades.md "Prices"): in
  // Story the garage BUYS: a part costs the agreed upgrade price from your money (greyed with its
  // price when you cannot pay), is kept on the owned car and is a BARCLUNKS line; taking a part
  // off sells it back for half its price (story/upgradebuy.ts, menu/upgrades.ts); the tyre shop
  // BUYS too (no TRY): a set costs its price, the set it replaces goes on ONE rack all your cars
  // share (its size is the home's), a rack set fits free or sells, a full rack sells its oldest
  // (story/tyrebuy.ts, menu/tyrerack.ts); the rack STANDS AT HOME: one stack of 4 tyres outside
  // your home for every set on it, following the rack as it changes (game/hubrack.ts); the Test
  // garage stays free to try; the EVENTS card HIGHWAY RUN offers today's version
  // (story/highwayrun.ts, menu/storyhwrun.ts) and runs it in the owned car, its tyre wear carried
  // back onto it (story/storyrun.ts), paid on the finish; off, the Story garage tries parts and
  // tyres for free as it was and EVENTS shows the locked row
  storymoney: atLoad('storymoney') && atLoad('storybank') && atLoad('storyhub')
    && atLoad('story'),
  // ?storypaint=1 (needs ?storyhub=1; owner 12-24): each Story car keeps its OWN paint, trim,
  // third colour, rims and spokes on the OwnedCar (story/save.ts), apart from Test mode's
  // profile.livery, which it never reads or writes: a bought car starts in its own colours, a save
  // from before takes the shared paint once; the race number and the stickers stay as they were
  // (menu/storycars.ts storyDress, the garage's paint shop, the hub and the runs); off, Story
  // shares Test mode's paint
  storypaint: atLoad('storypaint') && atLoad('storyhub') && atLoad('story'),
  // ?storycosts=1 (owner 12-22; with ?storymoney the Story highway run's results settle on
  // ACCEPT: PAID in, REPAIRS and FINES out as BANK lines, the car whole; RETRY = the attempt never
  // happened; a car you cannot pay for keeps its owed repairs and is locked until repaired in the
  // garage; fines show in pounds; story/runcosts.ts, story/repairbill.ts). BUSTED ends the run
  // unpaid with no restart, Story and Test alike. Off: pay at the finish, fines in dollars,
  // a bust resets the car and the run goes on
  storycosts: atLoad('storycosts'),
  // ?streetraces=1 (needs ?storymoney=1 and ?storycosts=1; owner 12-23; docs/specs/
  // story-street-races.md): EVENTS gets STREET RACES, up to three offers against 3-20 rivals with
  // a once-paid entry fee, prizes by place down to a declared last paid place, rep by place; the
  // results settle through the ?storycosts screen (story/streetrace.ts, menu/storystreet.ts); the
  // AI racers also get everyday made-up names (drivernames.ts). Off, nothing changes
  streetraces: atLoad('streetraces') && atLoad('storymoney') && atLoad('storycosts'),
  // ?elusive=1 (needs ?streetraces; owner 12-25): MIDNIGHT MEETUP is on every game night from
  // 23:45 to 00:15 and always has a place in the list; higher pay, tougher rivals; races with
  // hours of their own pay more the shorter those are (story/elusive.ts); off, it is dealt like
  // any other race, inside its hours
  elusive: atLoad('elusive'),
  // ?worldweather=1 (needs ?story=1; owner 12-24, "one consistent time / weather that changes and
  // progresses"): the UK weather is one function of the game clock (world/worldweather.ts: spells
  // of six game hours dealt from the season's odds, easing in); a Story event at home starts in it
  // and follows it as the clock runs. Abroad venues and Test mode keep their own; off, nothing
  // changes
  worldweather: atLoad('worldweather') && atLoad('story'),
  // ?finerweather=1 (needs ?worldweather=1): the world's weather moves every game hour on a
  // ladder (superhot, hot, dry, drizzle, rain, heavy; winter's snow: dry, flurry, snow) a step at
  // a time, always through a light rain or snow on the way to wet, with the seasons' shares
  // unchanged (world/finerweather.ts); off, the spells of six game hours as before
  finerweather: atLoad('finerweather') && atLoad('worldweather') && atLoad('story'),
  // ?eventforecast=1 (needs ?worldweather=1 and ?storyevents=1): each round of an event card and
  // the between-rounds card says the chance of rain or snow (and how heavy) when it would start,
  // and one line says what the rounds ahead look like; honest (story/forecast.ts: a signal that
  // tells the truth with a share that falls the further ahead it looks); off, nothing changes
  eventforecast: atLoad('eventforecast') && atLoad('worldweather') && atLoad('storyevents')
    && atLoad('story'),
  // ?careerramp=1 (owner 12-23 career difficulty ramp): a road driver whose pace is under its
  // difficulty's (traits.paceCeil, set by the ramp only) has its speed plan held to a share of
  // what a car reaches on the open road (ai/driverPedals.ts roadPaceCap), so a beginner field is
  // visibly slower. With it the Story street races also get the CAREER RAMP (story/careerramp.ts:
  // rivals from a beginner floor to the chosen difficulty by rep/1000, the field's words on the
  // offer card) and the shared PAYOUT rule (story/payout.ts). Off, or without paceCeil, nothing
  // changes
  careerramp: atLoad('careerramp'),
  // ?eventmix=1 (needs ?careerramp; owner 12-24, driver behaviour set per event): each driver of a
  // Story event's field gets a KIND from the event's mix (AMATEURS, LOCALS, AGGRESSIVE, DIRTY, ...:
  // small offsets on the ramp's dials, story/eventmix.ts), drawn from the event, season and round;
  // off, the mix is only the words on the card
  eventmix: atLoad('eventmix') && atLoad('careerramp'),
  // ?frontrunners=1 (needs ?careerramp; Story EVENTS only; owner 12-26 "the start of the story you
  // should struggle to win"): about 1 in 5 of an event's field are FRONT RUNNERS from rep 0 - the
  // quicker models of the pool at the event's ENGINE and BODY limit, driven at the chosen
  // difficulty at full strength (story/frontrunners.ts); the rest ride a quicker ramp (half way to
  // the difficulty at rep 100); off, nothing changes
  frontrunners: atLoad('frontrunners') && atLoad('careerramp'),
  // ?rivalmix2=1 (needs ?careerramp and ?frontrunners; Story EVENTS only; owner 12-26): each
  // event's field is a mix of rookies, amateurs and pros by rep (mostly rookies early, mostly pros
  // late), their aggression and defence rise with rep by event type (most for circuits and
  // rallycross, F1 neat), front runners also in folk races and one more upgrade lever
  // (story/rivalmix2.ts); off, nothing changes
  rivalmix2: atLoad('rivalmix2') && atLoad('careerramp') && atLoad('frontrunners'),
  // ?fieldblend=1 (needs ?rivalmix2 and what it needs; Story EVENTS only; owner 12-26 "balance the
  // fields, so there's people to race all the way through"): every field runs from rookies through
  // amateurs, locals and veterans to its front runners, each driver's pace, skill, mistakes and car
  // at its own point of the climb, in place of one level for all behind the front runners; rep and
  // the event move the shares; the card's FIELD row counts the real drivers (story/fieldblend.ts);
  // off, nothing changes
  fieldblend: atLoad('fieldblend') && atLoad('rivalmix2') && atLoad('careerramp')
    && atLoad('frontrunners'),
  // ?evenfront=1 (needs ?fieldblend; 12-26): the front runners' cars are built to one power to
  // weight, the middle of what theirs reach at the event's limit, in place of the limit itself, so
  // no one model runs away from the rest (story/fieldblend.ts withBlendCars); off, they stay at the
  // limit
  evenfront: atLoad('evenfront') && atLoad('fieldblend') && atLoad('rivalmix2')
    && atLoad('careerramp') && atLoad('frontrunners'),
  // ?rivallooks=1 (needs ?stickers; looks only): each rival's paint, pattern, rims and sponsor
  // stickers come from its driver's name, how good it is and the event - rookies plain and faded,
  // amateurs two colours and local sponsors, pros a full race design and big sponsors; no sponsors
  // on the road (rivallooks.ts, game/grid.ts dressRival); off, the grid's liveries as they were
  rivallooks: atLoad('rivallooks') && atLoad('stickers'),
  // ?eventramp=0.3 (needs ?careerramp; Story EVENTS only, not street races): how far from the
  // beginner floor to the chosen difficulty an event's field is at rep 100, 0.1 to 1 (default 0.1,
  // today's: rep / 1000); it then climbs in a straight line to the difficulty at rep 1000
  eventramp: Math.max(0.1, Math.min(1, decimalAtLoad('eventramp', 0.1))),
  // ?hwtraffic=1 (owner 12-22 "highway versions shape the traffic"): the TEST highway setup gets
  // TRAFFIC MIX and TRAFFIC DRIVING pickers - who is on the road and how they drive, the same
  // choices the Story highway versions use (menu/trafficrow.ts, ai/trafficStyle.ts); off, as it was
  hwtraffic: atLoad('hwtraffic'),
  // ?stylemix=1 (owner 12-24 "a lot of buses should be a lot of buses"): a traffic style that says
  // LOTS OF / MORE of a class (vans, lorries, buses, quick cars) deals that class a target share of
  // the new vehicles (ai/trafficStyle.ts STYLE_SHARE) instead of a blind weight multiplier; off,
  // the multipliers as they were
  stylemix: atLoad('stylemix'),
  // ?trafficlife=1 (owner 12-22 "traffic mods"): the highway traffic shifts a little with the game
  // clock's hour and the season - drifting and hesitant drivers late at night and in the early
  // hours, more lorries by day, more vans on the commute (ai/trafficLife.ts); off, the traffic is
  // as it was
  trafficlife: atLoad('trafficlife'),
  // ?bothways=1: the other way's traffic drives as ours does - past a central reservation it
  // changes lane and overtakes, with every kind of driver (speeders with no racing driver); with
  // none it keeps its lane: hesitant, quick and drunk drivers, none asleep (ai/trafficKinds.ts)
  bothways: atLoad('bothways'),
  // ?flogger=1 (needs ?storyhub=1; docs/specs/story-requirements.md section 4): the home's BUY &
  // SELL opens FLOGGER, a parody used-car site: a swiped stack of adverts (a random car, condition,
  // spec and price, each with a shelf life: it ends and a new one replaces it), a SAVED list, and a
  // BUY page that takes the money, puts the car on your pitch and writes the BARCLUNKS line
  // (story/market.ts, menu/storyflogger.ts); off, the "comes next" screen
  flogger: atLoad('flogger') && atLoad('storyhub') && atLoad('story'),
  // ?buycars=1 (needs ?flogger=1; owner 12-26): the home's BUY & SELL becomes BUY CARS and opens a
  // list of PLACES to buy: FLOGGER, three cheap dealers (some fib about the condition), four main
  // dealers (their own make, brand new, only cars still made), four big dealers (better used,
  // honest, dearer) and PISSTONHEADS (race cars, tuned cars, dear classics); every advert has
  // TEST DRIVE and says which open event it suits (story/sitedata.ts, story/market.ts,
  // menu/storyplaces.ts); off, FLOGGER alone as before
  buycars: atLoad('buycars') && atLoad('flogger') && atLoad('storyhub') && atLoad('story'),
  // ?licacc=1 (needs ?story=1; owner 12-13 / 12-21): the driving licence is kept in ACCOLADES as a
  // pixel-art photocard with the Story name, a number from the race number and the game day it
  // was earned, and a helmet the player colours (picked when the licence is handed over after the
  // driving test, changed later in ACCOLADES) (menu/licencecard.ts, story/save.ts card); off, as
  // it was
  licacc: atLoad('licacc') && atLoad('story'),
  // ?indcancel=1 (owner 12-21: "it comes off mid-roundabout"): the indicator cancels like a real
  // stalk: only when the wheel UNWINDS after a real turn (about 30 degrees) the signalled way,
  // never while still turning that way (game/indicator.ts); off, as it was
  indcancel: atLoad('indcancel'),
  // ?compassfinish=1 (owner 12-21): on a Dakar stage, once every gate is passed the compass points
  // to the finish line, as if it were the last gate (game/gates.ts nextGateHeading)
  compassfinish: atLoad('compassfinish'),
  // ?hwnonum=1 (owner 12-21): the AI wear no race number off an organised event (the highway), as
  // the player already does (game/racenumber.ts wornNumber); off, they keep theirs
  hwnonum: atLoad('hwnonum'),
  // ?buyparty=1 (owner 12-21): buying a car on FLOGGER plays the purchase moment (menu/
  // buycelebration.ts: the car lifts, confetti, the money rolls, it parks on your pitch); off, the
  // purchase goes straight home. Held back until it is polished.
  buyparty: atLoad('buyparty'),
  // ?testgrounds2=1 (owner 12-21): the two test grounds grow. THE SURFACE BOWLING ALLEY gets a lane
  // for EVERY surface and every object, prop and barrier kind a car can hit, each labelled; THE
  // ROUGH PATCH is over twice the area with steeper hills, deep hollows and a pit, crests to jump,
  // washboards, side slopes, every grass, mud, sand, gravel, dirt, salt and snow, and a sign at
  // each hill and dip with its height read from the ground (world/levels/testgrounds*.ts); off,
  // both levels as they were
  testgrounds2: atLoad('testgrounds2'),
  // ?fluidcool=1 (owner 12-22: "oil, fuel and milk should all cool tyres like water does at their
  // own rate"): a tyre on a liquid cools toward the air - milk 0.17, fuel 0.10, oil 0.08 1/s, as
  // wet ground's 0.18 (world/wet.ts liquidSurface); off, liquids only cost grip, as before
  fluidcool: atLoad('fluidcool'),
  // ?oneliquid=1 (owner 12-22: "water, milk, fuel and oil: one system, always the same"): the four
  // liquids share one wipe rule (a chance a pass clears the cell, each liquid's own: water ~2.6
  // passes, the others ~16), one drying rule (fuel quickest, oil barely), rain thinning the spilled
  // ones slowly, spray and tyre marks for all, one look in the field's shader (world/liquids.ts)
  oneliquid: atLoad('oneliquid'),
  // ?saltsplit=1 (owner 12-22: "only ever different surfaces if they look and behave different"):
  // SALT CRUST whiter and saltier, a pass harder to break, mostly to dirt; SALT LAKE the cracked
  // playa look, a touch less grip, mostly to mud (sometimes dirt or gravel) - the alley's lane and
  // Dakar's dried salt flats are salt lake, and the small salt pans on every Dakar stage salt crust
  // (dakarfield.ts; owner 12-22) (world/surfaces.ts, wear.ts, dig.ts, dakarplaya.ts,
  // render/ground/art.ts); off, both as the salt crust was
  saltsplit: atLoad('saltsplit'),
  // ?fieldbase=1 (owner 12-22: the salt crust "drawn the same way all the other surfaces are
  // drawn"): a ground field's SALT (Dakar's salt pans) is painted as every zone is - its own base
  // colour, then its texture marks (render/ground/fieldpaint.ts); sand, gravel, dirt and mud keep
  // their look (owner); off, only the marks, over the level's base ground
  fieldbase: atLoad('fieldbase'),
  // ?bushlane=1 (owner 12-23: the alley's bush lane "basic bush issue"): a ZONE of the bush surface
  // (the Surface Bowling Alley's bush lane) has its leaves over the car as a level's bushes do -
  // a car in it is covered (render/bushtufts.ts); off, only the bushes the level plans have them
  bushlane: atLoad('bushlane'),
  // ?moredrift=1 (owner 12-25: "we needed more drift tracks"): two more drift tracks beside
  // Ebisoo Minimart, in the DRIFT category: MAYHEM SPORTSLAND, a short Japanese drift course laid
  // by hand (world/levels/meihan-drift.ts), and SLIDDEN HILL DRIFT, the tarmac of Slidden Hill
  // with scoring zones (world/levels/slidden-drift.ts); off, the track list is as it was
  moredrift: atLoad('moredrift'),
  // ?hilldrift=1 (owner 12-25: "yes to Knobhill The Hill"): KNOBHILL THE HILL, a drift track on
  // Knobhill Circuit's own road and ground, its judged section Duffus Dip, Leslie's and Scotsman
  // (world/levels/knobhill-drift.ts), in the DRIFT category; off, the track list is as it was
  hilldrift: atLoad('hilldrift'),
  // ?fudjidrift=1 (owner 12-25: "yes to the part-reversed Fuji"): FUDJI DRIFT REVERSE, a new venue,
  // a parody of Fuji Speedway's Grand Prix circuit part-reversed as the drift course, from the 300R
  // through the Hairpin and the 100R to past the Coca-Cola corner (world/levels/fudji-drift.ts), in
  // the DRIFT category; off, the track list is as it was
  fudjidrift: atLoad('fudjidrift'),
  // ?lagunaseca=1 (the must-have list: "Laguna Seca, the Corkscrew"): LAGUNA SEKA, the Laguna Seca
  // circuit (California) at 1/2 of real length (3.602 km): the real anticlockwise lap, the
  // Corkscrew
  // from NED heights, the Rainey Curve's fall (world/levels/lagunaseca-venue.ts); listed with the
  // world circuits; off, the track list is as it was
  lagunaseca: atLoad('lagunaseca'),
  // ?harunapass=1 (the must-have list: "a Japanese mountain pass"): HAIRUNA PASS, 1,600 m of Mount
  // Haruna's road (Gunma, prefectural roads 33 / 15) DOWNHILL at full size with its linked
  // hairpins,
  // timed as the hill climbs are (world/levels/haruna.ts); listed under HILL CLIMBS; off, the
  // track list is as it was
  harunapass: atLoad('harunapass'),
  // ?redbullring=1: Red Bullock Ring, the Red Bull Ring Grand Prix circuit (Spielberg, Austria) at
  // 1/2 of real length (4.318 km): the climb to Remus, the Schonberg straight, the downhill
  // Rauch and Wurth; listed with the F1 circuits (world/levels/redbullring-venue.ts)
  redbullring: atLoad('redbullring'),
  // ?raceownstats=1 (owner 12-22): a race version's stats come from its OWN race levels and
  // figures, not anchored to its road car's stock (the MacLaren 720S GT3 at ENGINE 8 is 410 kW,
  // not the road car's 517); a rally version is sold built to its class's spec, and with parts
  // taken off (ENGINE or BODY under its race level) counts in the class below until upgraded back
  // (carclass.ts buildAt); off, as it was
  raceownstats: atLoad('raceownstats'),
  // ?tyrebrand=1 (owner 12-22: "tyres should carry subtle branding"; SAMPLES ONLY, not for races
  // yet): a tyre lying on its side shows its brand's colour as a sidewall arc: a tyre stack, a
  // loose tyre, a thrown wheel lying flat (render/tyrebrand.ts); mounted wheels stay plain; off,
  // as it was
  tyrebrand: atLoad('tyrebrand'),
  // ?realtyres=1 (owner 12-23: a wheel that comes off looks small beside the track's tyres): every
  // tyre lying on its side - wall, stack, loose tyre - is a real 0.70 m across and its contact
  // radius is its drawn one (core/tyresize.ts); walls keep their places; a
  // thrown wheel keeps exactly its size on the car, drawn by the same painter with its rim, its
  // spokes, its tread and its fitted tyre's brand strip, and the RIMS screen shows that wheel;
  // each tyre kind has its own tread, on mounted wheels and lying tyres (render/treadlook.ts); off,
  // as it was
  realtyres: atLoad('realtyres'),
  // ?tyresym=1 (owner 12-24: the tyres showed on one side of the car only): the garage lift
  // draws its wheels as mirror images about the body's middle (render/wheelrows.ts), not each
  // centre rounded on its own half pixel (the bottom tyres stuck out a pixel more, every car);
  // off, as it was
  tyresym: atLoad('tyresym'),
  // ?aityres=1 (owner 12-22: the AI should fit tyres for the conditions): each AI driver fits the
  // tyre it judges best for the road's surfaces now (snow, ice, mud, damp, tarmac, gravel) and the
  // track temperature, from the player's own tyre list and fit rules, within a budget and with an
  // error that follow its skill (ai/tyrechoice.ts); the speed plan of every road reads the fitted
  // tyre per surface (ai/line.ts profileOf), stages as circuits do with ?wideline; off, as before
  aityres: atLoad('aityres'),
  // ?stagetiming=1 (owner 12-23, option B): a stage car home before your green gets its time from
  // the driven / plan ratio MEASURED for the stage's conditions (dry, wet, mud, snow, ice:
  // ai/stagetiming.ts), not plan x 1.05; the same ratio starts the field's own (raceflow.ts
  // fieldRatio) and gives way to it as driven cars finish; off, as before
  stagetiming: atLoad('stagetiming'),
  // ?ailongcall=1 (owner 12-23): a chained pace-note call whose later parts are more than 8 s
  // ahead at your speed (a slow car on ice) is read as its near parts now, each from its own clip
  // (notes.json `parts`), and the far parts as calls of their own when due
  // (game/codriver.ts queueCall); off, a call is read whole as before
  ailongcall: atLoad('ailongcall'),
  // ?soundvariants=1 (owner 12-22): sounds vary - every material's hit has 2 or more recordings
  // picked at random (crashmaterials.ts VARIANT_LAYER_KEYS), the car's light / medium / heavy crash
  // and the tyre thud 3 / 3 / 3 / 3, the ice's two speed bands a second recording each, an animal's
  // call is random per hit; materials that had no sound get one (concrete, plastic, paper, cloth,
  // metal) and the kinds with none are given a material; a rail's scrape sound plays only for a
  // glancing hit on a barrier, a straight hit plays the car's crash alone (crashtable.ts
  // CRASH_GLANCE); off, as it was
  soundvariants: atLoad('soundvariants'),
  // ?openedge=1 (owner 12-22): every level's edge is open - no edge kerb, gravel run-off or fence
  // (drawn or solid); the ground runs on into the generated countryside (world/countryside.ts),
  // which is real ground (fields drive as their surface, lanes as tarmac, hedges are bushes, trees
  // are solid trunks); 250 m past the floor edge the normal reset puts the car back (loose objects
  // stop there); the marks go in tiles. The tracks' own Armco, walls and traps stay. Off, the box
  // as it was (world/openedge.ts)
  openedge: atLoad('openedge'),
  // ?resetrejoin=1 (owner 12-23): back on the road after a time off it (a shortcut, a long trip
  // across the country), the reset's record follows the car again after 25 m of road, so a reset
  // goes back to where you last were on the road, not to where you left it (game/drivenspot.ts);
  // off, the record is held until the car has driven round to it
  resetrejoin: atLoad('resetrejoin'),
  // ?towing=1 (NOTES "OWNER 12-22 TOWING"; physics only so far, no menu): any car can tow a body
  // on a ball (physics/towbodies.ts, physics/trailer.ts attachTowBody); off, no body can be hitched
  // and the artic's trailer is as it was
  towing: atLoad('towing'),
  // ?rigease=1 (owner 12-23: "the rear of the trailer seemed to wiggle / jump / glitch"): a highway
  // lorry's trailer keeps its angle when the rig leaves real physics and eases it to the cab's path
  // over about 1 s (not put straight at once), is carried with its own turn rate and the speed at
  // its pin matched to the cab's, and is drawn between its steps (ai/trafficRigEase.ts); off, it is
  // lined up straight behind the cab every carried step
  rigease: atLoad('rigease'),
  // ?towtraffic=1 (owner 12-23; needs ?towing): now and then a pickup, van or 4x4 of the highway
  // traffic tows one of the towed bodies at 88 km/h (ai/trafficTow.ts); off, no one tows and no
  // extra dice are rolled
  towtraffic: atLoad('towtraffic'),
  // ?hudrig=1 (owner 12-24: "HUD / controls covering the player's car / trailer; not centred
  // horizontally"): the camera keeps the car and its hitched body - the whole rig - inside the
  // HUD's free area (render/hudclear.ts freeArea: the screen less the panels and the touch
  // controls), fits a rig's zoom and look-ahead to that area, and on the highway centres it
  // horizontally in it; off, the push clears only the car's own box and a rig is held in the screen
  hudrig: atLoad('hudrig'),
  // ?steepsheen=1 (owner 12-23): the sheen lines of standing water (a level's water, a weather
  // puddle: art.ts addPuddleLook) lie at 45 degrees, not 14: a shallow line moved four pixels
  // along a lane for each pixel of the picture's resampling, so it seemed to slide as you zoom;
  // the band width, spacing and colours as they were; off, as it was
  steepsheen: atLoad('steepsheen'),
  // ?drunk2=1 (owner 12-24: "I don't see many lane weavers, but I did see people fully fall
  // asleep"): the drunk drivers' gradient rebalanced (ai/trafficQuirk.ts): a slight weave is wider
  // (0.8-1.1 m), a very drunk one wider again (1.5-2.0 m) and more common, falling asleep rarer
  // (5 % by day, 8-12 % at night); on a road with a hard shoulder a weave may also cross its line
  // by about a metre; off, as it was
  drunk2: atLoad('drunk2'),
  // ?homeclock=1 (owner 12-24, time should pass at home): the game clock runs on the Story home
  // screens too, at the same rate (1 game day = 1 real hour) and with the same saves; the main
  // menu, Test mode and the settings stay frozen (game/loop.ts); off, it runs only in an event
  homeclock: atLoad('homeclock'),
  // ?stationfix=1 (petrol stations and garages across the road on Stockholm's single
  // lane): a station's shop and pumps are turned to face the road by the road's hand, so on a
  // right-hand road (GETAWAY STOCKHOLM, mirrored) the shop stands behind the forecourt, not on the
  // carriageway; off, they are turned as for a left-hand road
  stationfix: atLoad('stationfix'),
  // ?garageslip=1: the dual carriageway's roadside garages have a slip road out - a lane beside the
  // road the cars leaving build speed along before they join (highway/laybys.ts SLIP_RUN_M,
  // ai/trafficFuel.ts); off, a lay-by's taper
  garageslip: atLoad('garageslip'),
  // ?hwbonus=1 (owner 12-24: a time bonus): each solo Story highway run has a TARGET TIME (shown on
  // its panel, story/highwayrun.ts targetOf) and a finish under it adds +25 % of the pay, +50 % at
  // 10 % or more under it, +100 % at 20 % or more under, as its own bank line "Time bonus - NAME"
  // (story/hwbonus.ts); street races keep their place pay; off, as before
  hwbonus: atLoad('hwbonus'),
  // ?homecars=1 (needs ?storyhub=1; owner 12-24): every car you own is parked outside your home,
  // in its own paint, livery and stickers, nose out, as many as the home holds (story/homes.ts;
  // the better homes paint bays); a tap on any parked car opens that car in the garage; buying
  // a car when the home is full is refused, "NO SPACE · SELL A CAR OR MOVE HOME"
  // (story/market.ts buyListing; game/hubcars.ts); off, the one vehicle on the pitch as it was
  homecars: atLoad('homecars') && atLoad('storyhub') && atLoad('story'),
  // ?hitpoint=1: a car-to-car hit turns both cars from where they really touch (physics/
  // contactpoint.ts); off, from halfway between their middles, which is metres out beside a lorry
  hitpoint: atLoad('hitpoint'),
  // ?ards=1 (TEST ONLY, needs ?storyevents=1; the ARDS licence is not built yet): the events'
  // lock treats the ARDS race licence as held, so the circuit championships can be raced in a
  // normal save; the rep locks and every other lock are unchanged; off, ARDS is never held
  ards: atLoad('ards'),
  // ?moveover=1: traffic makes way for a chasing police car better (ai/trafficYield.ts; ready for
  // ambulances and fire engines): a car in its lane with no gap on its left speeds up or eases off
  // for one, whichever is sooner; one in a nearside lane with little or no hard shoulder slows and
  // tucks to its nearside; the distance they notice it at grows with its closing speed; oncoming
  // cars on a two-way road slow and keep in to their own side; aggressive drivers lean to speeding
  // up, drunk, hesitant and sleeping ones react late or not at all; off, as before
  moveover: atLoad('moveover'),
  // ?ardstest=1 (needs ?story and ?storyhub): LICENCES > ARDS RACE LICENCE opens at rep 20 with the
  // driving licence: one clean lap under time at each of three circuits in a lent car; passing all
  // three awards the licence (missions/ardsdata.ts, story/ards.ts); off, the row stays locked
  ardstest: atLoad('ardstest'),
  // ?instructor=1 (owner 12-25, the ARDS test): an INSTRUCTOR in the teacher's box gives short
  // advice on your driving against the AI's speed plan (missions/instructor.ts); and every teacher,
  // examiner and instructor line plays a voice clip when assets/instructor lists one; advice only
  instructor: atLoad('instructor'),
  // ?advlicence=1 (owner 12-25, needs ?story and ?storyhub): LICENCES > ADVANCED LICENCE opens its
  // four lessons at the Test Centre (skid control, handbrake turns, drift control, a night and wet
  // drive); ticked only when really done; 15 rep once all four; off, the row as before
  advlicence: atLoad('advlicence'),
  // ?advlessons2=1 (owner 12-26, needs ?advlicence): the four lessons rebuilt so each says what to
  // do, step by step and how the car should end up, and coaches by what the car does (skid control:
  // a wet stop after a white line, then two caught slides; handbrake turns: left and right in a
  // coned box against the clock; drift control: a wider ring; night and wet: a timed lap of the
  // roads with the turns called early); off, the lessons as before
  advlessons2: atLoad('advlessons2'),
  // ?licflow=1 (owner 12-26, needs ?story and ?storyhub): the licences' flow: LICENCES holds three
  // buttons (DRIVING, ADVANCED DRIVING, ARDS) each with its own submenu; RESET in a driving
  // mission or a lesson starts the attempt again from its start and RESTART does not reload the
  // level, both showing the prompt again; the end sheet says PASSED or NOT YET with ACCEPT or
  // RETRY; the licences held show as symbols; the ADVANCED stamp on the driving licence card
  licflow: atLoad('licflow'),
  // ?opentrack=1 (owner 12-25): a Story track day on a circuit, rallycross or oval and the ARDS
  // test start in the pit lane with no lights: the class's cars are already lapping at track day
  // pace, each pits after about 3 laps and a fresh car and driver drives out (game/opentrack.ts);
  // no places, no race result; off, a track day is alone and the test starts from the grid
  opentrack: atLoad('opentrack'),
  // ?clearcards=1|2 (needs ?storyevents=1; owner 12-26): the Story pre-race cards, between-rounds
  // and final cards and the results' costs drawn clearer: a big name, a strip of rounds with
  // weather symbols and chances, your car with a tick or a cross, the fee and the win, START always
  // in view; MORE INFO only what helps a choice, with level bars; =2 also fills the screen with a
  // lighter backing (menu/clearcards.ts); off, the cards are as before
  clearcards: atLoad('storyevents') ? numberAtLoad('clearcards') : 0,
  // ?evlaps=N (TEST ONLY, with ?storyevents=1): every championship circuit round runs N laps
  // (1-10) instead of its length-based laps, so a play test takes minutes; 0 or off: the laps
  // of story/events.ts lapsOf
  evlaps: numberAtLoad('evlaps'),
  // ?morecircuits=1 (needs ?storyevents=1; owner 12-25, docs/specs/circuit-championships.md): ten
  // more road-car circuit championships for the lower end and five up the ladder (rep 300 to 800,
  // greyed until then: small grids, rougher and faster drivers whose mix is dealt without
  // ?eventmix, rounds of about eight minutes); story/circuitrows.ts holds the rows
  morecircuits: atLoad('morecircuits') && atLoad('storyevents'),
  // ?moreevents=1 (needs ?storyevents=1 and ?morecircuits=1; owner 12-26, docs/specs/
  // more-events.md): 24 more Story events (stock cars on tarmac ovals, grass track, rallies,
  // rallycross, hill climbs, circuit racing) and bigger grids on seven events; a model may repeat
  // on a grid when the cars differ in colour and number; an event whose track is switched off is
  // left out (story/moreevents.ts)
  moreevents: atLoad('moreevents') && atLoad('storyevents') && atLoad('morecircuits'),
  // ?eventlimit=1 (needs ?storyevents=1; owner 12-24: "a level or two above the rivals"):
  // a car whose ENGINE or BODY is above its event's limit (story/events.ts limitOf) does not fit it
  // (TOO FAST FOR THIS ONE); off, only the class decides
  eventlimit: atLoad('eventlimit') && atLoad('storyevents'),
  // ?repgrid=1 (owner 12-25): your start place in a Story race goes by rep (story/gridplace.ts),
  // and the career's stages are told (story/milestones.ts); off, the place is drawn as before
  repgrid: atLoad('repgrid'),
  // ?milestones=1 (owner 12-25): a pop-up in the Story menus tells a step up in the career, once
  // (story/milestones.ts, menu/milestonecard.ts); waits for the owner's yes on its look and words
  milestones: atLoad('milestones'),
  // ?onerun=1 (needs ?storyevents=1; owner 12-25): a championship is done in one run. Between
  // rounds the series card shows each round's place and the standing, with START ROUND, CHANGE
  // TYRES, UPGRADE, REPAIR and BAIL OUT; Story opens on it until the series is finished or bailed
  // out (nothing else to enter); an upgrade that takes the car out of the event's bracket asks
  // first; bailing out loses the entry and the bonus and keeps the prizes won; the last round
  // ends on the final card (story/eventbail.ts, menu/betweenrounds.ts); off, as before
  onerun: atLoad('onerun') && atLoad('storyevents') && atLoad('story'),
  // ?cageweight=1 (owner 12-25): a race version's extra weight comes in from BODY 4, where the roll
  // cage goes in and shows, step by step to the race level, and the cage stiffens the car a little
  // (upgradevariety.ts massAt, carchassis.ts); off, all of it lands at the race level
  cageweight: atLoad('cageweight'),
  // ?tyrescreens=1 (owner 12-25; docs/specs/tyre-screens.md): ONE tyre screen for the Story TYRE
  // RACK, the Story BUY TYRES shop (with SPUM's USED TODAY) and Test's TYRES: the stats at the top,
  // the home scene (Test: a plain garage floor) in the middle, the buttons at the bottom
  // (menu/tyrescreen.ts); a pick flickers white (menu/tyreflicker.ts); off, the old screens
  tyrescreens: atLoad('tyrescreens'),
  // ?tyrewarehouse=1 (with ?tyrescreens=1; owner 12-25, tyre-screens.md THE WAREHOUSE): the tyre
  // shop and SPUM's USED TODAY are one warehouse screen - every tyre sold in stacks by class and
  // brand on a scrolling floor (menu/tyrewarehouse.ts), never on your drive; a tyre for another
  // car of yours can be bought for the rack; off, the shop of ?tyrescreens
  tyrewarehouse: atLoad('tyrewarehouse'),
  // ?intertyres=1 (owner 12-26): three intermediate tyres for damp roads (tyreinter.ts, own wear
  // rule in physics/tyrewear.ts); off, the tyre table exactly as it was
  intertyres: atLoad('intertyres'),
  // ?tyregaps=1 (owner 12-26): eight more tyres for the gaps - offroad road tyres, cheap track and
  // wet sets, a grippy short-lived road tyre (tyregaps.ts); off, the table as it was
  tyregaps: atLoad('tyregaps'),
  // ?tyrebalance=1 (owner 12-26): the tyre balance retunes (tyrebalance.ts); off, today's table
  tyrebalance: atLoad('tyrebalance'),
  // ?tyreladder=1 (owner 12-26; needs ?tyrebalance): the seven plain road tyres grip more and
  // last longer with every step up in price, the 30 pound set too; off, ?tyrebalance's table
  tyreladder: atLoad('tyreladder'),
  // ?firstrun=1 (needs ?story=1; owner 12-26): after the driving licence only the FIRST HIGHWAY
  // RUN is open; finishing it gives 5 rep, and everything that opened at rep 0 (track days, grass
  // track, small hill climbs, club rallycross, street races, the advanced licence) opens at 5
  // (story/eventladder.ts); a save that has already finished it, has any event result or has 5
  // rep loses nothing; off, as before
  firstrun: atLoad('firstrun') && atLoad('story'),
  // ?repladder=1 (owner 12-26): THE SLOWER LADDER - the rungs open later (ARDS at 100 rep, GT at
  // 750), street races and highway runs give half the rep, and all that is balanced against rep
  // (homes, loans, prizes, fees, rivals, start places, lengths) moves with the one table
  // (story/repscale.ts); off, the first points
  repladder: atLoad('repladder'),
  // ?earlyevents=1 (needs ?moreevents=1 and ?repladder=1; owner 12-26: "a little slow to climb
  // rep / not enough street races / grass track / stock car events to pick from"): twelve more
  // grass track and stock car events for the classes that had none (six at the start, six at a
  // new rung at 50 rep, two of them for UPGRADED small hatches), five street race offers in place
  // of three (the highway runs stay at three), and a street race win gives three quarters of the
  // rep it gave before ?repladder in place of half (story/earlyevents.ts)
  earlyevents: atLoad('earlyevents') && atLoad('moreevents') && atLoad('storyevents')
    && atLoad('morecircuits') && atLoad('repladder'),
  // ?trophyset=1 (owner 12-25; with ?storyevents=1): every Story event has its own trophy for a
  // 3rd (worn), 2nd (tidy) and 1st (shiny, glinting): the small cup with its number beside YOUR
  // BEST, the event's big trophy on its row, and the TROPHY CABINET in
  // SETTINGS > ACCOLADES (menu/trophyset.ts, trophyart.ts, trophycabinet.ts); off, the one cup
  trophyset: atLoad('trophyset'),
  // ?trophyhome=1 (owner 12-26; with ?trophyset=1 and the Story hub): a new best is presented at
  // the last round's ACCEPT, before the trip home; ACCOLADES is a trophy room of your home (MORE,
  // a tap on the house); menu/trophyhome.ts, trophyroom.ts, accoladegrid.ts; off, as before
  trophyhome: atLoad('trophyhome'),
  // ?cars26=1 (owner 12-25, CARS PER MAKER chunk 1): six road cars - Jagwar E-Typo and X-Typo,
  // Lotuss Eliss and Espree, Aston Martyr DB5 and DBS V12 (newcars35.ts); off, the roster, the
  // classes and the tow table are as before
  cars26: atLoad('cars26'),
  // ?cars27=1 (owner 12-26, the must-have list): five more road cars - Freeari F40, Macaren F1,
  // Nissun Skylane GT-Arr R34, Lamburghini Countash, Porch 911 Turbo (newcars36.ts); off, as before
  cars27: atLoad('cars27'),
  // ?damagelook=1 (owner 12-26; with ?storycosts=1): a Story car that owes repairs LOOKS damaged at
  // home and in the garage, with the damage the race did (story/hurtlook.ts, hurtwear.ts), until it
  // is repaired; and REPAIR keeps its glow when you cannot pay: pressed, it flickers and says how
  // much you are short (menu/shortbutton.ts); an event stays open while another whole car of yours
  // suits it (story/eventcar.ts); off, the car looks new, REPAIR is greyed and a damaged car at
  // home shuts every event
  damagelook: atLoad('damagelook'),
  // ?ticketlog=1 (owner 12-26; with ?storycosts, and ?trophyhome for the wall): the last 10 fines
  // of a Story career, cameras and busts, are kept as police tickets (story/tickets.ts), counted on
  // the trophy room's wall and listed by a tap (menu/ticketlist.ts); a run the police ended shows
  // no place, and the results' REP line says what was really lost; off, as before
  ticketlog: atLoad('ticketlog'),
  // ?repfloor=1 (owner 12-26; with ?storycosts and ?storyhub): rep can fall below 0; a warning on
  // each drop below 0 and at -9, where one loss stops; from -9 any loss ends the career, and START
  // AGAIN keeps the licences (story/repfloor.ts, menu/repcards.ts); off, rep stops at 0 as before
  repfloor: atLoad('repfloor'),
  // ?lowstay=1 (12-27, for the owner's yes): a car with its centre of gravity at 0.6 m or lower
  // never lifts onto two wheels by its grip alone (physics/tip.ts); kicks, landings, ramps and
  // slides on loose ground or a kerb still roll it; off, as before
  lowstay: atLoad('lowstay'),
  // ?fairtouch=1 (12-27, for the owner's yes): on an ARDS lap a touch the other car made does not
  // fail you (physics/touchfrom.ts); running into or turning in on one does; off, any contact fails
  fairtouch: atLoad('fairtouch'),
};
