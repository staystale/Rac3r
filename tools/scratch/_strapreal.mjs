// _strapreal.mjs - EVERY CONTACT ON THE PLAYER'S TRAILER IN THE REAL GAME (scratch): the Scanyah with
// the loaded car transporter on the highway with traffic, driven by the autopilot with scripted hard
// brakes and lane weaves, for SECONDS of wall time. Each car-to-car contact on the trailer is logged
// (the trailer's _struckNs is read through an accessor: contact.ts noteStruck writes it, cargoloose.ts
// takeStruck reads it): the striker, its closing speed (from the impulse and both masses), the
// impulse, the strength the load is given (impulse / 1400 kg, the larger of that and the trailer's own
// speed change), the lowest strap and the cars aboard before and after.
// node tools/scratch/_strapreal.mjs [seconds] [traffic] [query]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const SECONDS = Number(process.argv[2] || 300), TRAFFIC = Number(process.argv[3] || 1.2);
const query = process.argv[4] || '';
const SWAY = Number(process.env.SWAY || 0.3);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&autopilot=100${query}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  await page.evaluate(async ([traffic, SWAY]) => {
    const { game, shared } = await import('/src/game/state.ts');
    window.__log = { events: [], other: [], freed: [], brakes: 0, weaves: 0, ready: false };
    game.launch('highway', 'scanyah-r450', { ai: 0, traffic, litter: 0, trailer: 'transporter-loaded',
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 4000));
    const trailer = game.car.trailer, log = window.__log;
    trailer.load.carsOk = true;
    const mins = () => Math.min(...trailer.load.pieces.map((piece) => piece.strap));
    const aboard = () => trailer.load.pieces.filter((piece) => piece.aboard !== false && piece.strap > 0).length;
    let backing = 0, pending = [], lastMin = mins(), lastAboard = aboard();
    Object.defineProperty(trailer, '_struckNs', { configurable: true,
      set(value) { backing = value; },
      get() {
        if (backing > 0) {
          let striker = null, best = 1e9;
          for (const car of game.traffic.cars) {
            const gap = Math.hypot(car.x - trailer.x, car.y - trailer.y);
            if (gap < best) { best = gap; striker = car; }
          }
          const mass = striker ? striker.spec.mass : 0;
          const event = { t: +(performance.now() / 1000).toFixed(1), striker: striker ? striker.spec.id : '?', strikerKg: mass,
            gapM: +best.toFixed(1), impulseNs: Math.round(backing), strengthMps: +(backing / 1400).toFixed(2),
            closingKmh: +((backing * (1 / mass + 1 / trailer.spec.mass) / 1.25) * 3.6).toFixed(1),
            trailerKmh: +(Math.hypot(trailer.vx, trailer.vy) * 3.6).toFixed(0),
            minStrapBefore: +mins().toFixed(3), aboardBefore: aboard() };
          pending.push(event); log.events.push(event);
        }
        return backing;
      } });
    const settle = () => {
      const now = mins(), here = aboard();
      for (const event of pending) { event.minStrapAfter = +now.toFixed(3); event.aboardAfter = here; }
      if (!pending.length && now < lastMin - 1e-4) log.other.push({ t: +(performance.now() / 1000).toFixed(1), from: +lastMin.toFixed(3), to: +now.toFixed(3) });
      if (here < lastAboard) log.freed.push({ t: +(performance.now() / 1000).toFixed(1), aboard: here });
      pending = []; lastMin = now; lastAboard = here;
      requestAnimationFrame(settle);
    };
    requestAnimationFrame(settle);
    log.samples = []; log.close = 0;
    setInterval(() => {
      for (const car of game.traffic.cars) if (Math.hypot(car.x - trailer.x, car.y - trailer.y) < 9) { log.close++; break; }
    }, 100);
    setInterval(() => {
      let near = 1e9;
      for (const car of game.traffic.cars) near = Math.min(near, Math.hypot(car.x - trailer.x, car.y - trailer.y));
      log.samples.push([Math.round((performance.now() - log.start) / 1000), +(Math.hypot(game.car.vx, game.car.vy) * 3.6).toFixed(0), Math.round(game.car.x), Math.round(game.car.y), game.traffic.cars.length, Math.round(near)]);
    }, 5000);
    // (a check the log works: at 20 s one traffic car is put 3 m behind the trailer, 8 m/s faster)
    setTimeout(() => {
      const car = game.traffic.cars[0], cosH = Math.cos(trailer.heading), sinH = Math.sin(trailer.heading);
      Object.assign(car, { x: trailer.x - cosH * (trailer.spec.len / 2 + car.spec.len / 2 + 3), y: trailer.y - sinH * (trailer.spec.len / 2 + car.spec.len / 2 + 3),
        heading: trailer.heading, vx: trailer.vx + cosH * 8, vy: trailer.vy + sinH * 8 });
      log.forcedAt = +((performance.now() - log.start) / 1000).toFixed(1);
    }, 20000);
    // scripted extras on the autopilot's own input: a hard brake and a lane weave in turn
    const drive = shared.autoDrv.drive.bind(shared.autoDrv);
    const start = performance.now();
    shared.autoDrv.drive = (car, wallDt, opts) => {
      const inp = drive(car, wallDt, opts), t = (performance.now() - start) / 1000 % 30;
      // (a hard brake from speed, then a lane change to the left and back, every 30 s)
      if (t > 18 && t < 21) { inp.brake = 1; inp.throttle = 0; if (t < 18.05) log.brakes++; }
      if (t > 8 && t < 8.8) { inp.steer = SWAY; if (t < 8.05) log.weaves++; }
      if (t > 8.8 && t < 9.6) inp.steer = -SWAY;
      if (t > 12 && t < 12.8) inp.steer = -SWAY;
      if (t > 12.8 && t < 13.6) inp.steer = SWAY;
      return inp;
    };
    log.state = [shared.started, shared.paused, shared.mode];
    log.ready = true; log.start = start; log.x0 = game.car.x; log.y0 = game.car.y;
  }, [TRAFFIC, SWAY]);
  await page.waitForTimeout(SECONDS * 1000);
  const result = await page.evaluate(async () => {
    const { game } = await import('/src/game/state.ts');
    const log = window.__log;
    return { ...log, travelledM: Math.round(Math.hypot(game.car.x - log.x0, game.car.y - log.y0)),
      wallS: Math.round((performance.now() - log.start) / 1000), pieces: game.car.trailer.load.pieces.map((p) => [+p.strap.toFixed(2), p.aboard]) };
  });
  console.log(JSON.stringify(result));
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
