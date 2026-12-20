// fh-shots.mjs - ?loosesurf pictures at 844x390: a cone flung west onto the Bowling Alley's ice lane and its
// sand, frames at 0.5 s and 4 s of stepped game time, switch off and on.
// OUT=dir node tools/scratch/fh-shots.mjs; B64=1 prints each picture as a base64 line
// ("PNG name data") for a run on the PC, decoded by tools/scratch/fh-unpack.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';
const out = process.env.OUT || 'fhpics';
mkdirSync(out, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const SPOTS = { ice: [100, 520], sand: [100, 408] };
const FRAMES = [60, 480];
for (const [tag, query] of [['off', ''], ['on', '&loosesurf=1']]) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installDeterminism);
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=bowling-alley${query}`);
  await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(launchLevel, ['bowling-alley', { ai: 0 }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(120));
  for (const [ground, [sx, sy]] of Object.entries(SPOTS)) {
    await page.evaluate(([x, y]) => {
      const game = window.__game;
      game.car.x = x - 9; game.car.y = y + 4; game.car.heading = 0; game.car.vx = 0; game.car.vy = 0;
      const list = game.cones.list;
      list.length = 0;
      list.push({ kind: 'cone', mode: 'flat', x, y, hx: x, hy: y, vx: -12, vy: 0, ang: 0, spin: 0,
        down: 1, moved: true, hitCount: 1, rollDist: 0, flipPhase: 0, flipSpeed: 0, wobblePhase: 0,
        wobbleAmp: 0, mass: 2, r: 0.27, _n: 0 });
      game.cones.rebuildGrid();
    }, [sx, sy]);
    let done = 0;
    for (const frame of FRAMES) {
      await page.evaluate((count) => window.__rt.step(count), frame - done);
      done = frame;
      const name = `${ground}-${tag}-${String(frame).padStart(3, '0')}.png`;
      const png = await page.screenshot({ timeout: 180000 });
      if (process.env.B64) console.log('PNG ' + name + ' ' + png.toString('base64'));
      else writeFileSync(`${out}/${name}`, png);
    }
    const spot = await page.evaluate(() => { const c = window.__game.cones.list[0]; return [+c.x.toFixed(1), +c.y.toFixed(1)]; });
    console.log(`${tag} ${ground}: cone from ${sx} at 4 s is at ${spot[0]} (${(sx - spot[0]).toFixed(1)} m)`);
  }
  console.log(`${tag}: page errors ${errors.length || 'none'}`);
  await context.close();
}
await browser.close();
server.stop?.(); await server.close?.();
process.exit(0);
