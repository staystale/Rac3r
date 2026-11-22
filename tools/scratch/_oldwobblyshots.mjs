// _oldwobblyshots.mjs - OLD WOBBLY in the live game at phone size (scratch): the rolling start with
// the field, the whole bowl, four spots round the lap with the car parked on it, and the pit -
// with the darkness, the page errors and what the level holds. Written to OUT (default
// shots/oldwobbly), each name ending in NAME (day / night: RAC3R_QUERY night=0.8).
// node tools/scratch/_oldwobblyshots.mjs   (env VIEW, ZOOM, OUT, NAME, RAC3R_QUERY; CHECK_PORT)
import fs from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const ZOOM = +(process.env.ZOOM || 0.6), NAME = process.env.NAME || 'day';
const OUT = process.env.OUT || 'shots/oldwobbly';
const QUERY = ['oldwobbly=1', process.env.RAC3R_QUERY].filter(Boolean).join('&');
fs.mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const [viewW, viewH] = (process.env.VIEW || '844x390').split('x').map(Number);
  const tag = `${viewW}x${viewH}`;
  const context = await browser.newContext({ viewport: { width: viewW, height: viewH } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1&level=oldwobbly&${QUERY}`);
  await page.mouse.click(viewW / 2, viewH / 2);
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__game.launch('oldwobbly', window.__game.car.spec.id,
    { ai: 5, laps: 3 }));
  await page.waitForTimeout(2500);
  const info = await page.evaluate(async () => {
    const game = window.__game, lv = game.level, { DAYLIGHT } = await import('/src/world/daylight.ts');
    return { lap: +lv.subtrack.totalDist.toFixed(1), props: lv.props.length, cones: lv.cones.length,
      darkness: +DAYLIGHT.darkness.toFixed(2), ai: game.ai.length, rolling: !!lv.rollingStart };
  });
  console.log(JSON.stringify(info));
  const shoot = (name) => page.screenshot({ path: `${OUT}/oldwobbly-${name}-${NAME}-${tag}.png` });
  await page.evaluate(() => window.__game.renderer.debugZoom(0.4));
  await page.waitForTimeout(600);
  await shoot('start');
  if (NAME === 'day') {
    const url = await page.evaluate(() => window.__game.renderer.thumbnail(1600).toDataURL());
    fs.writeFileSync(`${OUT}/oldwobbly-overview-day.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  // the field racing: 6 s on, the camera on the player (the demo driver)
  await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
      shiftDown: false });
  });
  await page.waitForTimeout(6000);
  await page.evaluate((zoom) => window.__game.renderer.debugZoom(zoom), ZOOM);
  await page.waitForTimeout(500);
  await shoot('racing');
  const park = (x, y, heading) => page.evaluate(async ([px, py, ph]) => {
    const game = window.__game, { reset } = await import('/src/vehicle.ts');
    reset(game.car, px, py, ph);
    game.input.update = () => ({ throttle: 0, brake: 1, steer: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
  }, [x, y, heading]);
  await park(0, 0, 0);
  await page.evaluate(() => window.__game.renderer.debugZoom(0.1));
  await page.waitForTimeout(3500);
  await shoot('bowl');
  // the twin towers behind the north stands
  await park(0, -100, 0);
  await page.evaluate(() => window.__game.renderer.debugZoom(0.3));
  await page.waitForTimeout(1500);
  await shoot('towers');
  for (const dist of [0, 140, 277, 415]) {
    const spot = await page.evaluate((where) => {
      const sub = window.__game.level.subtrack;
      let best = sub.pts[0];
      for (const point of sub.pts) if (point.dist <= where) best = point;
      return [best.x, best.y, best.heading];
    }, dist);
    await park(...spot);
    await page.evaluate((zoom) => window.__game.renderer.debugZoom(zoom), ZOOM);
    await page.waitForTimeout(900);
    await shoot(`at${dist}`);
  }
  await park(-62, 5, Math.PI / 2);
  await page.waitForTimeout(900);
  await shoot('pit');
  console.log(errors.length ? `ERRORS ${errors.slice(0, 5).join(' | ')}` : 'errors none');
} finally {
  await browser.close();
  server.stop();
}
