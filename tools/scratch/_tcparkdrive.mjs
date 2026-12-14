// tools/scratch/_tcparkdrive.mjs - in the real game: the player drives into a parked car of car park A
// at 30 and 60 km/h (the car is a real traffic car, ai/trafficParked.ts); what moves, what is hurt, how
// many parked cars are awake. node ...   (CHECK_PORT=..; a browser slot)
import { startServer, launchBrowser } from '../lib/browser.mjs';
const car = process.argv[2] || '';
const srv = await startServer();
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(err.message.slice(0, 150)));
await page.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window); window.__frames = 0;
  window.requestAnimationFrame = (cb) => raf((t) => { window.__frames++; cb(t); });
});
await page.goto(`${srv.url}/?pc=1&guide=0&menu=0&tcmap=1&level=testcentre${car ? '&car=' + car : ''}`);
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.mouse.click(400, 200);
await page.waitForTimeout(2500);
for (const kmh of [30, 60]) {
  const out = await page.evaluate(async (speedKmh) => {
    const game = window.__game;
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
    const bay = game.level.bays.find((one) => one.lot === 'A' && one.carId);
    const dirX = Math.cos(bay.heading), dirY = Math.sin(bay.heading);
    const car = game.car;
    car.x = bay.x - dirX * 9; car.y = bay.y - dirY * 9; car.heading = bay.heading;
    car.vx = dirX * speedKmh / 3.6; car.vy = dirY * speedKmh / 3.6; car.yawRate = 0;
    game.renderer.snap(car);
    const entry = game.traffic.parked.find((one) => one.bay === bay);
    const before = { live: game.traffic.parked.filter((one) => one.live).length, asleep: entry.asleep };
    const frames0 = window.__frames || 0;
    await new Promise((resolve) => setTimeout(resolve, 3500));
    const awake = game.traffic.parked.filter((one) => one.live && !one.asleep).length;
    return { bay: bay.carId, before, moved: Math.hypot(entry.car.x - bay.x, entry.car.y - bay.y),
      parkedSpeed: Math.hypot(entry.car.vx, entry.car.vy) * 3.6, playerSpeed: Math.hypot(car.vx, car.vy) * 3.6,
      parkedBill: entry.car.dmgBill, playerBill: car.dmgBill, awake, live: game.traffic.parked.filter((one) => one.live).length,
      asleepAgain: entry.asleep, fps: ((window.__frames || 0) - frames0) / 3.5 };
  }, kmh);
  console.log(kmh, 'km/h', JSON.stringify(out));
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
srv.stop();
