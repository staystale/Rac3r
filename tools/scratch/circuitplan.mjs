// circuitplan.mjs - THE CIRCUIT CHAMPIONSHIPS PLAN, checked against the real data (a PLAN, nothing
// the game loads: docs/specs/circuit-championships.md). Event rows are in the shape of
// src/story/events.ts (StoryEvent) plus a `plan` note; nothing here edits events.ts.
//   node tools/scratch/circuitplan.mjs            counts, the checks, the two tables
//   node tools/scratch/circuitplan.mjs md         the two tables as markdown (for the doc)
//   node tools/scratch/circuitplan.mjs time       measure the scripted bot's lap of every
//                                                 (median pool car, venue) not yet in the cache
// No switch is needed: events.ts and the data read fine with them off.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const CACHE = join(HERE, 'circuitplan-laps.json');
const MODE = process.argv[2] || 'check';

const E = await import('../../src/story/events.ts');
const L = await import('../../src/story/eventladder.ts');
const { CAR_CLASSES, classLabel, racingClassOf } = await import('../../src/carclass.ts');
const { LAP_METRES } = await import('../../src/world/levels/laplengths.ts');
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { ROSTER } = await import('../../src/cars.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { buildKeysOf } = await import('../../src/raceversions.ts');
const { valueOfCar } = await import('../../src/story/market.ts');
const { rampTune } = await import('../../src/story/careerramp.ts');

const mix = (base, ...extra) => ({ base, extra });
const times = (venue, count) => Array(count).fill(venue);
const MAX = { engine: 10, body: 10, suspension: 10, drivetrain: 10, quality: 10 };
const maxedKw = (id) => specAt(id, MAX)?.kwPerTonne ?? 0;
const stockKw = (id) => E.kwPerTonneOf(id) ?? 0;
const worth = (id) => valueOfCar(id, 'good', stockLevels(id));
const hasBuilds = (id) => buildKeysOf(id).length > 0;

// ---------- the UK circuit layouts (menu/tracks.ts KIND says UK CIRCUIT) ----------------------
const UK = ['anglesleazy', 'anglesleazy-club', 'anglesleazy-coastal', 'anglesleazy-national',
  'blighty', 'brands-snatch', 'brands-snatch-indy', 'cadwallop', 'cadwallop-club', 'castle-cum',
  'croughed', 'croughed-club', 'dongington', 'dongington-national', 'goodwoody', 'knobhill-circuit',
  'malarkey', 'malarkey-oval', 'oultonpork', 'oultonpork-fosters', 'oultonpork-island',
  'pembreezy', 'sillystone', 'sillystone-national', 'snotterton', 'snotterton-100',
  'snotterton-200', 'thruston'];
// the world circuits that are on by default (the F1 calendar's eight; fixes.ts holds the other six
// behind switches) - the tier 2 world rounds use these only
const WORLD = ['spa', 'monza', 'suzuka', 'yasmarina', 'hockenheim', 'mugello', 'moanaco'];

// ---------- the rows -----------------------------------------------------------------------------
// TIER 1: the lower end, rep 20 to 300. Every row is ARDS, circuit, UK layouts, a bracket of
// adjacent bands of ONE type, a pool of at least rivals + 1 after the kW/t spread rule.
const row = (fields) => ({ kind: 'circuit', licence: 'ards', coming: false, ...fields });
export const TIER1 = [
  row({ id: 'tinned-sardine-trophy', name: 'TINNED SARDINE TROPHY',
    mood: 'TOP SPEED: A STRONG BREEZE', venues: ['anglesleazy-club', 'snotterton-100',
      'knobhill-circuit'], bands: ['road/Hatch up to 1.2 L City'], rivals: 4,
    mix: mix('AMATEURS', ['LOCALS', 1]), rep: 20, plan: { tier: 1, note: 'the 5 City cars alone' } }),
  row({ id: 'little-litre-league', name: 'LITTLE LITRE LEAGUE',
    mood: 'ONE LITRE, ONE OPINION', venues: ['cadwallop-club', 'anglesleazy-coastal', 'pembreezy',
      'malarkey'], bands: ['road/Hatch up to 1.2 L'], rivals: 11,
    mix: mix('LOCALS', ['VETERANS', 2]), rep: 20, plan: { tier: 1 } }),
  row({ id: 'school-run-series', name: 'SCHOOL RUN SERIES',
    mood: 'BOOT FULL OF DOG, FOOT FULL OF THROTTLE', venues: ['croughed', 'sillystone-national',
      'oultonpork-fosters'], bands: ['road/Estate 1.5-1.6 L', 'road/Estate 1.7-1.9 L',
      'road/Estate 2.0 L'], rivals: 7, mix: mix('LOCALS', ['VETERANS', 2], ['DIRTY', 1]),
    rep: 20, plan: { tier: 1 } }),
  row({ id: 'company-car-cup', name: 'COMPANY CAR CUP',
    mood: 'EXPENSES CLAIMED AT EVERY APEX', venues: ['dongington-national', 'goodwoody',
      'snotterton-200', 'anglesleazy'], bands: ['road/Saloon 2.0 L'], rivals: 8,
    mix: mix('LOCALS', ['AGGRESSIVE', 2], ['VETERANS', 1]), rep: 20, plan: { tier: 1 } }),
  row({ id: 'chelsea-tractor-cup', name: 'CHELSEA TRACTOR CUP',
    mood: 'SCHOOL GATE TO CHEQUERED FLAG', venues: ['pembreezy', 'blighty', 'anglesleazy-club'],
    bands: ['road/SUV 1.5-1.6 L', 'road/SUV 2.0 L', 'road/SUV over 2.0 L'], rivals: 6,
    mix: mix('AMATEURS', ['DIRTY', 2]), rep: 20, plan: { tier: 1 } }),
  row({ id: 'beige-box-championship', name: 'BEIGE BOX CHAMPIONSHIP',
    mood: 'THE MOST ORDINARY CARS IN BRITAIN, FIVE TIMES ROUND', venues: times('pembreezy', 5), bands: ['road/Hatch 1.5-1.6 L'], rivals: 6,
    mix: mix('AMATEURS', ['AGGRESSIVE', 1], ['DIRTY', 1]), rep: 20,
    plan: { tier: 1, note: 'one circuit, five rounds, a 7-car grid' } }),
  row({ id: 'pocket-rocket-cup', name: 'POCKET ROCKET CUP',
    mood: 'SMALL CAR, BIG RED MIST', venues: ['castle-cum', 'anglesleazy-national', 'cadwallop',
      'snotterton-100', 'croughed'], bands: ['road/Hatch 1.3-1.4 L Sport',
      'road/Hatch 1.5-1.6 L Sport'], rivals: 11, mix: mix('LOCALS', ['HOTHEADS', 3]), rep: 100,
    plan: { tier: 1 } }),
  row({ id: 'drop-top-derby', name: 'DROP-TOP DERBY',
    mood: 'ROOF DOWN, REVS UP, UMBRELLA IN THE BOOT', venues: ['oultonpork-island',
      'knobhill-circuit', 'thruston'], bands: ['road/Sports 1.5-1.6 L', 'road/Sports 2.0 L'],
    rivals: 7, mix: mix('LOCALS', ['PROS', 2], ['HOTHEADS', 1]), rep: 100, plan: { tier: 1 } }),
  row({ id: 'sixteen-valve-scrum', name: 'SIXTEEN-VALVE SCRUM',
    mood: 'NINETEEN CARS, ONE BRAKING ZONE', venues: ['sillystone', 'snotterton', 'oultonpork'],
    bands: ['road/Hatch 2.0 L', 'road/Hatch over 2.0 L'], rivals: 18,
    mix: mix('LOCALS', ['AGGRESSIVE', 4], ['HOTHEADS', 2]), rep: 150,
    plan: { tier: 1, note: 'the biggest grid: coming last is hard' } }),
  row({ id: 'rally-replica-rumble', name: 'RALLY REPLICA RUMBLE',
    mood: 'THE FOREST CAN\'T SEE YOU NOW', venues: ['snotterton', 'brands-snatch', 'oultonpork',
      'thruston'], bands: ['road/Saloon over 2.0 L Sport'], rivals: 6,
    mix: mix('AGGRESSIVE', ['DIRTY', 3], ['PROS', 1]), rep: 300, plan: { tier: 1 } }),
];

// the cheap, maxed-out groups of tier 2 (b): the rule that makes each list, written once. A car is a
// BANGER when its used price in good condition (stock levels) is at most BANGER_POUNDS.
const BANGER_POUNDS = 4000;
const ROAD_TYPES_OUT = ['Supercar', 'Lightweight', 'Bus', 'Truck', 'Van'];
const bangers = CAR_CLASSES.filter((each) => each.family === 'road'
  && !ROAD_TYPES_OUT.includes(each.type)).flatMap((each) => each.cars)
  .filter((id) => worth(id) <= BANGER_POUNDS);
const bangerGroup = (low, high, wantBuilds) => bangers.filter((id) => {
  const kw = maxedKw(id);
  return kw >= low && kw <= high && hasBuilds(id) === wantBuilds;
}).sort();
const SHED = bangerGroup(62, 100, false), FULLFAT = bangerGroup(100, 140, false),
  SLEEPER = bangerGroup(168, 260, true);
// the fast road cars of the last row (tier 2 a): no race version, maxed 290 to 430 kW/t
const roadAll = CAR_CLASSES.filter((each) => each.family === 'road' && ['Hatch', 'Saloon', 'Sports',
  'Estate', 'Muscle'].includes(each.type)).flatMap((each) => each.cars);
const TUNED = roadAll.filter((id) => !hasBuilds(id) && maxedKw(id) >= 240 && maxedKw(id) <= 430)
  .sort();

export const TIER2 = [
  // (a) high-end cars
  row({ id: 'torque-and-tears-trophy', name: 'TORQUE AND TEARS TROPHY',
    mood: 'LEFT TURNS ARE FOR THE WEAK', venues: ['malarkey-oval', 'dongington',
      'sillystone-national', 'brands-snatch'], bands: ['road/Muscle'], rivals: 3,
    mix: mix('HOTHEADS', ['DIRTY', 1]), rep: 300,
    plan: { tier: 2, small: true, note: 'the 4 muscle cars that pass the spread rule' } }),
  row({ id: 'big-badge-brawl', name: 'BIG BADGE BRAWL',
    mood: 'THE BADGE COST MORE THAN THE CAR', venues: ['oultonpork', 'snotterton', 'goodwoody',
      'thruston'], bands: ['road/Sports over 2.0 L'], rivals: 8,
    mix: mix('PROS', ['AGGRESSIVE', 2], ['HOTHEADS', 1]), rep: 300, plan: { tier: 2 } }),
  row({ id: 'featherweight-frenzy', name: 'FEATHERWEIGHT FRENZY',
    mood: 'LESS CAR, MORE FEAR', venues: ['castle-cum', 'anglesleazy-coastal', 'thruston',
      'goodwoody'], bands: ['road/Lightweight'], rivals: 3,
    mix: mix('HOTHEADS', ['PROS', 1]), rep: 400,
    plan: { tier: 2, small: true, note: 'all 4 Lightweights; last place is easy' } }),
  row({ id: 'second-mortgage-series', name: 'SECOND MORTGAGE SERIES',
    mood: 'BRING THE ONE YOU CAN\'T AFFORD', venues: ['snotterton', 'sillystone', 'oultonpork',
      'dongington', 'brands-snatch'], bands: ['road/Supercar'], rivals: 6,
    mix: mix('PROS', ['HOTHEADS', 2], ['AGGRESSIVE', 1]), rep: 500,
    plan: { tier: 2, small: true, note: 'a 7-car grid of the supercars within the spread' } }),
  row({ id: 'third-mortgage-world-tour', name: 'THIRD MORTGAGE WORLD TOUR',
    mood: 'FOUR GRAND PRIX CIRCUITS, ZERO REGRETS', venues: ['spa', 'monza', 'suzuka',
      'hockenheim'], bands: ['road/Supercar'], roadCars: ['maclaren-720s', 'freeari-488',
      'chevvy-z06', 'lambo-awd', 'honder-nsx', 'lamburghini-diabolo', 'ordi-arr8'], rivals: 6,
    mix: mix('PROS', ['HOTHEADS', 3]), rep: 800,
    plan: { tier: 2, small: true, note: 'the quickest 7 supercars, roadCars list (as the folk race)' } }),
  row({ id: 'tuned-to-the-teeth-series', name: 'TUNED TO THE TEETH SERIES',
    mood: 'EVERY BOLT UPGRADED, EVERY NERVE FRAYED', venues: ['mugello', 'yasmarina',
      'suzuka', 'spa'], bands: ['road/Hatch over 2.0 L'], roadCars: TUNED, rivals: 7,
    mix: mix('PROS', ['VETERANS', 2], ['HOTHEADS', 2]), rep: 800,
    plan: { tier: 2, maxed: true, spec: { engine: [9, 10], body: [9, 10] },
      note: 'seriously tuned road cars, picked by their maxed kW/t (needs the spec-band code)' } }),
  // (b) fully modified old bangers (cars of at most BANGER_POUNDS, maxed ENGINE and BODY)
  row({ id: 'shed-series', name: 'SHED SERIES',
    mood: 'EVERY BOLT IS NEW, EVERYTHING ELSE IS 1994', venues: ['croughed-club', 'pembreezy',
      'castle-cum', 'dongington-national'], bands: ['road/Hatch 1.3-1.4 L'], roadCars: SHED,
    rivals: 11, mix: mix('AGGRESSIVE', ['DIRTY', 3], ['PROS', 1]), rep: 300,
    plan: { tier: 2, maxed: true, spec: { engine: [8, 10], body: [8, 10] },
      note: 'cheap small cars with everything bolted on, no race version' } }),
  row({ id: 'full-fat-banger-series', name: 'FULL-FAT BANGER SERIES',
    mood: 'A LOT OF ENGINE IN A VERY OLD CAR', venues: ['cadwallop', 'dongington', 'croughed',
      'anglesleazy', 'goodwoody'], bands: ['road/Saloon 2.0 L'], roadCars: FULLFAT, rivals: 8,
    mix: mix('AGGRESSIVE', ['DIRTY', 3], ['HOTHEADS', 2]), rep: 400,
    plan: { tier: 2, maxed: true, spec: { engine: [8, 10], body: [8, 10] },
      note: 'cheap two-litre saloons, estates and SUVs, maxed' } }),
  row({ id: 'sleeper-squad', name: 'SLEEPER SQUAD',
    mood: 'IT\'S A 1.2. HONEST.', venues: ['brands-snatch', 'oultonpork-island',
      'sillystone-national', 'snotterton'], bands: ['road/Hatch up to 1.2 L'], roadCars: SLEEPER,
    rivals: 5, mix: mix('HOTHEADS', ['PROS', 2], ['AGGRESSIVE', 1]), rep: 500,
    plan: { tier: 2, maxed: true, small: true, spec: { engine: [9, 10], body: [9, 10] },
      note: 'cheap cars that have a race version: they go from 55 kW/t to 170-260' } }),
  row({ id: 'rust-bucket-world-cup', name: 'RUST-BUCKET WORLD CUP',
    mood: 'THE MOT RUNS OUT AT SUZUKA', venues: ['mugello', 'hockenheim', 'suzuka', 'yasmarina'],
    bands: ['road/Hatch up to 1.2 L'], roadCars: SLEEPER, rivals: 7,
    mix: mix('PROS', ['HOTHEADS', 3], ['AGGRESSIVE', 2]), rep: 600,
    plan: { tier: 2, maxed: true, spec: { engine: [10, 10], body: [10, 10] },
      note: 'the same cars as the squad, fully maxed, on the world circuits, a bigger grid' } }),
];

// one trophy object per event (an idea for the owner, a few words each)
export const TROPHY = {
  'tinned-sardine-trophy': 'a golden sardine tin, key still attached',
  'little-litre-league': 'a gold measuring jug',
  'school-run-series': 'a gold lollipop-lady sign',
  'company-car-cup': 'a gold expenses receipt on a spike',
  'chelsea-tractor-cup': 'a gold tractor with a tiny school bag',
  'beige-box-championship': 'a gold beige box, lid slightly open',
  'pocket-rocket-cup': 'a gold firework rocket in a pocket',
  'drop-top-derby': 'a gold umbrella over a folded roof',
  'sixteen-valve-scrum': 'sixteen gold valves in a scrum',
  'rally-replica-rumble': 'a gold mud-spattered rally lamp pod',
  'torque-and-tears-trophy': 'a gold piston with a single tear',
  'big-badge-brawl': 'a giant gold badge with a boxing glove',
  'featherweight-frenzy': 'a gold feather on a tiny wheel',
  'second-mortgage-series': 'a gold house key snapped in a car key',
  'third-mortgage-world-tour': 'a gold globe with a bank-letter stuck on',
  'tuned-to-the-teeth-series': 'a gold spanner with bared teeth',
  'shed-series': 'a gold garden shed with a spoiler',
  'full-fat-banger-series': 'a gold exhaust tailpipe, flames',
  'sleeper-squad': 'a gold pillow with a rev counter',
  'rust-bucket-world-cup': 'a gold bucket with rust patches and a cup rim',
};

const ALL = [...E.EVENTS.filter((each) => each.kind === 'circuit'), ...TIER1, ...TIER2];
const isPlan = (each) => !!each.plan;

// ---------- pool, money, laps, grid (the real functions) ------------------------------------------
// a maxed row's cars are judged on their MAXED kW/t, so the spread rule is run on that figure
function poolOfRow(each) {
  if (each.roadCars && !each.plan?.maxed) return each.roadCars;
  if (!each.plan?.maxed) return E.poolOf(each);
  const figures = each.roadCars.map(maxedKw).sort((x, y) => x - y);
  const median = figures[Math.floor(figures.length / 2)];
  return each.roadCars.filter((id) => Math.abs(maxedKw(id) - median) <= E.POOL_SPREAD * median);
}
const gridOf = (each) => Math.min(each.rivals, poolOfRow(each).length - 1) + 1;
const money = (each) => E.eventMoney(each, each.rep);
const lapsFor = (each, venue) => E.lapsOf(each, venue);
const medianCar = (each) => {
  const roster = poolOfRow(each).filter((id) => !id.includes(':'));
  const key = each.plan?.maxed ? maxedKw : stockKw;
  const sorted = roster.slice().sort((x, y) => key(x) - key(y));
  return sorted[Math.floor(sorted.length / 2)];
};

// the scripted bot's lap (tools/lapdriver.mjs: careful, consistent, not fast), cached
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
if (MODE === 'time') {
  for (const each of ALL) {
    const car = medianCar(each);
    for (const venue of new Set(each.venues)) {
      const key = venue + '|' + car;
      if (cache[key]) continue;
      const run = spawnSync(process.execPath, ['tools/lapdriver.mjs', venue, car], { cwd: ROOT,
        encoding: 'utf8', timeout: 120000 });
      const hit = /LAP ([\d.]+) s/.exec(run.stdout || '');
      cache[key] = hit ? Number(hit[1]) : null;
      console.log(key, cache[key]);
      writeFileSync(CACHE, JSON.stringify(cache, null, 1));
    }
  }
  process.exit(0);
}
const lapOf = (venue, car) => cache[venue + '|' + car] ?? null;
const minutesOf = (each) => each.venues.map((venue) => {
  const lap = lapOf(venue, medianCar(each));
  return lap ? lapsFor(each, venue) * lap / 60 : null;
});

// ---------- difficulty in the dials that exist ------------------------------------------------------
// the driver kinds' deltas on the career ramp (story-events-table.md section 3; PROPOSED there,
// not yet in the code: the mixes step is not built, so every event is dealt ONE tune today)
const DELTA = {
  AMATEURS: { skill: -0.12, pace: -0.06, aggression: -0.10, risk: -0.05, mistakes: 0.15 },
  LOCALS: { skill: 0, pace: 0, aggression: 0, risk: 0, mistakes: 0 },
  AGGRESSIVE: { skill: -0.03, pace: 0.02, aggression: 0.30, risk: 0.12, mistakes: 0.03 },
  DIRTY: { skill: -0.05, pace: 0, aggression: 0.40, risk: 0.05, mistakes: 0.05 },
  PROS: { skill: 0.15, pace: 0.05, aggression: -0.05, risk: 0.05, mistakes: -0.20 },
  HOTHEADS: { skill: -0.10, pace: 0.08, aggression: 0.15, risk: 0.20, mistakes: 0.10 },
  VETERANS: { skill: 0.10, pace: 0, aggression: -0.15, risk: -0.05, mistakes: -0.10 },
};
const DIFF = 2;   // the middle difficulty row, 'realish'
const clamp = (value) => Math.max(0, Math.min(1, value));
function dialsOf(each) {
  const ramp = rampTune(DIFF, Math.max(each.rep, 0), 1);
  const extras = each.mix.extra.reduce((sum, [, count]) => sum + count, 0);
  const share = [[each.mix.base, each.rivals - extras], ...each.mix.extra];
  const mean = (name) => share.reduce((sum, [kind, count]) => sum + count * clamp(ramp[name]
    + DELTA[kind][name]), 0) / Math.max(1, each.rivals);
  return { skill: mean('skill'), pace: mean('pace'), aggression: mean('aggression'),
    risk: mean('risk'), mistakes: mean('mistakes'), rampSkill: ramp.skill };
}
const SKILL_WORDS = ['ROOKIES', 'WEEKENDERS', 'LOCALS', 'REGULARS', 'HOT SHOTS', 'VETERANS', 'PROS'];
const wordOf = (skill) => {
  const low = rampTune(DIFF, 0, 1).skill, high = rampTune(DIFF, 1000, 1).skill;
  const rank = Math.floor(Math.max(0, Math.min(0.999, (skill - low) / (high - low)))
    * SKILL_WORDS.length);
  return SKILL_WORDS[rank];
};

// ---------- 1. THE COUNT ----------------------------------------------------------------------------
const existing = E.EVENTS.filter((each) => each.kind === 'circuit');
const bandUsers = (key) => ALL.filter((each) => each.bands.includes(key));
const roadClasses = CAR_CLASSES.filter((each) => each.family === 'road');
const usedNow = new Set(existing.flatMap((each) => each.bands));
const poolNow = new Set(existing.flatMap((each) => E.poolOf(each)));
const classNow = new Set(roadClasses.filter((each) => usedNow.has(L.bandKeyOf(each)))
  .flatMap((each) => each.cars));
const roadCarIds = roadClasses.flatMap((each) => each.cars);
const ukUsedNow = new Set(existing.flatMap((each) => each.venues));

function count() {
  console.log('=== 1. WHAT THERE IS (circuit events in events.ts)');
  for (const each of existing) {
    const pool = E.poolOf(each), raw = E.rawPoolOf(each), money1 = money(each);
    console.log(`${each.id.padEnd(22)} rep ${String(each.rep).padEnd(4)} ${E.bracketWords(each).padEnd(30)}`
      + ` pool ${pool.length}/${raw.length}  ${each.venues.length}r x ${each.venues.map((id) =>
        lapsFor(each, id)).join('/')}L  ${each.venues.join(',')}  rivals ${each.rivals}  `
      + `${E.mixWords(each.mix)}  fee ${money1.fee} first ${money1.pay.ladder[0]} bonus ${money1.bonus}`);
  }
  console.log(`road classes: ${roadClasses.length}; used by a circuit event now: `
    + `${roadClasses.filter((each) => usedNow.has(L.bandKeyOf(each))).length}`);
  console.log('road classes with NO circuit event now (cars):\n  ' + roadClasses.filter((each) =>
    !usedNow.has(L.bandKeyOf(each))).map((each) => L.bandKeyOf(each).replace('road/', '') + ' '
    + each.cars.length).join('; '));
  console.log(`road cars: ${roadCarIds.length}; in a bracket now: ${roadCarIds.filter((id) =>
    classNow.has(id)).length}; dealt as a rival now (pool): ${roadCarIds.filter((id) =>
    poolNow.has(id)).length}; in NO circuit bracket: ${roadCarIds.filter((id) =>
    !classNow.has(id)).length}`);
  const ukOut = UK.filter((id) => !ukUsedNow.has(id));
  console.log(`UK circuit layouts: ${UK.length}; used now: ${UK.length - ukOut.length}; unused: `
    + ukOut.join(' '));
  const worldUsed = WORLD.filter((id) => ukUsedNow.has(id));
  console.log('world circuits used now: ' + (worldUsed.join(' ') || 'none'));
}

// ---------- 2-3. CHECKS -----------------------------------------------------------------------------
let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const levelIds = new Set(LEVELS.map((level) => level.id));
const classKeys = new Set(CAR_CLASSES.map(L.bandKeyOf));
const reps = L.LADDER.map((rung) => rung.rep);
const REAL_BRANDS = /\b(ford|vauxhall|volkswagen|vw|bmw|audi|toyota|honda|nissan|renault|peugeot|citroen|fiat|porsche|ferrari|lamborghini|mclaren|mercedes|volvo|skoda|seat|kia|hyundai|mazda|subaru|mitsubishi|tesla|jaguar|bentley|aston|lotus|mini|suzuki|dacia|opel|chevrolet|dodge|tarmac|michelin|pirelli)\b/i;
const plans = [...TIER1, ...TIER2];

function checks() {
  console.log('\n=== 4. CHECKS against the real data');
  const ids = ALL.map((each) => each.id);
  check('ids unique, save-shaped, none already in events.ts', new Set(ids).size === ids.length
    && plans.every((each) => /^[a-z0-9-]{1,40}$/.test(each.id)));
  check('every planned event has a trophy idea', plans.every((each) => TROPHY[each.id]));
  check('names unique and no real brand word', new Set(ALL.map((each) => each.name)).size
    === ALL.length && !plans.some((each) => REAL_BRANDS.test(each.name + ' ' + each.mood)),
    plans.filter((each) => REAL_BRANDS.test(each.name + ' ' + each.mood)).map((each) => each.id)
      .join(' '));
  check('every venue is a level with a measured lap', plans.every((each) => each.venues.every(
    (id) => levelIds.has(id) && LAP_METRES[id])));
  check('tier 1 venues are UK circuit layouts', TIER1.every((each) => each.venues.every((id) =>
    UK.includes(id))));
  check('tier 2 venues are UK layouts or the default-on world circuits', TIER2.every((each) =>
    each.venues.every((id) => UK.includes(id) || WORLD.includes(id))));
  check('3 to 5 rounds', plans.every((each) => each.venues.length >= 3 && each.venues.length <= 5));
  check('laps: at least 2, and 3 where a lap is 2.5 km or less', plans.every((each) =>
    each.venues.every((id) => lapsFor(each, id) >= (LAP_METRES[id] > 2500 ? 2 : 3))));
  check('every band is a class; a bracket is one type', plans.every((each) => each.bands.every(
    (key) => classKeys.has(key))) && plans.every((each) => new Set(E.bandClassesOf(each).map(
    (each2) => each2.family + '/' + each2.type)).size === 1));
  check('every rep is on a ladder rung; tier 1 is 20-300, tier 2 is 300-800', plans.every((each) =>
    reps.includes(each.rep)) && TIER1.every((each) => each.rep >= 20 && each.rep <= 300)
    && TIER2.every((each) => each.rep >= 300 && each.rep <= 800));
  check('no event opens before its cars\' class rung', plans.every((each) =>
    E.bandClassesOf(each).every((carClass) => L.classRepOf(carClass) <= each.rep)));
  check('tier 2 climbs: every rep from 300 up is used', [300, 400, 500, 600, 800].every((rep) =>
    TIER2.some((each) => each.rep === rep)), TIER2.map((each) => each.rep).sort().join(','));
  const shallow = plans.filter((each) => poolOfRow(each).length - 1 < each.rivals);
  check('pool - 1 >= rivals (no repeated car in a field)', !shallow.length, shallow.map((each) =>
    each.id + ' ' + poolOfRow(each).length + '/' + each.rivals).join(' '));
  const bigTier1 = TIER1.filter((each) => each.rivals + 1 < 5 || each.rivals + 1 > 20);
  check('tier 1 grids are 5-20', !bigTier1.length, bigTier1.map((each) => each.id).join(' '));
  check('tier 1 grids 7-20 except the one small City field', TIER1.every((each) =>
    each.rivals + 1 >= 7 || each.id === 'tinned-sardine-trophy'));
  check('small grids (4-7 cars) in tier 2 are the ones marked small, and at least 4 of them',
    TIER2.filter((each) => each.rivals + 1 <= 7).every((each) => each.plan.small)
    && TIER2.filter((each) => each.plan.small).length >= 4,
    TIER2.filter((each) => each.plan.small).map((each) => each.id + ' ' + (each.rivals + 1)).join(' '));
  check('mix extras fit inside the grid', plans.every((each) => each.mix.extra.reduce((sum, item) =>
    sum + item[1], 0) <= each.rivals));
  // the tracks suit the class: fast cars are not on a 650 m club loop, very slow ones not on a
  // long circuit (a PLAN rule of mine, not a game rule)
  const unsuited = plans.flatMap((each) => {
    const kw = each.plan.maxed ? maxedKw(medianCar(each)) : stockKw(medianCar(each));
    return each.venues.filter((id) => (kw >= 200 && LAP_METRES[id] < 1200)
      || (kw < 70 && LAP_METRES[id] > 1900) || (kw < 40 && LAP_METRES[id] > 1000))
      .map((id) => each.id + ':' + id);
  });
  check('tracks suit the class (fast cars not under 1.2 km, slow cars not over 1.9 km)',
    !unsuited.length, unsuited.join(' '));
  // no two events feel the same: pool overlap and venue overlap, pairwise
  const jacc = (left, right) => {
    const set = new Set(left), both = right.filter((item) => set.has(item)).length;
    return both / (new Set([...left, ...right]).size || 1);
  };
  const alike = [];
  for (let i = 0; i < ALL.length; i++) for (let j = i + 1; j < ALL.length; j++) {
    const a = ALL[i], b = ALL[j];
    if (jacc(poolOfRow(a), poolOfRow(b)) > 0.5 && jacc(a.venues, b.venues) > 0.4) {
      alike.push(a.id + '~' + b.id);
    }
    if (a.rep === b.rep && JSON.stringify(a.mix) === JSON.stringify(b.mix) && a.rivals === b.rivals) {
      alike.push(a.id + '=' + b.id + '(same rep, field and mix)');
    }
  }
  check('no two events share more than half their cars AND more than 40 % of their tracks',
    !alike.length, alike.join(' '));
  // the banger lists are what the rule gives, each car reaches its group's window at max levels
  const lists = { 'shed-series': SHED, 'full-fat-banger-series': FULLFAT, 'sleeper-squad': SLEEPER,
    'rust-bucket-world-cup': SLEEPER, 'tuned-to-the-teeth-series': TUNED };
  check('banger lists are the rule\'s (cars at most 4000 pounds, maxed kW/t window)',
    TIER2.filter((each) => lists[each.id]).every((each) => JSON.stringify(each.roadCars)
      === JSON.stringify(lists[each.id])));
  check('cars of a maxed row are in the roster', TIER2.filter((each) => each.roadCars).every(
    (each) => each.roadCars.every((id) => ROSTER.some((car) => car.id === id))));
  // coverage after the plan
  const usedAfter = new Set(ALL.flatMap((each) => each.bands));
  const stillOut = roadClasses.filter((each) => !usedAfter.has(L.bandKeyOf(each)));
  console.log('     road classes still in no circuit event: ' + (stillOut.map((each) =>
    L.bandKeyOf(each).replace('road/', '') + ' ' + each.cars.length).join('; ') || 'none'));
  const dealt = new Set(ALL.flatMap((each) => poolOfRow(each)));
  const classAfter = new Set(ALL.flatMap((each) => each.roadCars ? each.roadCars
    : E.bandClassesOf(each).flatMap((carClass) => carClass.cars)));
  const none = roadCarIds.filter((id) => !classAfter.has(id));
  console.log(`     road cars: in a bracket after the plan ${roadCarIds.length - none.length}/`
    + `${roadCarIds.length}; dealt as a rival ${roadCarIds.filter((id) => dealt.has(id)).length}`);
  console.log('     road cars in no bracket after the plan: ' + none.join(' '));
  const ukAfter = new Set(ALL.flatMap((each) => each.venues));
  console.log('     UK layouts unused after the plan: ' + (UK.filter((id) => !ukAfter.has(id))
    .join(' ') || 'none') + '; used ' + UK.filter((id) => ukAfter.has(id)).length + '/' + UK.length);
  console.log('     world circuits used by the plan: ' + WORLD.filter((id) => ukAfter.has(id)).join(' '));
  // the code gaps, shown
  const folk = E.EVENTS.find((each) => each.id === 'folk-friday');
  console.log('     GAP: folk-friday fitsEvent for its own road cars at stock and at max: '
    + folk.roadCars.map((id) => E.fitsEvent(folk, id, stockLevels(id)) || E.fitsEvent(folk, id,
      MAX)).filter(Boolean).length + ' of ' + folk.roadCars.length + ' fit');
  const cheap = E.EVENTS.find((each) => each.id === 'cheap-hatch-cup');
  console.log('     GAP: a fully maxed Fiester (' + Math.round(maxedKw('fiester-mk7'))
    + ' kW/t) still fits cheap-hatch-cup (pool 51-69 kW/t): ' + E.fitsEvent(cheap, 'fiester-mk7', MAX)
    + '; its class at max is ' + classLabel(racingClassOf('fiester-mk7', MAX)));
  const ranges = (list) => list.length + ' cars, maxed ' + Math.round(Math.min(...list.map(maxedKw)))
    + '-' + Math.round(Math.max(...list.map(maxedKw))) + ' kW/t, stock ' + Math.round(Math.min(...list
      .map(stockKw))) + '-' + Math.round(Math.max(...list.map(stockKw)));
  console.log('     SHED  ' + ranges(SHED) + '\n     FULLFAT ' + ranges(FULLFAT) + '\n     SLEEPER '
    + ranges(SLEEPER) + '\n     TUNED ' + ranges(TUNED));
}

// ---------- the tables --------------------------------------------------------------------------------
const pounds = (value) => '£' + value.toLocaleString('en-GB');
function describe(each) {
  const m = money(each), pool = poolOfRow(each), raw = each.roadCars ? each.roadCars.length
    : E.rawPoolOf(each).length;
  const cars = each.roadCars && !each.plan?.maxed ? each.bands[0].replace('road/', '') + ' (fast 7)'
    : each.plan?.maxed ? 'BANGERS ' + (each.plan.spec ? 'ENG/BODY ' + each.plan.spec.engine[0] + '+' : '')
      : E.bracketWords(each);
  const mins = minutesOf(each);
  const minWords = mins.every((value) => value) ? Math.min(...mins).toFixed(1) + '-'
    + Math.max(...mins).toFixed(1) : '?';
  const dials = dialsOf(each);
  return { each, m, pool: pool.length, raw, cars, minWords, dials,
    laps: each.venues.map((id) => lapsFor(each, id)), grid: gridOf(each) };
}
function table(list) {
  const lines = ['| # | Name | Rep | Cars (pool kept/raw) | Tracks | Rounds x laps | Race (min, bot) | Grid | Drivers | Entry | Win (1st/round, bonus) | Trophy |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|'];
  list.forEach((each, i) => {
    const d = describe(each);
    const rounds = d.laps.every((laps) => laps === d.laps[0]) ? d.laps.length + ' x ' + d.laps[0]
      : d.laps.length + ' x ' + d.laps.join('/');
    lines.push(`| ${i + 1} | ${each.name} | ${each.rep} | ${d.cars.length > 0 ? d.cars : ''} (${d.pool}/${d.raw}) | `
      + `${each.venues.join(', ')} | ${rounds} | ${d.minWords} | ${d.grid} | ${E.mixWords(each.mix)} | `
      + `${pounds(d.m.fee)} | ${pounds(d.m.pay.ladder[0])} / ${pounds(d.m.bonus)} | ${TROPHY[each.id] ?? ""} |`);
  });
  return lines.join('\n');
}
function difficultyTable(list) {
  const lines = ['| Event | Rep | Field | Mean skill | pace | aggression | risk | mistakes | Word |',
    '|---|---|---|---|---|---|---|---|---|'];
  for (const each of list) {
    const d = dialsOf(each);
    lines.push(`| ${each.name} | ${each.rep} | ${each.rivals + 1} | ${d.skill.toFixed(2)} | `
      + `${d.pace.toFixed(2)} | ${d.aggression.toFixed(2)} | ${d.risk.toFixed(2)} | `
      + `${d.mistakes.toFixed(2)} | ${wordOf(d.skill)} |`);
  }
  return lines.join('\n');
}

if (MODE === 'md') {
  console.log('TIER 1\n' + table(TIER1) + '\n\nTIER 2\n' + table(TIER2));
  console.log('\nDIFFICULTY (realish row; existing circuit events at their own rep, then the plan)\n'
    + difficultyTable([...existing, ...TIER1, ...TIER2]));
  console.log('\nEXISTING\n' + table(existing));
  process.exit(0);
}
count();
checks();
console.log('\n=== MONEY, LAPS, GRID, FIELD per planned event');
for (const each of plans) {
  const d = describe(each);
  console.log(`${each.id.padEnd(26)} rep ${String(each.rep).padEnd(4)} grid ${String(d.grid).padEnd(3)} `
    + `pool ${d.pool}/${d.raw} laps ${d.laps.join('/')} min(bot) ${d.minWords} fee ${d.m.fee} `
    + `1st ${d.m.pay.ladder[0]} bonus ${d.m.bonus} skill ${d.dials.skill.toFixed(2)} `
    + `${wordOf(d.dials.skill)} aggr ${d.dials.aggression.toFixed(2)}`);
}
console.log(failed ? `\n${failed} CHECK(S) FAILED` : '\nall checks passed');
process.exit(failed ? 1 : 0);
