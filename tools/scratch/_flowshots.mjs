// _flowshots.mjs - ?flowtraffic: the real game at game zoom, a motorway race VS 5 AI in traffic,
// the camera on a racer (window.__game camera follows the player: the player put on the racer's
// spot each frame would change the race - so the photos follow the player, autopilot, and print
// where each racer is against the traffic). Frames every SHOT_S s, 844x390 and 390x844.
// node tools/scratch/_flowshots.mjs tag   (RAC3R_QUERY flowtraffic=1)
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const tag = process.argv[2] || 'on', SHOT_S = +(process.env.SHOT_S || 2), COUNT = +(process.env.COUNT || 8);
const server = await startServer();
const browser = await launchBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&guide=0&rules=0&menu=1&autopilot=1${extraQuery()}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    window.__game.menu.hide();
    window.__game.launch('highway', 'hatch-rwd', { ai: 5, traffic: 1.5, road: 'motorway' });
  });
  await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld, null,
    { timeout: 60000 });
  await page.waitForTimeout(+(process.env.WAIT_MS || 20000));
  for (let i = 0; i < COUNT; i++) {
    const info = await page.evaluate(() => {
      const game = window.__game, me = game.car;
      return game.ai.map((entry) => {
        const car = entry.car, st = entry.drv.state;
        return `${Math.round(Math.hypot(car.x - me.x, car.y - me.y))}m ${Math.round(Math.hypot(car.vx,
          car.vy) * 3.6)}kmh ${st.followWhy || '-'} lat ${(st.laneLat + st.dodge).toFixed(1)}`;
      }).join(' | ') + ` || me ${Math.round(Math.hypot(me.vx, me.vy) * 3.6)}kmh`;
    });
    console.log(`${i}: ${info}`);
    await page.screenshot({ path: `tools/scratch/_flow-${tag}-${i}-844.png` });
    if (i % 4 === 0) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: `tools/scratch/_flow-${tag}-${i}-390.png` });
      await page.setViewportSize({ width: 844, height: 390 });
    }
    await page.waitForTimeout(SHOT_S * 1000);
  }
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'errors none');
} finally {
  await browser.close();
  server.stop();
}
