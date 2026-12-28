// _testlimitrace.mjs - ?testlimits in a real page race: for each limit in LIMITS (all four stats at
// that level) the same field (same deal seed) races until every rival has NEEDED laps, then the page
// is left, which posts what there is to the report log (RAC3R_REPORT_LOG, your own file); the log
// is then printed by tools/racereport.mjs (rank, car, levels E/B/S/D, laps per rival) and the
// rivals' mean lap per limit. LEVEL, AI, NEEDED, LIMITS (3,6,10), WAIT (s a run), STOP (the
// RIVALS slider), SEED, LINKQ (a=1,b=1).
// node tools/scratch/_testlimitrace.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const LOG = process.env.RAC3R_REPORT_LOG;
if (!LOG) throw new Error('set RAC3R_REPORT_LOG to a file of your own');
const LEVEL = process.env.LEVEL || 'castle-cum';
const COUNT = +(process.env.AI || 6);
const NEEDED = +(process.env.NEEDED || 2);
const WAIT = +(process.env.WAIT || 240);
const STOP = +(process.env.STOP || 5);
const SEED = +(process.env.SEED || 4711);
const LIMITS = (process.env.LIMITS || '3,6,10').split(',').map(Number);
const extra = (process.env.LINKQ || '').split(',').filter(Boolean).join('&');
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
let failed = 0;
try {
  for (const limit of LIMITS) {
    const context = await browser.newContext({ viewport: { width: 844, height: 390 },
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', (err) => { failed++; console.log('PAGE ERROR', String(err)); });
    await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&report=1`
      + `&racereport=1&testlimits=1&careerramp=1&rankslider=1&cornerpace=1&flyfields=0`
      + `${extra ? '&' + extra : ''}`);
    await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
    await page.evaluate(async ([level, count, stop, seed, top]) => {
      const { mixTune } = await import('/src/menu/rankrow.ts');
      // (the mix's shuffle seeded: every limit meets the same drivers on the same cars)
      const random = Math.random;
      let state = seed;
      Math.random = () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296;
      const tune = mixTune(4, stop, count);
      Math.random = random;
      window.__game.launch(level, 'hatch-fwd', { ai: count, laps: 6, diff: 4, aiCars: 'class',
        dealSeed: seed, aiTune: tune,
        aiLimits: { engine: top, body: top, suspension: top, drivetrain: top } });
    }, [LEVEL, COUNT, STOP, SEED, limit]);
    await page.waitForTimeout(1500);
    await page.mouse.click(422, 195);
    await page.evaluate(async () => {
      const game = window.__game, auto = await import('/src/ai/autodrive.ts');
      const driver = auto.createAutoDriver(game.level.subtrack);
      game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
        shiftDown: false });
    });
    const began = Date.now();
    const lapsOf = () => page.evaluate(() => (window.__game.flow?.entries || [])
      .filter((entry) => !entry.player).map((entry) => entry.laps.length));
    let counts = [];
    while ((Date.now() - began) / 1000 < WAIT) {
      await page.waitForTimeout(3000);
      counts = await lapsOf();
      if (counts.length && counts.every((each) => each >= NEEDED)) break;
    }
    console.log(`limit ${limit}: ${Math.round((Date.now() - began) / 1000)} s, laps done`,
      counts.join(','));
    await page.goto('about:blank');
    await page.waitForTimeout(2500);
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
const posts = readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line))
  .filter((post) => post.kind === 'results' && post.results.race);
console.log('race posts', posts.length);
for (const post of posts) {
  const drivers = post.results.race.drivers.filter((drv) => drv.id !== 0);
  const laps = drivers.flatMap((drv) => drv.laps.slice(0, NEEDED));
  const mean = laps.reduce((sum, lap) => sum + lap, 0) / Math.max(1, laps.length);
  const levels = drivers.map((drv) => drv.levels ? ['engine', 'body', 'suspension',
    'drivetrain'].map((stat) => drv.levels[stat]).join('/') : 'stock');
  console.log(`limits? ${levels.join(' ')} | rivals' mean lap (first ${NEEDED}): ${mean.toFixed(2)}`
    + ` s over ${laps.length} laps`);
}
spawnSync(process.execPath, ['tools/racereport.mjs', LOG, '--all'], { stdio: 'inherit' });
process.exit(failed ? 1 : 0);
