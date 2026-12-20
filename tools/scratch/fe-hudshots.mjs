// fe-hudshots.mjs - ?hudcolours pictures: each HUD scene off and on, at 844x390 and 390x844.
// CHECK_PORT=8198 node tools/scratch/fe-hudshots.mjs <outdir> [scene,...] [WxH,...]
// Scenes: go (the start lights at GO) circuit stage rx tc highway tyres night. Writes <scene>-<WxH>-<off|on>.png.
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const outDir = process.argv[2];
mkdirSync(outDir, { recursive: true });
const ALL = ['go', 'circuit', 'stage', 'rx', 'tc', 'highway', 'tyres', 'night'];
const want = (process.argv[3] || '').split(',').filter(Boolean);
const scenes = want.length ? want : ALL;
const sizes = (process.argv[4] || '844x390,390x844').split(',').map((one) => one.split('x').map(Number));
const TC = '&pc=0&tcmap=1&tcmissions=1&tcmissions2=1&tclicence=1&tcpark=1&parkedsys=1&tcexaminer=1';
// scene -> [query, launch call, s to wait (after the green lights; negative: no lights, from the
// launch), set-up]
const SCENES = {
  go: ['&autopilot=1', ['castle-cum', 'hatch-rwd', { ai: 5 }], 0, null],
  circuit: ['&autopilot=1', ['castle-cum', 'hatch-rwd', { ai: 5 }], 6, null],
  stage: ['&autopilot=1', ['stage-sahara-sandpants', 'rally-4x4', { ai: 3 }], 6, null],
  rx: ['&autopilot=1', ['pembreezyrx', 'rally-4x4', { ai: 3, rx: true }], 6, null],
  tc: [TC + '&hudunits=1', ['testcentre', 'kiya-pickanto', { mission: 'tc5' }], -9, null],
  highway: ['&autopilot=1', ['highway', 'saloon-rwd', { traffic: 0.6 }], -6, null],
  tyres: ['&autopilot=1', ['castle-cum', 'hatch-rwd', { ai: 3 }], 6, 'tyres'],
  night: ['&autopilot=1&night=0.8', ['castle-cum', 'hatch-rwd', { ai: 3 }], 6, 'lights'],
};
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const scene of scenes) for (const [width, height] of sizes) for (const mode of ['off', 'on']) {
  const [query, launchArgs, waitS, setup] = SCENES[scene];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${scene} ${width}x${height} ${mode}: ${err}`));
  await page.goto(`${srv.url}/?touch=1&guide=0&rules=0&menu=0${query}${mode === 'on' ? '&hudcolours=1' : ''}`);
  await page.waitForFunction('window.__game', null, { timeout: 40000 });
  await page.waitForTimeout(800);
  await page.touchscreen.tap(width / 2, height / 2);
  await page.waitForTimeout(500);
  await page.evaluate(([args]) => {
    const root = document.querySelector('#menu');
    if (root) { root.className = 'gone'; root.innerHTML = ''; }
    window.__game.launch(...args);
  }, [launchArgs]);
  // wait for the green (GO shows 1.2 s of sim time), then waitS s of wall time of racing
  // (a stale green from the lab level the page opened on is not this race's: wait for its reds first)
  if (waitS >= 0) await page.waitForFunction(() => { const start = window.__game.start;
    return start && start.on && !start.green; }, null, { polling: 25, timeout: 30000 }).catch(() => {});
  if (waitS >= 0) await page.waitForFunction(() => { const start = window.__game.start; return start && start.green; },
    null, { polling: 25, timeout: 60000 }).catch(() => console.log(`${scene} ${width}x${height}: no green`));
  await page.waitForTimeout(Math.abs(waitS) * 1000);
  if (setup) await page.evaluate((kind) => {
    const car = window.__game.car;
    if (kind === 'lights') car.lightsOn = true;
    if (kind === 'tyres') {
      // front left cold, front right in range, rear left hot, rear right over (tyre order 0..3)
      const fixed = [42, 88, 128, 150];
      fixed.forEach((value, i) => Object.defineProperty(car.tyreT, i,
        { get: () => value, set: () => {}, configurable: true }));
    }
  }, setup);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${outDir}/${scene}-${width}x${height}-${mode}.png` });
  console.log(`${scene} ${width}x${height} ${mode} ${new Date().toISOString().slice(11, 19)}`);
  await context.close();
}
await browser.close();
srv.stop();
console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
process.exit(errors.length ? 1 : 0);
