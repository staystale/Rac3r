// _turinishot.mjs - a 4WD car on Turini's steepest stretch in snow, 844x390 (CHECK_PORT=8178)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); page.on('pageerror', (e) => console.log('ERR', e.message));
  await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&noaudio=1&level=turini&turinigrade=${process.env.GRADE || 0}&car=wrz-awd&ai=0`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.evaluate(() => window.__game.launch('turini', 'wrz-awd', { ai: 0, weather: { mode: 'snow', season: 0, seed: 1 } }));
  await page.waitForTimeout(1500); await page.mouse.click(422, 195); await page.waitForTimeout(3000);
  const info = await page.evaluate(async (atM) => {
    window.__at = atM; const game = window.__game, tw = await import('/src/world/tyrewall.ts'), car = game.car, sub = game.level.subtrack;
    const p = tw.onTrack(sub, +(window.__at), 0, {});
    car.x = p.x; car.y = p.y; car.heading = p.rot; car.vx = car.vy = 0; car.groundInit = false;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
    return { surf: car.surface && car.surface.id };
  }, +(process.env.AT || 760));
  await page.waitForTimeout(4000);
  const after = await page.evaluate(() => { const c = window.__game.car; return { v: Math.hypot(c.vx, c.vy) * 3.6, surf: c.surface && c.surface.id, z: c.z }; });
  console.log(JSON.stringify(info), JSON.stringify(after));
  await page.screenshot({ path: `tools/scratch/turini/turini-g${process.env.GRADE || 1}-at${process.env.AT || 760}-844x390.png` });
  await ctx.close();
} finally { await browser.close(); srv.stop(); }
