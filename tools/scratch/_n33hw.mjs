// _n33hw.mjs - the endless road's bridges in four states: the autopilot drives to a bridge, pictures
// as it nears, under it (stopped), 30 m past it, and (car set on the approach and driven by W) on the deck.
// STATES=nr ROAD=motorway SCENERY=countryside WANT=rail|tunnel OUT=dir W=440 H=746 DPR=3 GPU=1 LINKSTR=...
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const E = process.env, OUT = E.OUT || 'n33hw';
const W = +(E.W || 440), H = +(E.H || 746), DPR = +(E.DPR || 3);
const ROAD = E.ROAD || 'motorway', SCENERY = E.SCENERY || 'countryside';
const STATES = (E.STATES || 'dd,nr').split(',');
const WX = { dd: '', dr: '&rain=0.6', nd: '&night=1', nr: '&night=1&rain=0.6', nh: '&night=1&rain=1' };
const link = E.LINKSTR ? '&' + E.LINKSTR.replace(/,/g, '&') : '';
mkdirSync(OUT, { recursive: true });
if (E.MYPORT) process.env.CHECK_PORT = E.MYPORT;
const args = E.GPU ? ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--mute-audio', '--disable-gpu'];
const server = await startServer();
const browser = await launchBrowser({ args });
try {
  for (const st of STATES) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&autopilot=1${WX[st]}${link}`);
    await page.waitForTimeout(800);
    await page.evaluate(([road, scenery]) => window.__game.launch('highway', 'hatch-rwd', { ai: 0, road, scenery, traffic: 0 }), [ROAD, SCENERY]);
    await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld, null, { timeout: 120000 }).catch(() => {});
    await page.evaluate(() => window.__game.setAutopilot && window.__game.setAutopilot(true));
    const shot = (name) => page.screenshot({ path: `${OUT}/hw-${ROAD}-${st}-${name}.png` });
    let way = null, near = false;
    for (let waited = 0; waited < 300 && !way; waited += 0.25) {
      const r = await page.evaluate((want) => {
        const game = window.__game, car = game.car;
        for (const [index, item] of (game.level.crossings || []).entries()) {
          if (!item.length || (want === 'rail' && !item.ballast) || (want === 'tunnel' && item.kind !== 'tunnel')) continue;
          const mx = item.ax + item.dirX * item.length / 2, my = item.ay + item.dirY * item.length / 2, gap = Math.hypot(mx - car.x, my - car.y);
          if ((mx - car.x) * car.vx + (my - car.y) * car.vy > 0 && gap < 400) return { index, gap, item: { ...item, walls: undefined } };
        }
        return null;
      }, E.WANT || '');
      if (r) { way = r.item; break; }
      await page.waitForTimeout(250);
      // (the road is driven fast: the car is carried 150 m on along its heading each second)
      if (waited % 1 === 0) await page.evaluate(() => { const c = window.__game.car; c.x += Math.cos(c.heading) * 150; c.y += Math.sin(c.heading) * 150; });
      if (Math.round(waited * 4) % 120 === 0) console.log(st, 'driving', await page.evaluate(() => { const c = window.__game.car; return [Math.round(c.x), Math.round(c.y), Math.round(Math.hypot(c.vx, c.vy) * 3.6), (window.__game.level.crossings || []).length].join(' '); }));
    }
    if (!way) { console.log(st, 'no bridge reached'); await ctx.close(); continue; }
    // (set 60 m short of it on the road, running at 25 m/s)
    await page.evaluate((item) => { const car = window.__game.car, mx = item.ax + item.dirX * item.length / 2, my = item.ay + item.dirY * item.length / 2, ux = Math.cos(car.heading), uy = Math.sin(car.heading); car.x = mx - ux * 60; car.y = my - uy * 60; car.vx = ux * 25; car.vy = uy * 25; car._p = null; }, way);
    await page.waitForTimeout(300);
    await shot('1-near');
    await page.waitForTimeout(700); await shot('2-passing');
    await page.waitForTimeout(700); await shot('3-passing');
    // stopped right under it
    await page.evaluate((item) => {
      const game = window.__game, car = game.car, mx = item.ax + item.dirX * item.length / 2, my = item.ay + item.dirY * item.length / 2;
      game.setAutopilot(false);
      const ux = Math.cos(car.heading), uy = Math.sin(car.heading);
      car.x = mx; car.y = my; car.vx = 0; car.vy = 0; car.yawRate = 0; car._p = null;
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false });
    }, way);
    await page.waitForTimeout(1500); await shot('4-under-stopped');
    await page.evaluate(() => { const c = window.__game.car; c.x += Math.cos(c.heading) * 30; c.y += Math.sin(c.heading) * 30; });
    await page.waitForTimeout(1200); await shot('5-past-stopped');
    await page.evaluate((item) => {
      const game = window.__game, car = game.car, mid = (item.minAcross + item.maxAcross) / 2;
      car.x = item.ax - item.dirX * 20 - item.dirY * mid; car.y = item.ay - item.dirY * 20 + item.dirX * mid;
      car.heading = Math.atan2(item.dirY, item.dirX); car.vx = item.dirX * 8; car.vy = item.dirY * 8; car.crossing = -1;
      car.yawRate = 0; car.delta = 0; car.crossX = car.x; car.crossY = car.y;
      delete game.input.update;
    }, way);
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(2300); await shot('6-on-deck');
    await page.waitForTimeout(1200); await shot('7-after-deck');
    await page.keyboard.up('KeyW');
    console.log(st, 'bridge', way.kind, Math.round(way.length), 'errors', errors.length ? errors[0] : 'none');
    await ctx.close();
  }
} finally { await browser.close(); server.stop(); }
