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
// barelimbs, f1teams passed 12-08.)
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
  // ?tapstart2 (owner 12-08: "the tap to start button where the loading bar is, on the same page"):
  // the boot bar's own page asks for the tap (one TAP TO START button in the bar's place) and fades
  // out over the menu once its first frame after the tap is drawn (game/tapstart.ts)
  tapstart2: atLoad('tapstart2'),
  // ?soundtest=1: the listening page over the menu and the demo renderer of tools/soundemo.mjs
  // (audiosoundtest.ts); not part of the game
  soundtest: atLoad('soundtest'),
  // ?aiupgrades (owner 12-02: "AI should have random upgrades applied for a race, within spec for
  // that race; same for test"): each AI car its own seeded levels over its anchor, its mods, faults
  // and looks; TEST's setup has an AI UPGRADES toggle (game/aiupgrades.ts, menu/setup.ts)
  aiupgrades: atLoad('aiupgrades'),
  // ?dakar (owner 12-06): the Paris-Dakar stages - open desert, checkpoint gates, a map and a
  // compass (dakar.ts, game/gates.ts, hud/compass.ts, menu/dakarmap.ts)
  dakar: atLoad('dakar'),
  // ?localseason (owner 12-07): the season (and the sun's day length) follows where the level is: a
  // CLIMATE per level (world/clock.ts climateOf), the local season from the UK game clock; trees,
  // weather odds, temperatures and sun times read it. Off: the one global UK season as before.
  localseason: atLoad('localseason'),
  // ?seasongrass (owner 12-07, to judge): the grass ground's shade shifts a little with the local
  // season (UK winter paler, a dry season browner, a wet one greener; desert unchanged)
  seasongrass: atLoad('seasongrass'),
  // ?soundtwins (owner 12-08: "every audio cue has a visual twin"): lightning with the thunder, the
  // BEST lap blinking gold with the accolade, the pit stop's results on its sounds' clock (a wheel
  // flash per wheel-gun shot, the jack's lift, the repair and the fuel as they sound), a Dakar
  // gate's two poles blinking as you cross it
  soundtwins: atLoad('soundtwins'),
  // ?turini (owner 11-09, TODO 3c item 2): Col de Turini, the Monte-Carlo night stage traced
  // from the map data (world/levels/turini.ts, docs/specs/wrc-turini.md)
  // ?looserocks (owner 12-07: "all the little rocks should move"): every static rock prop up to
  // 1.2 m becomes a loose stone (world/looserocks.ts)
  looserocks: atLoad('looserocks'),
  // ?turiniclear: Turini's mid-stage dressing on the racing line moves to the outside of its bend
  // (world/levels/turiniclear.ts)
  turiniclear: atLoad('turiniclear'),
  // ?watersplash (owner 12-07): ripples, spray and a bow wave from wheels in standing liquid
  // (render/watersplash.ts)
  watersplash: atLoad('watersplash'),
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
  // CAR BATCH 7 (owner 12-06: the Dakar and off-road road vehicles; newcars9.ts,
  // render/newcarlooks9.ts), each its own switch
  hylux: atLoad('hylux'),
  discoverer: atLoad('discoverer'),
  patroll: atLoad('patroll'),
  p405: atLoad('p405'),
  zx16v: atLoad('zx16v'),
  countryman: atLoad('countryman'),
  kamass: atLoad('kamass'),
  unimug: atLoad('unimug'),
  // ?dakarhint (owner 12-06 v2, to judge): a gold tick on the compass ring
  // toward the next gate
  dakarhint: atLoad('dakarhint'),
  // the two Stadium Super Trucks (docs/specs/sst.md; src/newcars11.ts), apart from ?sst, the tracks
  sst1: atLoad('sst1'),
  sst2: atLoad('sst2'),
  // lorry CARGO (docs/specs/cargo.md, owner 12-07; phase A, your own rig): the trailers as data
  // (a flatbed with pipes, pallets or a container, a box, a fuel and a milk tanker) in the garage's
  // TRAILER row, their loads' mass and height, their pictures; and, apart, the tankers' spills
  cargo: atLoad('cargo'),
  cargospill: atLoad('cargospill'),
  // more of them (needs ?cargo): the timber trailer with logs, a military flatbed with a tarpaulin,
  // and a car transporter, loaded and empty
  cargomore: atLoad('cargomore'),
  // car batch 8 part A (src/newcars12.ts): four vans and a monster truck
  transporta: atLoad('transporta'),
  berlingoh: atLoad('berlingoh'),
  vivarro: atLoad('vivarro'),
  connectt: atLoad('connectt'),
  monsta: atLoad('monsta'),
  // CAR BATCH 10 (padding the thin classes; newcars13.ts, render/newcarlooks13.ts), each its own
  // switch
  beetel: atLoad('beetel'),
  uno: atLoad('uno'),
  cleo12: atLoad('cleo12'),
  pandah: atLoad('pandah'),
  aygoh: atLoad('aygoh'),
  mikra13: atLoad('mikra13'),
  fiestah: atLoad('fiestah'),
  fokuss: atLoad('fokuss'),
  crex: atLoad('crex'),
  pulsah: atLoad('pulsah'),
  // CAR BATCH 11 (the thin road classes; newcars14.ts, render/newcarlooks14.ts), each its own
  // switch
  break306: atLoad('break306'),
  passatt: atLoad('passatt'),
  mondayoest: atLoad('mondayoest'),
  rs4: atLoad('rs4'),
  eleven: atLoad('eleven'),
  monno: atLoad('monno'),
  diabolo: atLoad('diabolo'),
  f355: atLoad('f355'),
  challenga: atLoad('challenga'),
  eks5: atLoad('eks5'),
  // the three Next Gen Cup cars (newcars15.ts, render/newcarlooks15.ts)
  nextgen1: atLoad('nextgen1'),
  nextgen2: atLoad('nextgen2'),
  nextgen3: atLoad('nextgen3'),
};
