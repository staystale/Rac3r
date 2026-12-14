// _k15run.mjs - CAR BATCH 15: each race row racing with AI (the class's own field), photographed at
// 844x390 and 390x844 and read back: no NaN on any car, no stuck car, the player's lap or stage
// time. The player drives on ?autopilot. A race row runs at its race levels.
// node tools/scratch/_k15run.mjs <out folder> [run ids, comma]   (the switches: NAME=1 and
// RAC3R_QUERY, as tools/newcar.mjs)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const [OUT = 'shots/k15', ONLY = ''] = process.argv.slice(2);
const FPS = 60;
const GT3 = { engine: 8, body: 8, suspension: 8, drivetrain: 8, quality: 8 };
const BTCC = { engine: 7, body: 8, suspension: 8, drivetrain: 8, quality: 8 };
const GROUPB = { engine: 8, body: 8, suspension: 8, drivetrain: 8, quality: 8 };
const MAXI = BTCC;
const S1600 = { engine: 6, body: 7, suspension: 7, drivetrain: 7, quality: 8 };
const lap = (id, car, levels) => ({ id, car, level: 'thruston', levels, seconds: 150 });
const stage = (id, car, levels) => ({ id, car, level: 'stage-sahara-sandpants', levels,
  seconds: 240 });
const rx = (id, car, levels) => ({ id, car, level: 'knobhill', opts: { rx: true }, levels,
  seconds: 90 });
const RUNS = [
  lap('gtarr-gt3', 'nissun-gtarr', GT3), lap('huracan-gt3', 'lambo-awd', GT3),
  lap('vantage-gt3', 'aston-vantage', GT3), lap('ref-porch', 'porch-gt3r'),
  lap('ref-m4gt3', 'bmv-m4gt3'),
  lap('astra-btcc', 'ashtray-j', BTCC), lap('i30n-btcc', 'hiyundai-i30n', BTCC),
  lap('ref-civvic', 'civvic-btcc'), lap('ref-corolla', 'toyoter-corolla'),
  stage('rs200-gb', 'fjord-rs200', GROUPB), stage('cinq-maxi', 'renolt-cinqt2', MAXI),
  stage('ref-kwattro', 'rally-4x4'), stage('ref-037', 'lunchia-037', MAXI),
  stage('ref-manta', 'vaxhaul-manta400', MAXI),
  rx('corsa-s1600', 'coarsa-c', S1600), rx('ref-kalina', 'larder-kalina', S1600),
  rx('ref-puntos', 'fyat-puntos16', S1600), rx('ref-c2s16', 'citrone-c2s16', S1600),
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
  await page.evaluate(launchLevel, [run.level, { car: run.car, ai: 5, aiCars: 'class', levels: run.levels, ...run.opts }]);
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
