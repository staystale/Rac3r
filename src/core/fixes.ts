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
// kiyaseed, madzafree, capuchino, beet, copenn, jimminy) - passed 12-02.)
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
  // ?newsound (owner 12-05): your car's engine and driving sounds are the BAKED samples of
  // assets/sound/ (tools/soundbake.mjs) in place of the live oscillators; ?soundtest=1 is the
  // listening page (audiosamples.ts, audionew.ts, audiosoundtest.ts)
  newsound: atLoad('newsound') || atLoad('soundtest'),
  soundtest: atLoad('soundtest'),
  // ?upgradepops (owner 12-06): the lift-off backfire pops only on cars with ENGINE level 8+
  // (render/enginesmoke.ts); the heat / fault pops and DRIVETRAIN's shift pops stay
  upgradepops: atLoad('upgradepops'),
  // ?soundmix (owner 12-05): SETTINGS gets a SOUND screen - master, CAR, WORLD and MENU volumes,
  // each with a MUTE (menu/settingssound.ts, audiogroups.ts)
  soundmix: atLoad('soundmix'),
  // ?roadsfx (owner 12-06): the tyre squeal, gravel / grass rolling and the kerb and bump thumps
  // are real recordings (audioroad.ts), in place of the filtered noise; off = the old voices
  roadsfx: atLoad('roadsfx'),
  // a chasing police car sounds a siren, the light bar's twin (game/sirens.ts, audiosiren.ts)
  siren: atLoad('siren'),
  // ?aiupgrades (owner 12-02: "AI should have random upgrades applied for a race, within spec for
  // that race; same for test"): each AI car its own seeded levels over its anchor, its mods, faults
  // and looks; TEST's setup has an AI UPGRADES toggle (game/aiupgrades.ts, menu/setup.ts)
  aiupgrades: atLoad('aiupgrades'),
  // ?nodrips (owner 12-02: no blue / purple smoke): a leak no longer drips coloured smoke-pool
  // puffs; the ground's wet and oil patches (engineheat.ts stepLeaks) are the only drips
  nodrips: atLoad('nodrips'),
  // ?crashspill (owner 12-05): crashes spill more oil and water, by severity and the end hit
  crashspill: atLoad('crashspill'),
  // ?aipuffs (Worker B 12-05, the puff pool popping trails): an AI car's engine smoke only near
  // the screen, and those puffs marked AI (render.ts drawEffects, render/particles.ts) so a full
  // pool drops the far AI puffs first, never your own trails
  aipuffs: atLoad('aipuffs'),
  // ?fadesteps: the puff fade in 8 steps in place of 4, so the last step is too faint to see
  // vanish (render/fxroom.ts PUFF_FADE_STEPS)
  fadesteps: atLoad('fadesteps'),
  // CAR BATCH 6 (owner 12-06: cars for the thin road classes; newcars7.ts,
  // render/newcarlooks7.ts), each its own switch
  cavaleer: atLoad('cavaleer'),
  mondayo: atLoad('mondayo'),
  emarrtoo: atLoad('emarrtoo'),
  atomm: atLoad('atomm'),
  fh460: atLoad('fh460'),
  v850: atLoad('v850'),
  p406: atLoad('p406'),
  loggan: atLoad('loggan'),
  jook: atLoad('jook'),
  envyro: atLoad('envyro'),
  // CAR BATCH 6, PART B (owner 12-06: more cars for the thin classes; newcars8.ts,
  // render/newcarlooks8.ts), each its own car and in the traffic at its share: the Fjord Mustung GT
  // and the Doge Chargah R/T (Muscle), the Nissun 350Zed, Toyoter Soopra, Ordi Arr8 and Nissun
  // GT-Arr, the BMV Em5 E39, the Honder Ess2000, the Smurt Roadstar, the Mitsubushy Showgun
  mustung: atLoad('mustung'),
  chargah: atLoad('chargah'),
  zed350: atLoad('zed350'),
  soopra: atLoad('soopra'),
  showgun: atLoad('showgun'),
  arr8: atLoad('arr8'),
  gtarr: atLoad('gtarr'),
  em5: atLoad('em5'),
  ess2000: atLoad('ess2000'),
  roadstar: atLoad('roadstar'),
};
