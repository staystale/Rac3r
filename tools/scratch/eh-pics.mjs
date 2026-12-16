// eh-pics.mjs - PICTURES OF THE RULES (?tcrules, worker EH): the four scripted scenes of eh-stage.mjs
// run live in the real game at 844x390 (and 390x844 with 'tall'); a picture while car A waits at its
// line and one after it has gone. Prints "PNG name base64" lines (for a run on the second PC) and
// the numbers. node tools/scratch/eh-pics.mjs <outdir> [print=1] [scenes] [size=wide|tall|frames]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
const out = process.argv[2], print = process.argv[3] === '1';
const SCENES = (process.argv[4] || 'round,right,side,slip').split(','), SIZE = process.argv[5] || 'wide';
mkdirSync(out, { recursive: true });
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
// where the player's car stands, off the roads, so the camera has the junction in view
const STAND = { round: [-22, -7], right: [-108, 7], side: [77, 69.5], slip: [232, -112] };
const BASE = '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&tcrules=1&level=testcentre';
const size = SIZE === 'tall' ? [390, 844] : [844, 390];
for (const name of SCENES) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => { errors.push(err.message); console.log('PAGEERROR', err.message); });
  await page.goto(srv.url + BASE);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(size[0] / 2, size[1] / 2);
  await page.waitForTimeout(2000);
  await page.evaluate(async ([scene, stand]) => {
    const game = window.__game;
    const { findRoute, buildRoute } = await import('/src/ai/roadRoute.ts');
    const { nearestNode } = await import('/src/ai/roadGraph.ts');
    const { reset } = await import('/src/vehicle.ts');
    const { stage } = await import('/tools/scratch/eh-stage.mjs');
    const car = game.car;
    car.x = stand[0]; car.y = stand[1]; car.vx = car.vy = 0; car.heading = 0;
    game.renderer.snap(car);
    // (the picture's framing only: zoomed out so both cars and the junction are in view)
    if (game.renderer.debugZoom) game.renderer.debugZoom(0.62);
    const { world, A, B, at } = stage({ findRoute, buildRoute, nearestNode, reset }, game.traffic, game.level, scene);
    const log = { holdS: 0, held: false, went: false, minGap: 99, aDone: false };
    window.__eh = log;
    const clockAt = world.clock;
    const timer = setInterval(() => {
      const gap = Math.hypot(A.car.x - B.car.x, A.car.y - B.car.y);
      log.minGap = Math.min(log.minGap, gap);
      if (A.holding) { log.holdS += 0.05; log.held = true; if (gap < 18) log.nearS = (log.nearS || 0) + 0.05; }
      if (log.held && !A.holding && !log.went) { log.went = true; log.wentAt = world.clock - clockAt; }
      log.a = [A.car.x, A.car.y]; log.b = [B.car.x, B.car.y]; log.t = world.clock - clockAt;
    }, 50);
    window.__ehStop = () => clearInterval(timer);
  }, [name, STAND[name]]);
  const shoot = async (tag) => {
    const path = `${out}/${name}-${size[0]}x${size[1]}-${tag}.png`;
    await page.screenshot({ path });
    if (print) console.log('PNG', `${name}-${size[0]}x${size[1]}-${tag}`, readFileSync(path).toString('base64'));
  };
  try {
    await page.waitForFunction(`(window.__eh.nearS || 0) > ${name === 'slip' ? 0.2 : 0.5}`, null, { timeout: 25000 });
    await shoot('wait');
    await page.waitForFunction('window.__eh.went', null, { timeout: 25000 });
    await page.waitForTimeout(500);
    await shoot('gone');
  } catch (err) { console.log('NOSHOT', name, String(err.message).slice(0, 80)); await shoot('nohold'); }
  console.log('scene', name, JSON.stringify(await page.evaluate(() => window.__eh)), 'page errors', errors.length);
  await ctx.close();
}
await browser.close();
srv.stop();
process.exit(0);
