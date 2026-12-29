// _carstleramps.mjs - THE WAY OUT OF THE DITCH (?carstle): a rear-drive hatch starts on the floor
// and drives along it at a held speed over each of the three ramps, in the dry and in rain; each
// run reports the ground height under it at the start, the highest it reached, the lowest speed,
// where it ends and whether it is out (ground height ~0 at the end) with its steering held on the
// ring's middle line. node tools/scratch/_carstleramps.mjs [track b]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const KEY = process.argv[2] || 'b';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 320, height: 200 } })).newPage();
page.setDefaultTimeout(300000);
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
const id = `storyhub-carstle-${KEY}-track`;
await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1`
  + `&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=${id}`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(160, 100);
await page.waitForTimeout(2000);
// [label, start x, start y, heading, the ring's middle line's x (along y) or y (along x)]
const RAMPS = [
  ['east ramp (x 45, y -12)', 45, -36, Math.PI / 2, 'x', 45],
  ['front ramp (x -25, y 4.7)', -38, 4.7, 0, 'y', 4.7],
  ['west ramp (x -45, y -40)', -45, -62, Math.PI / 2, 'x', -45],
];
// what stands near the front ramp's start (the first run stopped there)
console.log('near (-36, 5):', JSON.stringify(await page.evaluate(() => {
  const level = window.__game.level, near = (x, y) => Math.hypot(x + 36, y - 5) < 9;
  return { props: (level.props || []).filter((prop) => near(prop.x, prop.y)).map((prop) =>
    prop.kind + '@' + Math.round(prop.x) + ',' + Math.round(prop.y)),
  barriers: (level.barriers || []).filter((bar) => (bar.pts || []).some(([x, y]) => near(x, y)))
    .map((bar) => bar.kind), cones: (window.__game.cones?.list || []).length };
})));
for (const mode of ['dry', 'rain']) {
  if (mode !== 'dry') {
    await page.evaluate(([levelId, weather]) => window.__game.launch(levelId, 'hatch-rwd',
      { ai: 0, weather: { mode: weather, season: 2, seed: 3 }, time: 12 }), [id, mode]);
    await page.waitForTimeout(3000);
  }
  for (const kmh of [0, 7]) for (const [label, sx, sy, head, axis, line] of RAMPS) {
    const out = await page.evaluate(async ([px, py, heading, speed, along, middle]) => {
      const terrain = await import('/src/world/terrain.ts');
      const game = window.__game, car = game.car;
      let throttle = 0, steer = 0, brake = 0;
      game.input.update = () => ({ steer, throttle, brake, handbrake: 0, reverse: 0,
        shiftUp: false, shiftDown: false });
      car.x = px; car.y = py; car.heading = heading; car.yawRate = 0;
      car.vx = Math.cos(heading) * speed / 3.6; car.vy = Math.sin(heading) * speed / 3.6;
      game.renderer.snap(car);
      const start = terrain.heightAt(px, py), want = speed / 3.6;
      let top = -9, slow = 99, steps = 0;
      return await new Promise((done) => {
        const timer = setInterval(() => {
          const now = Math.hypot(car.vx, car.vy);
          // (across the line, on the heading's left-hand normal n = (-sin, cos); a positive steer
          // turns the car toward +n)
          const refX = along === 'x' ? middle : car.x, refY = along === 'x' ? car.y : middle;
          const lat = (car.x - refX) * -Math.sin(heading) + (car.y - refY) * Math.cos(heading);
          let turn = car.heading - heading;
          while (turn > Math.PI) turn -= 2 * Math.PI;
          while (turn < -Math.PI) turn += 2 * Math.PI;
          steer = Math.max(-1, Math.min(1, -0.3 * lat - 1.5 * turn));
          throttle = speed === 0 ? 1 : now < want ? Math.min(1, 0.3 + (want - now) * 0.6) : 0;
          brake = speed !== 0 && now > want + 2 ? 0.3 : 0;
          top = Math.max(top, terrain.heightAt(car.x, car.y));
          slow = Math.min(slow, now * 3.6);
          if (++steps > 140) {
            clearInterval(timer);
            done({ start: +start.toFixed(2), top: +top.toFixed(2),
              end: [+car.x.toFixed(1), +car.y.toFixed(1)], endHeight: +terrain.heightAt(car.x, car.y).toFixed(2),
              minKmh: +slow.toFixed(1), endKmh: +(now * 3.6).toFixed(1),
              off: +((car.x - (along === 'x' ? middle : car.x)) * -Math.sin(heading)
                + (car.y - (along === 'x' ? car.y : middle)) * Math.cos(heading)).toFixed(1) });
          }
        }, 100);
      });
    }, [sx, sy, head, kmh, axis, line]);
    console.log(mode, kmh, 'km/h', label, JSON.stringify(out));
  }
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
