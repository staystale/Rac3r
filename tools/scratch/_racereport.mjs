// _racereport.mjs - a real page race with ?report=1&racereport=1 against serve.mjs, then the log read
// by tools/racereport.mjs. RAC3R_REPORT_LOG: the log (its own file, never a live one). LINKQ: more
// switches, a=1,b=1. LEVEL, LAPS, AI, STOP (the RIVALS slider's stop), WAIT (s, the race's limit).
// With FORCEROLL=1 a rival is rolled by hand after 40 s. With LEAVE=1 the race is left (the page closed) after 25 s, to see the partial post.
// node tools/scratch/_racereport.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const LOG = process.env.RAC3R_REPORT_LOG;
if (!LOG) throw new Error('set RAC3R_REPORT_LOG to a file of your own');
const LEVEL = process.env.LEVEL || 'castle-cum';
const LAPS = +(process.env.LAPS || 2);
const AI = +(process.env.AI || 6);
const STOP = +(process.env.STOP || 7);
const WAIT = +(process.env.WAIT || 600);
const extra = (process.env.LINKQ || '').split(',').filter(Boolean).join('&');
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
let failed = 0;
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => { failed++; console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&report=1`
    + `&racereport=1&careerramp=1&rankslider=1&cornerpace=1${extra ? '&' + extra : ''}`);
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(async ([level, laps, count, stop]) => {
    const { mixTune } = await import('/src/menu/rankrow.ts');
    window.__game.launch(level, 'hatch-fwd', { ai: count, laps, diff: 4, aiCars: 'class',
      aiTune: mixTune(4, stop, count) });
  }, [LEVEL, LAPS, AI, STOP]);
  await page.waitForTimeout(1500);
  await page.mouse.click(422, 195);
  await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
      shiftDown: false });
  });
  const began = Date.now();
  let isForced = !process.env.FORCEROLL;
  const isDone = () => page.evaluate(() => window.__game.flow?.state === 'done'
    && window.__game.flowReported === true);
  while (!(await isDone()) && (Date.now() - began) / 1000 < WAIT) {
    await page.waitForTimeout(2000);
    if (!isForced && (Date.now() - began) / 1000 > 40) {
      // (one rival rolled by hand, to see the roll in the report)
      isForced = true;
      await page.evaluate(async () => {
        const { startRoll } = await import('/src/roll.ts');
        startRoll(window.__game.ai[0].car, 1, 12);
      });
    }
    if (process.env.LEAVE && (Date.now() - began) / 1000 > 25) {
      await page.goto('about:blank');
      break;
    }
  }
  console.log('race over after', Math.round((Date.now() - began) / 1000), 's');
  await page.waitForTimeout(4000);
  await context.close();
} finally {
  await browser.close();
  server.stop();
}
const lines = readFileSync(LOG, 'utf8').split('\n').filter(Boolean);
console.log('log lines', lines.length, 'bytes', readFileSync(LOG).length);
spawnSync(process.execPath, ['tools/racereport.mjs', LOG, '--all'], { stdio: 'inherit' });
process.exit(failed ? 1 : 0);
