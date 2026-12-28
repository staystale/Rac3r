// _n30shots.mjs - the two ?grassovals levels photographed (scratch): node tools/scratch/_n30shots.mjs
// <level> "<name>=<x>,<y>,<headingDeg>,<zoom>;..." (env VIEW 844x390, OUT, TIME hour, RACE=1: a
// 12-car race, a shot while the cars throw dirt, SETTLE_MS). Written to OUT.
import fs from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const [level, spec = ''] = process.argv.slice(2);
const OUT = process.env.OUT || 'shots/n30';
fs.mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const [viewW, viewH] = (process.env.VIEW || '844x390').split('x').map(Number);
  const tag = `${viewW}x${viewH}${process.env.TAG || ''}`;
  const context = await browser.newContext({ viewport: { width: viewW, height: viewH } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1&grassovals=1&level=${level}${process.env.QUERY || ''}`);
  await page.mouse.click(viewW / 2, viewH / 2);
  await page.waitForTimeout(1500);
  // SEASON=2: summer (the clock's season, so the trees are in leaf)
  if (process.env.SEASON) await page.evaluate(async (season) => {
    const { CLOCK } = await import('/src/world/clock.ts');
    CLOCK.globalS = season * 7 * 86400 + 10 * 3600;
  }, +process.env.SEASON);
  const time = process.env.TIME ? +process.env.TIME : undefined;
  const aiCount = process.env.RACE ? 11 : 0;
  await page.evaluate(([lv, hour, ai]) => window.__game.launch(lv, window.__game.car.spec.id,
    { ai, laps: 5, ...(hour === undefined ? {} : { time: hour }) }), [level, time, aiCount]);
  await page.waitForTimeout(+(process.env.SETTLE_MS || 9000));
  const info = await page.evaluate(async () => {
    const game = window.__game, lv = game.level, { DAYLIGHT } = await import('/src/world/daylight.ts');
    return { lap: +lv.subtrack.totalDist.toFixed(1), props: lv.props.length, cones: lv.cones.length,
      bays: (lv.bays || []).length, patches: (lv.patches || []).length,
      darkness: +DAYLIGHT.darkness.toFixed(2), bounds: lv.bounds };
  });
  console.log(JSON.stringify(info));
  const shoot = (name) => page.screenshot({ path: `${OUT}/${level}-${name}-${tag}.png` });
  const thumb = await page.evaluate(() => window.__game.renderer.thumbnail(1600).toDataURL());
  fs.writeFileSync(`${OUT}/${level}-overview.png`, Buffer.from(thumb.split(',')[1], 'base64'));
  const zoomRace = +(process.env.ZOOM || 0.55);
  if (process.env.RACE) {
    await page.evaluate(async () => {
      const game = window.__game, auto = await import('/src/ai/autodrive.ts');
      const driver = auto.createAutoDriver(game.level.subtrack);
      game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false,
        shiftDown: false });
    });
    await page.evaluate((zm) => window.__game.renderer.debugZoom(zm), zoomRace);
    // PLACE=1: after the first wait the player is put on the road 14 m behind the leading AI car,
    // moving as it does, and drives on with the field round it
    if (process.env.PLACE) await page.waitForTimeout(+(process.env.WAIT1 || 8000));
    if (process.env.PLACE) await page.evaluate(async () => {
      const game = window.__game, { reset } = await import('/src/vehicle.ts');
      const lead = game.ai.reduce((best, entry) => (entry.car.x > best.car.x ? entry : best));
      const sub = game.level.subtrack, wall = await import('/src/world/tyrewall.ts');
      const where = wall.querySubtrack(sub, lead.car.x, lead.car.y), onTrack = wall.onTrack;
      const spot = onTrack(sub, (where.trackDist - 14 + sub.totalDist) % sub.totalDist, 0, {});
      reset(game.car, spot.x, spot.y, spot.rot);
      Object.assign(game.car, { vx: lead.car.vx, vy: lead.car.vy });
    });
    for (const [i, wait] of [process.env.PLACE ? 1500 : +(process.env.WAIT1 || 8000), 4000].entries()) {
      await page.waitForTimeout(wait);
      await shoot(`race-${i}`);
    }
  } else {
    for (const part of spec.split(';').filter(Boolean)) {
      const [name, args] = part.split('=');
      const [x, y, deg, zoom] = args.split(',').map(Number);
      await page.evaluate(async ([px, py, heading]) => {
        const game = window.__game, { reset } = await import('/src/vehicle.ts');
        game.car.crossing = -1;
        reset(game.car, px, py, heading);
        game.input.update = () => ({ throttle: 0, brake: 1, steer: 0, handbrake: 0, reverse: 0,
          shiftUp: false, shiftDown: false });
      }, [x, y, deg * Math.PI / 180]);
      await page.evaluate((zm) => window.__game.renderer.debugZoom(zm), zoom);
      await page.waitForTimeout(+(process.env.WAITSHOT || 1200));
      await shoot(name);
    }
  }
  console.log(errors.length ? `ERRORS ${errors.slice(0, 5).join(' | ')}` : 'errors none');
} finally {
  await browser.close();
  server.stop();
}
