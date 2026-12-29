// _carstleblock.mjs - WHAT THE GREEN BLOCK IS: the car stood at B's trap bend as in _carstleowner,
// pictures 2 s, 12 s and 25 s after, and everything the game and level hold within R m of the block.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const OUT = 'tools/scratch/out/block/'; mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 440, height: 746 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
page.setDefaultTimeout(240000);
await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=storyhub-carstle-b-track`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(220, 370); await page.waitForTimeout(2500);
const spot = await page.evaluate(() => {
  const game = window.__game, level = game.level, pts = level.subtrack.pts, car = game.car;
  const traps = level.zones.filter((zone) => zone.surface.id === 'gravel' && zone.rot);
  const trap = traps[Math.min(traps.length - 1, Math.floor(traps.length / 3))];
  let best = 0, gap = Infinity;
  pts.forEach((p, i) => { const d = Math.hypot(p.x - trap.x, p.y - trap.y); if (d < gap) [best, gap] = [i, d]; });
  const p = pts[best], q = pts[(best + 1) % pts.length];
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0, shiftUp: false, shiftDown: false });
  car.x = p.x; car.y = p.y; car.heading = Math.atan2(q.y - p.y, q.x - p.x); car.yawRate = 0; car.vx = 0; car.vy = 0;
  game.renderer.snap(car); return [p.x, p.y];
});
console.log('car', spot.map((v) => v.toFixed(1)).join(','));
for (const wait of [2200, 10000, 13000]) {
  await page.waitForTimeout(wait); await page.screenshot({ path: `${OUT}w${wait}.png` });
  console.log(wait, await page.evaluate(([cx, cy]) => {
    const seen = new Set(), found = [], px = cx - 2.5, py = cy + 5.9;
    const walk = (item, path, depth) => {
      if (!item || typeof item !== 'object' || seen.has(item) || depth > 6 || item instanceof Node || ArrayBuffer.isView(item)) return;
      seen.add(item);
      if (typeof item.x === 'number' && typeof item.y === 'number' && Math.hypot(item.x - px, item.y - py) < 2.5 && !/\.pts/.test(path)) {
        let text = ''; try { text = JSON.stringify(item).slice(0, 160); } catch { text = Object.keys(item).join(' ').slice(0, 120); }
        found.push(path + ' ' + text);
      }
      if (Array.isArray(item) || item instanceof Set || item instanceof Map) { let i = 0; for (const each of (item instanceof Map ? item.values() : item)) { if (i > 60000) break; walk(each, path + '[' + i++ + ']', depth + 1); } }
      else for (const key of Object.keys(item)) walk(item[key], path + '.' + key, depth + 1);
    };
    walk(window.__game, 'game', 0); return found.slice(0, 40).join('\n');
  }, spot));
}
await browser.close(); server.stop?.(); process.exit(0);
