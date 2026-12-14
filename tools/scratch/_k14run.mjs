// _k14run.mjs - CAR BATCH 14: each new car racing with AI (the class's own field), photographed at
// 844x390 and 390x844 and read back: no NaN on any car, no stuck car, the player's lap or stage
// time. The player drives on ?autopilot. A race row runs at its race levels.
// node tools/scratch/_k14run.mjs <out folder> [run ids, comma]   (the switches: NAME=1 and
// RAC3R_QUERY, as tools/newcar.mjs)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const [OUT = 'shots/k14', ONLY = ''] = process.argv.slice(2);
const FPS = 60;
const RALLY = { manta: { engine: 7, body: 8, suspension: 8, drivetrain: 8, quality: 8 },
  p206: { engine: 6, body: 7, suspension: 7, drivetrain: 7, quality: 8 },
  xsara: { engine: 7, body: 7, suspension: 8, drivetrain: 7, quality: 8 },
  polo: { engine: 8, body: 8, suspension: 8, drivetrain: 8, quality: 8 } };
const RUNS = [
  { id: 'pickanto', car: 'kiya-pickanto', level: 'thruston', seconds: 60 },
  { id: 'tiposw', car: 'fyat-tiposw', level: 'thruston', seconds: 60 },
  { id: 'aye3', car: 'ordi-aye3', level: 'thruston', seconds: 60 },
  { id: 'rs2', car: 'ordi-arrs2avant', level: 'thruston', seconds: 60 },
  { id: 'manta400', car: 'vaxhaul-manta400', level: 'thruston', seconds: 60 },
  { id: 'pug206', car: 'pugoat-206', level: 'thruston', seconds: 60 },
  { id: 'xsarah', car: 'citrone-xsarah', level: 'thruston', seconds: 60 },
  { id: 'pollo', car: 'pollo-6r', level: 'thruston', seconds: 60 },
  { id: 'manta400-gb', car: 'vaxhaul-manta400', level: 'stage-sahara-sandpants', levels: RALLY.manta,
    seconds: 70 },
  { id: 'pug206-s1600', car: 'pugoat-206', level: 'stage-sahara-sandpants', levels: RALLY.p206,
    seconds: 70 },
  { id: 'xsarah-kit', car: 'citrone-xsarah', level: 'stage-sahara-sandpants', levels: RALLY.xsara,
    seconds: 70 },
  { id: 'pollo-rx', car: 'pollo-6r', level: 'knobhill', opts: { rx: true }, levels: RALLY.polo,
    seconds: 60 },
  // the same stage and race with the cars already in the roster at their race levels
  { id: 'ref-swiff', car: 'swiff-s1600', level: 'stage-sahara-sandpants', levels: RALLY.p206,
    seconds: 70 },
  { id: 'ref-ds3rx', car: 'citrone-ds3rx', level: 'knobhill', opts: { rx: true },
    levels: RALLY.polo, seconds: 60 },
].filter((run) => !ONLY || ONLY.split(',').includes(run.id));

/** Page side: every racing car's pose and speed, and whether each number is finite. */
function readCars() {
  const game = window.__game;
  const speedOf = (car) => Math.hypot(car.vx, car.vy) * 3.6;
  const finite = (car) => [car.x, car.y, car.vx, car.vy, car.heading, car.rpm, car.delta]
    .every(Number.isFinite);
  const cars = [{ who: 'player', car: game.car }, ...game.ai.map((entry, index) => ({
    who: 'ai' + index + ':' + String(entry.car.spec.id), car: entry.car }))];
  return {
    cars: cars.map((entry) => ({ who: entry.who, x: entry.car.x, y: entry.car.y,
      kph: speedOf(entry.car), ok: finite(entry.car), gear: entry.car.gear })),
    lap: game.lap ? game.lap.lap : null, lapTime: game.lap ? game.lap.lapTime : null,
    bestTime: game.lap ? game.lap.bestTime : null, raceT: game.race ? game.race.t : null,
    level: game.level ? game.level.id : null, name: game.car.spec.name,
    levels: game.car.levels || null,
  };
}

/**
 * One run at one phone size: launch, step in 5 s, photograph at the marks, read the cars.
 * @param {object} browser the browser
 * @param {string} base the server's URL
 * @param {object} run the run
 * @param {number[]} view [width, height]
 * @param {boolean} full whether to read the whole run (else the first marks only)
 * @returns {Promise<object>} the report
 */
async function shoot(browser, base, run, [width, height], full) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${base}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1`
    + `&level=${run.level}&autopilot=1${extraQuery()}`, 'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((seed) => window.__rt.seed(seed), 1);
  await page.evaluate(launchLevel, [run.level, { car: run.car, ai: 5, levels: run.levels, ...run.opts }]);
  await page.waitForTimeout(SETTLE_MS);
  const marks = full ? [20, 45] : [20];
  const reads = [];
  let nowS = 0;
  for (let at = 5; at <= (full ? run.seconds : 20); at += 1) {
    await page.evaluate((frames) => window.__rt.step(frames), FPS);
    nowS = at;
    if (at % 5 === 0 || marks.includes(at)) reads.push({ at, ...(await page.evaluate(readCars)) });
    if (marks.includes(at)) {
      await page.screenshot({ path: `${OUT}/race-${run.id}-${width}x${height}-${at}s.png` });
    }
  }
  await context.close();
  return { errors, reads, nowS };
}

/**
 * Summarise one run's reads: NaN, stuck cars, the player's speed and lap or stage time.
 * @param {object} run the run
 * @param {object[]} reads the readings
 * @returns {string} one report line
 */
function summarise(run, reads) {
  const bad = new Set();
  const stuck = new Set();
  for (const read of reads) {
    for (const car of read.cars) if (!car.ok) bad.add(car.who);
  }
  const later = reads.filter((read) => read.at >= 20);
  const names = reads[reads.length - 1].cars.map((car) => car.who);
  for (const who of names) {
    const slow = later.filter((read) => (read.cars.find((car) => car.who === who)?.kph ?? 99) < 3);
    if (slow.length >= 3) stuck.add(who);
  }
  const last = reads[reads.length - 1];
  const player = reads.map((read) => read.cars[0].kph);
  const top = Math.max(...player);
  return `${run.id}: ${last.name} on ${last.level} ${JSON.stringify(last.levels)} | NaN: `
    + `${bad.size ? [...bad].join(',') : 'none'} | stuck: ${stuck.size ? [...stuck].join(',') : 'none'}`
    + ` | player top ${top.toFixed(0)} km/h, lap ${last.lap}, lapTime ${last.lapTime}, `
    + `best ${last.bestTime}, raceT ${last.raceT} | field ${names.map((who) => who.split(':')[1] ?? '')
      .join(',')}`;
}

mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
let failed = false;
try {
  for (const run of RUNS) {
    const wide = await shoot(browser, server.url, run, [844, 390], true);
    const tall = await shoot(browser, server.url, run, [390, 844], false);
    console.log(summarise(run, wide.reads));
    const errors = [...wide.errors, ...tall.errors];
    if (errors.length) {
      failed = true;
      console.log(`  PAGE ERRORS: ${errors.slice(0, 3).join(' | ')}`);
    }
  }
} finally {
  await browser.close();
  server.stop();
}
process.exit(failed ? 1 : 0);
