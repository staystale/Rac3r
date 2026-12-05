// _aipshot.mjs - ?aipuffs / ?fadesteps checks, the real game, fake time (Worker B 12-05).
//  fade:  one big ENGINE smoke puff of your parked, overheated car; its last 0.6 s as crops every
//         2 frames in a grid (EXTRA=&fadesteps=1 for 8 steps), alpha per crop in the log
//  enter: 3 AI, your car parked, camera still; the frame an AI car crosses the view edge: how many
//         exhaust / engine puffs it already trails (EXTRA=&aipuffs=1), a photo then and 0.5 s on
//  field: 20 AI, cold, tyre smoke on all, the whole field framed, one photo
// CHECK_PORT=8092 EXTRA=... node tools/scratch/_aipshot.mjs fade|enter|field [WxH] [out-name]
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel, installDriver } from '../lib/determinism.mjs';

const [mode = 'fade', size = '844x390', tag = mode] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const AI = mode === 'field' ? 20 : mode === 'enter' ? 3 : 0;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=knobhill`
  + `&faults=1&nodrips=1${process.env.EXTRA || ''}`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, ['knobhill', { ai: AI, weather: { mode: 'dry', season: 0 } }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(installDriver);
const result = await page.evaluate(async ([shotMode, stepsN]) => {
  const g = window.__game, step = (n) => window.__rt.step(n);
  const surfaces = (await import('/src/world/surfaces.ts')).SURFACES;
  const weather = (await import('/src/world/weather.ts')).WEATHER;
  const pools = new Set(), push0 = Array.prototype.push;
  Array.prototype.push = function (...items) {
    const first = items[0];
    if (first && typeof first === 'object' && 'r0' in first && 'grow' in first && 'age' in first)
      pools.add(this);
    return push0.apply(this, items);
  };
  const cars = () => [g.car, ...g.ai.map((rival) => rival.car)];
  const hot = () => { weather.tempC = -3; weather.trackC = -3;
    for (const car of cars()) { car.engLeak = 1 / 60; car.engWater = 0.9; car.engOil = 0.9;
      car.engT = Math.max(car.engT || 0, 125); } };
  let inDraw = false;
  const frame0 = g.renderer.frame;
  g.renderer.frame = function (...args) { inDraw = true; try { return frame0.apply(this, args); }
    finally { inDraw = false; } };
  if (shotMode === 'field') {
    const wheels0 = g.marks.wheelsOf;
    g.marks.wheelsOf = function (car) {
      const wheels = wheels0.apply(this, arguments);
      if (!inDraw) return wheels;
      for (const wheel of wheels) { wheel.spray = surfaces.gravel.spray; wheel.heat = 175; wheel.slip = 14; }
      Object.assign(car.t, { slidingF: true, slidingR: true, spinR: true, slipSpeedF: 14, slipSpeedR: 14 });
      return wheels;
    };
  }
  const composite = (crop) => {
    const screen = document.getElementById('c'), ground = document.getElementById('glground');
    const out = document.createElement('canvas'); out.width = screen.width; out.height = screen.height;
    const gfx = out.getContext('2d'); if (ground) gfx.drawImage(ground, 0, 0);
    gfx.drawImage(screen, 0, 0);
    if (!crop) return out;
    const [cx, cy, half] = crop, sub = document.createElement('canvas');
    sub.width = sub.height = half * 2;
    sub.getContext('2d').drawImage(out, cx - half, cy - half, half * 2, half * 2, 0, 0, half * 2, half * 2);
    return sub;
  };
  const park = () => { Object.assign(g.car, { vx: 0, vy: 0 }); };
  g.input.update = () => ({ throttle: 0, brake: 1, steer: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
  if (shotMode === 'field') {
    for (let i = 0; i < 14; i++) { hot(); step(30); }
    step(1);
    return { png: composite().toDataURL('image/png') };
  }
  if (shotMode === 'fade') {
    for (let i = 0; i < 60; i++) { hot(); park(); step(1); }
    const live = () => [...pools].flat().filter((puff) => puff.rgb === '30,30,36');
    let puff = null;
    for (let n = 0; n < 300 && !puff; n++) { hot(); park(); step(1);
      puff = live().find((one) => one.age < 0.05 && one.life > 1.3) || null; }
    if (!puff) return { error: 'no engine smoke puff' };
    const car0 = g.car; car0.engT = 70; car0.engLeak = 0;
    const calm = () => { car0.engT = 70; car0.engLeak = 0; };
    const steps = [], crops = [], dpr = document.getElementById('c').width / innerWidth;
    const alphaAt = (one) => +(Math.ceil((1 - one.age / one.life) * stepsN) / stepsN * 0.5 * (one.alpha ?? 1)).toFixed(4);
    for (let n = 0; n < 400; n++) {
      calm(); park(); step(1);
      const left = puff.life - puff.age;
      if (!live().includes(puff)) break;
      if (left < 0.6 && n % 2 === 0) {
        const sx = g.renderer.toScreenX(puff.x) * dpr, sy = g.renderer.toScreenY(puff.y) * dpr;
        if (!window.__dbg) { window.__dbg = 1; const full = composite(), gfx = full.getContext('2d');
          gfx.strokeStyle = '#f0f'; gfx.lineWidth = 3; gfx.strokeRect(sx - 70, sy - 70, 140, 140);
          window.__dbgPng = full.toDataURL('image/png'); window.__dbgInfo = [sx, sy, dpr, full.width, full.height, puff.x, puff.y, g.car.x, g.car.y]; }
        const crop = composite([Math.round(sx), Math.round(sy), 110]);
        crops.push(crop);
        const full = composite(), data = full.getContext('2d');
        const lum = (px, py) => { const v = data.getImageData(px, py, 1, 1).data; return v[0] + v[1] + v[2]; };
        const mid = lum(Math.round(sx), Math.round(sy)), bg = lum(Math.round(sx), Math.max(0, Math.round(sy) - 150));
        steps.push({ left: +left.toFixed(2), baseAlpha: alphaAt(puff), dark: bg - mid });
      }
    }
    const cols = 6, rows = Math.ceil(crops.length / cols), size = crops[0].width;
    const grid = document.createElement('canvas'); grid.width = cols * size; grid.height = rows * size;
    crops.forEach((crop, i) => grid.getContext('2d').drawImage(crop, (i % cols) * size, Math.floor(i / cols) * size));
    return { png: grid.toDataURL('image/png'), steps, count: crops.length };
  }
  // enter: park, watch AI cars cross the view edge
  for (let i = 0; i < 20; i++) { hot(); park(); step(30); }
  const inView = (car, margin) => { const b = g.renderer.viewBounds;
    return car.x > b[0] - margin && car.x < b[2] + margin && car.y > b[1] - margin && car.y < b[3] + margin; };
  const trail = (car) => [...pools].flat().filter((puff) => (puff.rgb === '236,238,242' || puff.rgb === '30,30,36' || puff.rgb === '246,248,252')
    && Math.hypot(puff.x - car.x, puff.y - car.y) < 40).length;
  const was = new Map(), events = [], shots = [];
  for (let n = 0; n < 60 * 150 && events.length < 6; n++) {
    hot(); park(); step(1);
    g.ai.forEach((rival, i) => {
      const car = rival.car, now = inView(car, 0), before = was.get(i);
      was.set(i, now);
      if (before === false && now) {
        const speed = Math.hypot(car.vx, car.vy);
        events.push({ ai: i, speed: +speed.toFixed(1), trailPuffs: trail(car), frame: n });
        if (shots.length < 2) { const b = g.renderer.viewBounds, dpr = g.renderer.dpr;
          shots.push({ n, car, full: composite() }); }
      }
    });
  }
  const png = shots.length ? shots[0].full.toDataURL('image/png') : null;
  return { events, png };
}, [mode, /fadesteps=1/.test(process.env.EXTRA || '') ? 8 : 4]);
if (result.png) {
  const name = `tools/scratch/_aip-${tag}-${W}x${H}.png`;
  writeFileSync(name, Buffer.from(result.png.split(',')[1], 'base64'));
  console.log('saved', name);
}
const dbg = await page.evaluate(() => [window.__dbgPng, window.__dbgInfo]);
if (dbg[0]) { writeFileSync(`tools/scratch/_aip-${tag}-dbg.png`, Buffer.from(dbg[0].split(',')[1], 'base64')); console.log('dbg', JSON.stringify(dbg[1])); }
console.log(JSON.stringify({ ...result, png: undefined }));
await ctx.close(); await browser.close(); server.stop();
