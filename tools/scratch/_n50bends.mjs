// _n50bends.mjs - each Carstle bend (r < 45 m) as the game draws it at 440x746, the car on the road
// at the bend's apex; and a finished circuit's own gravel trap as the reference (REF=dongington).
// node tools/scratch/_n50bends.mjs <out dir> <tag> [a,b,c] [ref level ids, comma]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.argv[2] + '/', TAG = process.argv[3] || 'x';
const KEYS = (process.argv[4] || 'a,b,c').split(',').filter(Boolean);
// WIDE=a:5,a:7: only those bends, at 1500x1500 css px (about 60 m across), the middle 1100 px, no HUD
const WIDE = (process.env.WIDE || '').split(',').filter(Boolean);
const REFS = (process.argv[5] || '').split(',').filter(Boolean);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const SW = '&story=1&storyhub=1&homebuy=1&carstle=1&flyfields=1&flylive=1';
for (const id of [...KEYS.map((key) => `storyhub-carstle-${key}-track`), ...REFS]) {
  const context = await browser.newContext({ viewport: WIDE.length ? { width: 1500, height: 1500 } : { width: 440, height: 746 },
    deviceScaleFactor: WIDE.length ? 1 : 2, isMobile: !WIDE.length, hasTouch: !WIDE.length });
  const page = await context.newPage();
  page.setDefaultTimeout(240000);
  page.on('pageerror', (err) => errors.push(`${id}: ${err}`));
  await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0${SW}${process.env.LOOK || '&night=0'}&level=${id}`);
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 300000 });
  await page.mouse.click(WIDE.length ? 750 : 220, WIDE.length ? 750 : 370);
  await page.waitForTimeout(2500);
  const spots = await page.evaluate(async (levelId) => {
    const level = window.__game.level, pts = level.subtrack.pts, out = [];
    const nearest = (x, y) => { let best = 0, gap = Infinity;
      pts.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < gap) [best, gap] = [i, d]; }); return best; };
    const at = (label, i) => { const p = pts[i], q = pts[(i + 1) % pts.length];
      out.push([label, p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x)]); };
    if (levelId.startsWith('storyhub-carstle')) {
      const { bendsOf } = await import('/src/world/levels/homes/carstledress.ts');
      const line = pts.map((p) => [p.x, p.y]);
      bendsOf(line, 2).filter((b) => b.radius < 45).forEach((b, n) => at('bend' + n, b.apex));
    } else {
      const seen = [];
      for (const zone of level.zones || []) {
        if (zone.surface.id !== 'gravel' || !zone.poly || zone.w > 300) continue;
        if (seen.every(([sx, sy]) => Math.hypot(sx - zone.x, sy - zone.y) > 80) && seen.length < 2) {
          seen.push([zone.x, zone.y]); at('trap' + (seen.length - 1), nearest(zone.x, zone.y));
        }
      }
    }
    return out;
  }, id);
  for (const [label, x, y, heading] of spots) {
    const code = id.replace("storyhub-carstle-", "").slice(0, 1) + ":" + label.replace("bend", "");
    if (WIDE.length && !WIDE.includes(code)) continue;
    await page.evaluate(([px, py, head]) => {
      const game = window.__game, car = game.car;
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false });
      car.x = px; car.y = py; car.heading = head; car.yawRate = 0; car.vx = 0; car.vy = 0;
      game.renderer.snap(car);
    }, [x, y, heading]);
    await page.waitForTimeout(2000);
    await page.screenshot({ path: `${OUT}${TAG}-${id.replace('storyhub-carstle-', '').replace('-track', '')}-${label}.png`,
      ...(WIDE.length ? { clip: { x: 200, y: 200, width: 1100, height: 1100 } } : {}) });
    console.log('shot', id, label);
  }
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
