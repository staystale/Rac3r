// _safariford.mjs - A REAL SAFARI FORD DRIVE (?safari&safariford&watersplash): the demo driver takes the car through the first ford;
// per 0.25 s of the crossing: speed, wheels in liquid, droplets thrown, and the splash sounds (SFX_LOG). The droplets must keep coming for
// as long as wheels are in liquid at spray speed.   CHECK_PORT=8095 node tools/scratch/_safariford.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript(() => {
    window.__drops = [];
    const push = Array.prototype.push;
    Array.prototype.push = function (...items) {
      const item = items[0];
      if (item && typeof item === 'object' && item.grow === 0.04 && 'r0' in item && window.__drops.length < 100000) window.__drops.push(performance.now());
      return push.apply(this, items);
    };
  });
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&safari=1&safariford=1&watersplash=1&level=safari`);
  await page.mouse.click(400, 200);
  await page.evaluate(() => window.__game.launch('safari', 'hatch-rwd', { ai: 0, laps: 1 }));
  await page.waitForFunction(() => window.__game.audio.state === 'running' && window.__game.car, null, { timeout: 30000 });
  const out = await page.evaluate(async () => {
    const game = window.__game, auto = await import('/src/ai/autodrive.ts'), sfx = await import('/src/audiosfx.ts');
    const driver = auto.createAutoDriver(game.level.subtrack);
    game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
    const sub = game.level.subtrack, finish = sub.pts[sub.pts.length - 1].dist;
    const spot = sub.pts.find((p) => p.dist >= finish * 0.38);
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    // (put the car 120 m before the ford on the road, heading along it)
    const back = [...sub.pts].reverse().find((p) => p.dist <= spot.dist - 120) || sub.pts[0];
    Object.assign(game.car, { x: back.x, y: back.y, heading: back.heading, vx: 0, vy: 0, yawRate: 0 });
    const rows = [], t0 = performance.now();
    sfx.SFX_LOG.length = 0; window.__drops.length = 0;
    let seen = false, last = 0;
    const frames = [];
    const raf = () => { const car = game.car; frames.push(game.marks.wheelsOf(car).map((w) => (w.liquid ? 1 : 0)).join('')); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    while (performance.now() - t0 < 40000) {
      await wait(250);
      const car = game.car, wheels = game.marks.wheelsOf(car);
      const inWater = wheels.filter((w) => w.liquid).length, speed = Math.hypot(car.vx, car.vy);
      const now = performance.now();
      rows.push({ t: Math.round(now - t0), speed: +speed.toFixed(1), inWater, drops: window.__drops.filter((d) => d > now - 250).length,
        sfx: sfx.SFX_LOG.filter((e) => e.at > now - 250 && /puddle|fordrun|fordexit/.test(e.event)).map((e) => e.event).join('+') });
      if (inWater) { seen = true; last = now; }
      if (seen && !inWater && now - last > 2000) break;
    }
    const wet = frames.filter((f) => f !== '0000');
    return { rows: rows.filter((r) => r.inWater || r.sfx || r.drops), frames: wet.join(' ') };
  });
  for (const r of out.rows) console.log(JSON.stringify(r));
  console.log('wet frames (wheel flags FL FR RL RR):', out.frames);
  console.log('errs', errs.join('|'));
} finally { await browser.close(); srv.stop(); }
