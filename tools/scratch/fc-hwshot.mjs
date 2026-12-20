// fc-hwshot.mjs - a screenshot of the highway with a lorry beside the player (?hwlorries=5).
// [ROAD=motorway] [OUT=path.png] [Q="&hwlorries=5"] CHECK_PORT=8196 node tools/scratch/fc-hwshot.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

/** Page side: a fake clock stepped by the script, a frame 100 ms. */
function installFastClock() {
  let clock = 1000, nextId = 1, queue = [];
  performance.now = () => clock;
  Date.now = () => 1.7e12 + clock;
  window.requestAnimationFrame = (callback) => { queue.push({ id: nextId, callback }); return nextId++; };
  window.cancelAnimationFrame = (id) => { queue = queue.filter((entry) => entry.id !== id); };
  window.__rt = { step: (count, ms = 100) => { for (let i = 0; i < count; i++) { clock += ms; const run = queue; queue = []; for (const e of run) e.callback(clock); } } };
}
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const ctx = await browser.newContext({ viewport: process.env.PORTRAIT ? { width: 390, height: 844 } : { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installFastClock);
  await gotoGame(page, `${server.url}/?touch=1&guide=0&rules=0&loadscreen=0&tapgate=0&level=highway&noaudio=1&autopilot=100${process.env.Q || ''}`, 'window.__rt');
  await page.waitForTimeout(300);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(5); });
  await page.evaluate((road) => window.__game.launch('highway', 'hatch-rwd', { ai: 0, traffic: 1, road }), process.env.ROAD || 'motorway');
  await page.waitForTimeout(300);
  let shot = false;
  for (let i = 0; i < 800 && !shot; i++) {
    // (a lorry, either way, near you: 8 m behind to 22 m ahead, within 9 m across)
    const near = await page.evaluate(() => {
      window.__rt.step(3);
      const game = window.__game, you = game.car;
      return game.traffic.list.some((slot) => {
        if (slot.parked || !slot.rig) return false;
        const dx = slot.car.x - you.x, dy = slot.car.y - you.y;
        const ahead = dx * Math.cos(you.heading) + dy * Math.sin(you.heading);
        return ahead > -8 && ahead < 22 && Math.abs(-dx * Math.sin(you.heading) + dy * Math.cos(you.heading)) < 9;
      });
    });
    if (near) {
      await page.evaluate(() => window.__rt.step(1, 16));
      await page.screenshot({ path: process.env.OUT || process.env.TEMP + '/fc-lorry.png' });
      shot = true;
    }
  }
  console.log('shot', shot, 'errors', errors.slice(0, 2).join('|') || 'none');
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
