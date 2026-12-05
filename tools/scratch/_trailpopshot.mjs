// _trailpopshot.mjs - PHOTOS for the trail-pop diagnosis, the real game, fake time.
//  strip:  one tyre-smoke puff of YOUR car followed through its last alpha steps (fade 0.5 -> gone),
//          a crop round it every 3 frames, side by side (the 4-step alpha of fxroom.ts drawPuffsCheap)
//  field:  the extreme field (20 AI, all smoking, gravel, cold) framed on the screen, one photo
// CHECK_PORT=8092 node tools/scratch/_trailpopshot.mjs strip|field [WxH]
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel, installDriver } from '../lib/determinism.mjs';

const [mode = 'strip', size = '844x390'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const AI = mode === 'field' ? 20 : 0;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3,
  isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=knobhill&faults=1&nodrips=1`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, ['knobhill', { ai: AI, weather: { mode: 'dry', season: 0 } }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(installDriver);
const url = await page.evaluate(async ([shotMode]) => {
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
  let inDraw = false, forceOn = true;
  const frame0 = g.renderer.frame;
  g.renderer.frame = function (...args) { inDraw = true; try { return frame0.apply(this, args); }
    finally { inDraw = false; } };
  const wheels0 = g.marks.wheelsOf;
  g.marks.wheelsOf = function (car) {
    const wheels = wheels0.apply(this, arguments);
    if (!forceOn || !inDraw || (shotMode === 'strip' && car !== g.car)) return wheels;
    for (const wheel of wheels) { wheel.spray = surfaces.gravel.spray; wheel.heat = 175; wheel.slip = 14; }
    Object.assign(car.t, { slidingF: true, slidingR: true, spinR: true, slipSpeedF: 14, slipSpeedR: 14 });
    return wheels;
  };
  const cold = () => { weather.tempC = -3; weather.trackC = -3; };
  const composite = () => {
    const screen = document.getElementById('c'), ground = document.getElementById('glground');
    const out = document.createElement('canvas'); out.width = screen.width; out.height = screen.height;
    const gfx = out.getContext('2d'); if (ground) gfx.drawImage(ground, 0, 0);
    gfx.drawImage(screen, 0, 0); return out;
  };
  for (let i = 0; i < 14; i++) { cold(); step(30); }
  if (shotMode === 'field') { step(1); return composite().toDataURL('image/png'); }
  // follow one smoke puff (the player's) to the end of its life
  forceOn = false; step(1);
  const hold = () => { Object.assign(g.car, { vx: 0, vy: 0 }); };
  g.input.update = () => ({ throttle: 0, brake: 1, steer: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
  const smoke = [...pools].flat().filter((puff) => puff.rgb === '225,225,230').sort((a, b) => a.age - b.age)[0];
  const r = g.renderer, dpr = r.dpr;
  const crops = [];
  while (smoke.age < smoke.life * 0.5) { hold(); cold(); step(1); }
  const info = [];
  let after = 0;
  for (let n = 0; n < 400 && after < 2; n++) {
    if (![...pools].flat().includes(smoke)) after++;
    hold(); cold(); step(1);
    if ((n % 6 === 0 && smoke.age > smoke.life * 0.6) || after) {
      const sx = r.toScreenX(smoke.x) * dpr, sy = r.toScreenY(smoke.y) * dpr, half = 45 * dpr;
      const full = composite(), crop = document.createElement('canvas');
      crop.width = crop.height = Math.round(half * 2);
      crop.getContext('2d').drawImage(full, sx - half, sy - half, half * 2, half * 2, 0, 0, crop.width, crop.height);
      crops.push(crop); info.push({ fade: +(smoke.age / smoke.life).toFixed(2),
        alpha: Math.ceil((1 - smoke.age / smoke.life) * 4) / 4 * 0.5 * (smoke.alpha ?? 1) });
    }
  }
  crops.splice(0, Math.max(0, crops.length - 9)); info.splice(0, Math.max(0, info.length - 9));
  const strip = document.createElement('canvas');
  strip.width = crops.length * crops[0].width; strip.height = crops[0].height;
  crops.forEach((crop, i) => strip.getContext('2d').drawImage(crop, i * crop.width, 0));
  window.__stripInfo = info;
  return strip.toDataURL('image/png');
}, [mode]);
const info = await page.evaluate(() => window.__stripInfo);
const name = `tools/scratch/_trailpop-${mode}-${W}x${H}.png`;
writeFileSync(name, Buffer.from(url.split(',')[1], 'base64'));
console.log('saved', name, JSON.stringify(info));
await ctx.close(); await browser.close(); server.stop();
