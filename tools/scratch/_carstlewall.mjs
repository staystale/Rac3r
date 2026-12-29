// _carstlewall.mjs - A CAR AT REST ON THE DITCH'S WALL (?carstle): set down still, nose up the
// wall, no input, on the north side's outer and inner wall at several distances from the middle
// line (the lip is at 3.4): 5 s each: how far it moves, its top speed, its peak yaw rate and
// whether it sets (speed under 0.3 km/h and no yaw) - "must not shake or creep"; then RESET.
// node tools/scratch/_carstlewall.mjs [track b]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const KEY = process.argv[2] || 'b';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 320, height: 200 } })).newPage();
page.setDefaultTimeout(300000);
const id = `storyhub-carstle-${KEY}-track`;
await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1`
  + `&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=${id}`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(160, 100);
await page.waitForTimeout(2000);
const PLACES = [];
for (const r of [2.0, 2.5, 3.0, 3.4, 3.8]) {
  // (the north side, x 20: no deck or ramp near)
  PLACES.push([`outer wall, centre ${r} m out, nose up the wall`, 20, -63.5 - r, Math.PI / 2 * -1]);
  PLACES.push([`inner wall, centre ${r} m in, nose up the wall`, 20, -63.5 + r, Math.PI / 2]);
}
for (const [label, x, y, heading] of PLACES) {
  const out = await page.evaluate(async ([px, py, head]) => {
    const terrain = await import('/src/world/terrain.ts');
    const game = window.__game, car = game.car;
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    game.restart();
    await new Promise((done) => setTimeout(done, 1200));
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    car.x = px; car.y = py; car.heading = head; car.yawRate = 0; car.vx = 0; car.vy = 0;
    game.renderer.snap(car);
    let top = 0, yaw = 0, ticks = 0;
    const log = [];
    await new Promise((done) => {
      const timer = setInterval(() => {
        ticks++;
        top = Math.max(top, Math.hypot(car.vx, car.vy) * 3.6);
        yaw = Math.max(yaw, Math.abs(car.yawRate));
        if (ticks % 10 === 0) log.push([+car.x.toFixed(1), +(Math.hypot(car.vx, car.vy) * 3.6).toFixed(1)]);
        if (ticks >= 50) { clearInterval(timer); done(); }
      }, 100);
    });
    const end = { x: +car.x.toFixed(2), y: +car.y.toFixed(2), kmh: +(Math.hypot(car.vx, car.vy) * 3.6).toFixed(2),
      yaw: +car.yawRate.toFixed(3) };
    return { height: +terrain.heightAt(px, py).toFixed(2), moved: +Math.hypot(end.x - px, end.y - py).toFixed(2),
      topKmh: +top.toFixed(1), peakYaw: +yaw.toFixed(2), end, log };
  }, [x, y, heading]);
  console.log(label, JSON.stringify(out));
}
await page.evaluate(() => window.__game.reset());
await page.waitForTimeout(2500);
console.log('after RESET', JSON.stringify(await page.evaluate(() => ({ x: +window.__game.car.x.toFixed(1),
  y: +window.__game.car.y.toFixed(1), kmh: +(Math.hypot(window.__game.car.vx, window.__game.car.vy) * 3.6).toFixed(2) }))));
await browser.close();
server.stop?.();
process.exit(0);
