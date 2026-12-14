// tools/scratch/_tclorrypark.mjs - a lorry (scanyah-r450, trailer behind it) driven along car park A's
// aisle and steered into the parked cars on one side: speed, repair bill, frame rate each half second.
// node tools/scratch/_tclorrypark.mjs [car]   (CHECK_PORT=..; a browser slot)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const car = process.argv[2] || 'scanyah-r450';
const srv = await startServer();
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(err.message.slice(0, 150)));
await page.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window); window.__frames = 0;
  window.requestAnimationFrame = (cb) => raf((t) => { window.__frames++; cb(t); });
});
await page.goto(`${srv.url}/?pc=1&guide=0&menu=0&tcmap=1&level=testcentre&car=${car}`);
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.mouse.click(400, 200);
await page.waitForTimeout(2500);
await page.evaluate(() => {
  const game = window.__game, vehicle = game.car;
  window.__steer = 0;
  game.input.update = () => ({ steer: window.__steer, throttle: 0.4, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
  vehicle.x = -135; vehicle.y = -58.85; vehicle.heading = 0; vehicle.vx = 6; vehicle.vy = 0; vehicle.yawRate = 0;
  // (the trailer goes with it: a tractor moved alone drags its trailer from where it was)
  const trailer = vehicle.trailer;
  if (trailer) {
    Object.assign(trailer, { x: vehicle.x - 12, y: vehicle.y, heading: 0, vx: 6, vy: 0, yawRate: 0 });
  }
  game.renderer.snap(vehicle);
});
let last = 0;
for (let step = 1; step <= 16; step++) {
  if (step === 5) await page.evaluate(() => { window.__steer = -0.35; });
  if (step === 8) await page.evaluate(() => { window.__steer = 0.35; });
  if (step === 11) await page.evaluate(() => { window.__steer = 0; });
  await page.waitForTimeout(500);
  const sample = await Promise.race([page.evaluate(() => {
    const game = window.__game, vehicle = game.car;
    return { x: vehicle.x, y: vehicle.y, kmh: Math.hypot(vehicle.vx, vehicle.vy) * 3.6, bill: vehicle.dmgBill,
      frames: window.__frames, awake: game.traffic.parked.filter((one) => one.live && !one.asleep).length,
      live: game.traffic.parked.filter((one) => one.live).length };
  }), new Promise((resolve) => setTimeout(() => resolve(null), 8000))]);
  if (!sample) { console.log('PAGE DID NOT ANSWER'); break; }
  console.log(`t${(step * 0.5).toFixed(1)} at ${sample.x.toFixed(1)},${sample.y.toFixed(1)} ${sample.kmh.toFixed(1)} km/h bill ${sample.bill} awake ${sample.awake}/${sample.live} fps ${((sample.frames - last) * 2).toFixed(0)}`);
  last = sample.frames;
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
srv.stop();
