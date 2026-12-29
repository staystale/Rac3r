// _carstleowner.mjs - THE OWNER'S PICTURES (?carstle), 440x746: for each track two driving pictures,
// the car stood on the road at the best bridge (the gatehouse's on A and C, the north deck on B)
// and at a bend with its gravel trap (and its rail when it has one). The car is the player's own.
// node tools/scratch/_carstleowner.mjs <dir> [a,b,c]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = (process.argv[2] || 'owner') + '/', KEYS = (process.argv[3] || 'a,b,c').split(',');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const key of KEYS) {
  const context = await browser.newContext({ viewport: { width: 440, height: 746 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(240000);
  page.on('pageerror', (err) => errors.push(`${key}: ${err}`));
  await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1`
    + `&storyhub=1&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=storyhub-carstle-${key}-track`);
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
  await page.mouse.click(220, 370);
  await page.waitForTimeout(2500);
  const spots = await page.evaluate((trackKey) => {
    const level = window.__game.level, pts = level.subtrack.pts;
    const at = (x, y) => {
      let best = 0, gap = Infinity;
      pts.forEach((point, i) => { const d = Math.hypot(point.x - x, point.y - y); if (d < gap) [best, gap] = [i, d]; });
      const p = pts[best], q = pts[(best + 1) % pts.length];
      return [p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x)];
    };
    // (B's best place is its north deck; A and C show their own road at the start line, the gantry
    // ahead, the grid's pole spot)
    const sp = level.spawn;
    const gantry = level.props.find((prop) => prop.kind === 'gantry');
    // (6 m before the gantry, so its legs, the chequered line and the kerbs are in the picture)
    const start = [gantry.x - Math.cos(sp.heading) * 6, gantry.y - Math.sin(sp.heading) * 6,
      sp.heading];
    const deck = trackKey === 'b' ? at(-24.3, -75) : start;
    const traps = (level.zones || []).filter((zone) => zone.surface.id === 'gravel' && zone.rot);
    const trap = traps[Math.min(traps.length - 1, Math.floor(traps.length / 3))];
    return [[trackKey === 'b' ? '1-deck' : '1-start', ...deck], ['3-gate', 0, 12, -Math.PI / 2], ...(trap ? [['2-bend', ...at(trap.x, trap.y)]] : [])];
  }, key);
  for (const [label, x, y, heading] of spots) {
    await page.evaluate(([px, py, head]) => {
      const game = window.__game, car = game.car;
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
        shiftUp: false, shiftDown: false });
      car.x = px; car.y = py; car.heading = head; car.yawRate = 0; car.vx = 0; car.vy = 0;
      game.renderer.snap(car);
    }, [x, y, heading]);
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `${OUT}${key}-${label}.png` });
    console.log('shot', key, label);
  }
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
