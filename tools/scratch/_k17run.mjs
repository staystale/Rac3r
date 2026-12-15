// _k17run.mjs - CAR BATCH 17: each new car on a fitting level with its class field: no NaN, no stuck car, the lap time. node tools/scratch/_k17run.mjs <out> [ids]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const [OUT = 'shots/k15', ONLY = ''] = process.argv.slice(2);
const FPS = 60;
const RACE = { engine: 6, body: 6, suspension: 7, drivetrain: 6, quality: 8 };
const FOLK = { engine: 4, body: 5, suspension: 4, drivetrain: 4, quality: 8 };
const mk = (id, car, level, levels) => ({ id, car, level, levels, seconds: 60 });
const RUNS = [
  mk('twingo-road', 'renolt-twingo', 'castle-cum', null),
  mk('s800', 'honder-s800', 'castle-cum', null),
  mk('twingo-r2', 'renolt-twingo', 'sweaty-lamb', RACE),
  mk('fiester-r4', 'fiester-mk7', 'sweaty-lamb', RACE),
  mk('passatt-folk', 'folks-passatt20', 'blightyrx', FOLK),
  mk('porch962', 'porch-962c', 'castle-cum', null),
  mk('madza787', 'madza-787b', 'castle-cum', null),
  mk('ordir10', 'ordi-r10', 'castle-cum', null),
  mk('tundratt', 'toyoter-tundratt', 'sweaty-lamb', null),
  mk('torolocko', 'torro-locko', 'sweaty-lamb', null),
  mk('jondear', 'jondear-8r410', 'sweaty-lamb', null),
  mk('idr', 'folks-idr', 'shelsley-squalls', null),
].filter((entry) => !ONLY || ONLY.split(',').includes(entry.id));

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
