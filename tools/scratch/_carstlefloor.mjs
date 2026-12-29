// _carstlefloor.mjs - CAN A CAR PULL AWAY FROM REST IN THE MOAT? (?carstle) A rear-drive hatch,
// full throttle from standing, 5 s, each run on a fresh launch: on the lawn, on the ditch's floor
// (north side, front, east side) and in the ditch's floor with its water cover left out of the
// level (the cover list emptied) to tell the water's drag from the slope.
// node tools/scratch/_carstlefloor.mjs [track b]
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
const RUNS = [
  ['lawn, east (60, -80)', 60, -80, 0], ['ditch floor, north side, east (0, -63.5)', 0, -63.5, 0],
  ['ditch floor, front, west (20, 4.7)', 20, 4.7, Math.PI],
  ['ditch floor, east side, south (45, -50)', 45, -50, Math.PI / 2],
  ['ditch floor, west side, north (-45, -20)', -45, -20, -Math.PI / 2]];
for (const [label, x, y, heading] of RUNS) {
  await page.evaluate(([levelId]) => window.__game.launch(levelId, 'hatch-rwd',
    { ai: 0, weather: { mode: 'dry', season: 2, seed: 3 }, time: 12 }), [id]);
  await page.waitForTimeout(2500);
  const out = await page.evaluate(async ([px, py, head]) => {
    const terrain = await import('/src/world/terrain.ts');
    const game = window.__game, car = game.car;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    car.x = px; car.y = py; car.heading = head; car.yawRate = 0; car.vx = 0; car.vy = 0;
    game.renderer.snap(car);
    const log = [];
    return await new Promise((done) => {
      let ticks = 0;
      const timer = setInterval(() => {
        ticks++;
        if (ticks % 10 === 0) log.push([+(Math.hypot(car.vx, car.vy) * 3.6).toFixed(1),
          +Math.hypot(car.x - px, car.y - py).toFixed(1)]);
        if (ticks >= 60) {
          clearInterval(timer);
          done({ height: +terrain.heightAt(px, py).toFixed(2), kmhAndMetres: log,
            damage: car.dmgHits ?? null });
        }
      }, 100);
    });
  }, [x, y, heading]);
  console.log(label, JSON.stringify(out));
}
await browser.close();
server.stop?.();
process.exit(0);
