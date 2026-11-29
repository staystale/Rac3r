// _freezeshots.mjs - ?nanguard's look change (worker F, 11-29): the climbing highway (?hillgrade)
// and the ground beside it, with and without ?nanguard (the hill climbs' hillside past the road
// lookup's reach, where the grade alone gave NaN), at the game's zoom: the car driven 25 s, then
// stood OFF_M m past the road's edge, the camera snapped to it.
// CHECK_PORT=8096 SIZES=440x738,844x390 OUT=dir OFF_M=12 [SWITCH=hillflat]
//   node tools/scratch/_freezeshots.mjs   (SWITCH: the switch shot off and on; nanguard by default)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const SIZES = (process.env.SIZES || '440x738,844x390').split(',');
const OUT = process.env.OUT || '.';
const OFF_M = +(process.env.OFF_M || 12), SWITCH = process.env.SWITCH || 'nanguard';
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
for (const size of SIZES) for (const guard of [false, true]) {
  const [W, H] = size.split('x').map(Number);
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(`${srv.url}/?seed=3&hillgrade=1${guard ? `&${SWITCH}=1` : ''}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 30000 });
  await page.mouse.click(W / 2, H / 2);
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    window.__game.launch('highway', 'hatch-rwd', { traffic: 0 });
    window.__game.setAutopilot(true);
  });
  await page.waitForTimeout(25000);
  const where = await page.evaluate(async (offM) => {
    const game = window.__game, level = game.level, road = await import('/src/highway.ts');
    const terrain = await import('/src/world/terrain.ts');
    game.setAutopilot(false);
    const dist = level._hw.q.s, off = level.subtrack.width / 2 + offM;
    const pose = road.roadPose(level, dist, -off);
    game.car.x = pose.x;
    game.car.y = pose.y;
    game.car.heading = pose.h;
    game.car.vx = 0;
    game.car.vy = 0;
    game.car._p = null;
    game.renderer.snap(game.car);
    return { height: terrain.heightAt(pose.x, pose.y),
      farHeight: terrain.heightAt(pose.x + Math.sin(pose.h) * 30, pose.y - Math.cos(pose.h) * 30) };
  }, OFF_M);
  await page.waitForTimeout(1500);
  const file = `${OUT}/hillground-${SWITCH}-${guard ? 'on' : 'off'}-${size}.png`;
  await page.screenshot({ path: file });
  console.log(size, `${SWITCH} ${guard ? 'on ' : 'off'}`, JSON.stringify(where), 'errors',
    errors.length, errors.slice(0, 2).join(' | ').slice(0, 300), file);
  await ctx.close();
}
await browser.close();
process.exit(0);
