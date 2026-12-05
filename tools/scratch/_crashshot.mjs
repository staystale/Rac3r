// _crashshot.mjs - ?crashspill photos: the real game, fake time, your car parked on tarmac takes a
// front hit of damage AMT (a nose-first crash into a wall), 3 s on the ground photo. One shot per run.
// CHECK_PORT=8092 EXTRA=&crashspill=1 node tools/scratch/_crashshot.mjs <amt> <WxH> <out.png>
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel } from '../lib/determinism.mjs';

const [amt = '0.8', size = '844x390', out = 'crash.png'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number), LEVEL = process.env.LEVEL || 'test-track';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
await page.addInitScript(installDeterminism);
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${LEVEL}`
  + `${process.env.EXTRA || ''}`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, [LEVEL, { ai: 0, weather: { mode: 'dry', season: 2 } }]);
await page.waitForTimeout(SETTLE_MS);
// closing speeds measured for the damage (node, hatch-rwd, a nose-first hit): 0.3 -> 6.14, 0.8 -> 10.85 m/s
const speed = { '0.3': 6.14, '0.8': 10.85 }[amt];
const res = await page.evaluate(async (closing) => {
  const g = window.__game, step = (n) => window.__rt.step(n);
  const dmg = await import('/src/damage.ts'), wear = await import('/src/world/wear.ts');
  g.input.update = () => ({ throttle: 0, brake: 1, steer: 0, handbrake: 0, reverse: 0,
    shiftUp: false, shiftDown: false });
  step(90);
  window.__rt.seed(1);
  const car = g.car, cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  car.vx = 0; car.vy = 0;
  const got = dmg.hit(car, closing * cosH, closing * sinH);
  step(180);
  let oil = 0, wet = 0;
  for (const cell of wear.wearMap.values()) { if (cell.cover === 'oil') oil++; if (cell.cover === 'wet') wet++; }
  const screen = document.getElementById('c'), ground = document.getElementById('glground');
  const flat = document.createElement('canvas'); flat.width = screen.width; flat.height = screen.height;
  const gfx = flat.getContext('2d'); if (ground) gfx.drawImage(ground, 0, 0); gfx.drawImage(screen, 0, 0);
  return { got, oil, wet, surf: car.surface && car.surface.id, png: flat.toDataURL('image/png') };
}, speed);
writeFileSync(out, Buffer.from(res.png.split(',')[1], 'base64'));
delete res.png;
console.log(JSON.stringify(res));
await ctx.close(); await browser.close(); server.stop();
