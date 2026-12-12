// _rigpull.mjs - does a lorry with a trailer pull to one side? The player's tractor, each trailer,
// on the Lab's open ground, steering input exactly 0, throttle held (P-control) to a speed; after
// the hitch settles, SECS seconds: lateral drift (m, + = right of the start heading, y down) and heading
// change (deg, + = turned right), plus the trailer's heading against the cab's and the pin gap.
// node tools/scratch/_rigpull.mjs <car> <kmh> [trailers,comma]   env SEED SECS EXTRA(query)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const [carId = 'scanyah-r450', kmh = '60', trailerArg = 'none,curtain,box,flatbed-pallets,tanker-fuel,transporter-loaded'] = process.argv.slice(2);
const SECS = Number(process.env.SECS || 15), SEED = process.env.SEED || '1';
const server = await startServer();
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
page.on('pageerror', (error) => console.log('ERR', error.message));
await gotoGame(page, `${server.url}/?pc=1&menu=0&guide=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1&seed=${SEED}${process.env.EXTRA || ''}`);
await page.mouse.click(422, 195);
await page.waitForTimeout(800);
for (const trailerId of trailerArg.split(',')) {
  await page.evaluate(async ([carId, trailerId, kmh]) => {
    const st = await import('/src/game/state.ts');
    st.shared.started = true;
    window.__game.launch('lab', carId, { ai: 0, weather: { mode: 'dry', season: 2, seed: 4 } });
    const car = st.game.car;
    const tr = await import('/src/physics/trailer.ts');
    tr.chooseTrailer(car, trailerId);
    const target = kmh / 3.6;
    st.shared.input.update = () => ({ steer: 0, throttle: Math.max(0, Math.min(1, (target - Math.hypot(car.vx, car.vy)) * 0.5 + 0.2)),
      brake: 0, handbrake: 0, reverse: 0 });
    window.__rig = { log: [] };
  }, [carId, trailerId, kmh]);
  // (up to speed and the hitch settled)
  await page.waitForFunction((kmh) => { const car = window.__game.car; return Math.hypot(car.vx, car.vy) * 3.6 > kmh - 1; }, kmh, { timeout: 60000, polling: 250 }).catch(() => {});
  await page.waitForTimeout(1500);
  const start = await page.evaluate(() => { const car = window.__game.car; return { x: car.x, y: car.y, h: car.heading, t: performance.now() }; });
  await page.evaluate((start) => { window.__rig.start = start; }, start);
  await page.waitForTimeout(SECS * 1000);
  const res = await page.evaluate(() => {
    const car = window.__game.car, start = window.__rig.start, trailer = car.trailer;
    const dx = car.x - start.x, dy = car.y - start.y;
    // (forward is the start heading; + across is its +90 deg turn, the right)
    const along = dx * Math.cos(start.h) + dy * Math.sin(start.h), across = -dx * Math.sin(start.h) + dy * Math.cos(start.h);
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    return { trailer: trailer ? trailer.spec.cargo || 'curtain' : 'none', along: +along.toFixed(1), across: +across.toFixed(2),
      dHeadDeg: +(wrap(car.heading - start.h) * 180 / Math.PI).toFixed(2),
      hitchDeg: trailer ? +(wrap(trailer.heading - car.heading) * 180 / Math.PI).toFixed(2) : null,
      kmh: +(Math.hypot(car.vx, car.vy) * 3.6).toFixed(1), steer: +(car.steer ?? 0).toFixed(3), pinGap: trailer ? +(trailer.pinGap ?? 0).toFixed(3) : null,
      surf: car.surface && car.surface.id };
  });
  console.log(carId, kmh, 'seed', SEED, JSON.stringify(res));
}
await browser.close(); server.stop();
