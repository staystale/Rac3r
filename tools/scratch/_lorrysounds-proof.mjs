// _lorrysounds-proof.mjs - ?lorrysounds IN THE REAL GAME (fake time): the sfx asks, with times.
//  P: the player's lorry (scanyah-r450) at 20 m/s brakes to a stop, reverses 5 s, stops.
//  A: an AI racer given a lorry's spec, held with the same inputs.
//  T: a traffic bus (highway) braked to a stop then pushed backwards.
//  C: six reversing buses near you: the beepers sounding at once.
// [CHECK_PORT=8192] node tools/scratch/_lorrysounds-proof.mjs <part: P|A|T|C> [query]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel } from '../lib/determinism.mjs';

const [part = 'P', query = '&lorrysounds=1'] = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true,
  hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.addInitScript(installDeterminism);
const level = part === 'T' || part === 'C' ? 'highway' : 'thruston';
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}`
  + `${query}&skip=world,ground,car`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { window.__rt.seed(5); dispatchEvent(new KeyboardEvent('keydown',
  { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, [level, { ai: part === 'C' ? 6 : 3,
  car: part === 'P' ? 'scanyah-r450' : 'hatch-rwd', weather: { mode: 'dry', season: 2 } }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => window.__rt.step(300));

const log = await page.evaluate(async ([which]) => {
  const audio = await import('/src/audiosfx.ts');
  const game = window.__game, rt = window.__rt;
  audio.takeReportSfx();
  const out = [];
  let frame = 0;
  const speedOf = (car) => Math.hypot(car.vx, car.vy);
  const alongOf = (car) => car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
  const NONE = { throttle: 0, brake: 0, handbrake: 0, reverse: 0 };
  const note = (who, car) => {
    for (const ask of audio.takeReportSfx()) {
      out.push(`t=${(frame / 60).toFixed(2)}s ${who} ${ask.event} speed ${speedOf(car).toFixed(1)}`
        + ` along ${alongOf(car).toFixed(1)}`);
    }
  };
  const run = (who, car, seconds, input) => {
    for (let tick = 0; tick < seconds * 60; tick++) {
      if (input) input(car);
      rt.step(1);
      frame++;
      note(who, car);
    }
  };
  const launch = (car, mps) => {
    car.vx = Math.cos(car.heading) * mps;
    car.vy = Math.sin(car.heading) * mps;
  };
  const drive = (who, car, hold) => {
    launch(car, 20);
    out.push('start speed ' + speedOf(car).toFixed(1) + ' heading ' + car.heading.toFixed(2));
    run(who, car, 0.5, () => hold({ throttle: 1, brake: 0, reverse: 0 }));
    out.push(`-- ${who}: after 0.5 s speed ${speedOf(car).toFixed(1)}; brake to a stop`);
    run(who, car, 12, () => hold({ throttle: 0, brake: 1, reverse: 0 }));
    out.push(`-- ${who}: stopped at ${speedOf(car).toFixed(2)}; reverse 5 s`);
    run(who, car, 5, () => hold({ throttle: 0, brake: 0, reverse: 1 }));
    out.push(`-- ${who}: stop again`);
    run(who, car, 6, () => hold({ throttle: 0, brake: 1, reverse: 0 }));
    out.push(`-- ${who}: wait 4 s at rest`);
    run(who, car, 4, () => hold({ throttle: 0, brake: 1, reverse: 0 }));
  };
  if (which === 'P') {
    game.input.update = () => ({ ...game.__hold, shiftUp: false, shiftDown: false,
      steer: 0, handbrake: 0 });
    game.__hold = NONE;
    drive('player', game.car, (input) => { game.__hold = input; });
  } else if (which === 'A') {
    const entry = game.ai[0];
    entry.car.spec = { ...entry.car.spec, id: 'scanyah-r450' };
    drive('ai-rig', entry.car, (input) => {
      entry.held = { steer: 0, handbrake: 0, shiftUp: false, shiftDown: false, ...input };
    });
  }
  if (which === 'T' || which === 'C') {
    // the traffic's own step drives a slot at its cruise: the bus's velocity is a getter the
    // traffic cannot write, so the game's own sound step reads the speeds given here
    const slots = game.traffic.list.filter((slot) => !slot.parked)
      .sort((one, two) => Math.hypot(one.car.x - game.car.x, one.car.y - game.car.y)
        - Math.hypot(two.car.x - game.car.x, two.car.y - game.car.y)).slice(0, which === 'C' ? 6 : 1);
    out.push('buses: ' + slots.length + ' at m ' + slots.map((slot) => Math.hypot(
      slot.car.x - game.car.x, slot.car.y - game.car.y).toFixed(0)).join(' '));
    const forced = { mps: 0 };
    for (const slot of slots) {
      const car = slot.car;
      car.spec = { ...car.spec, id: 'routemonster' };
      Object.defineProperty(car, 'vx', { get: () => Math.cos(car.heading) * forced.mps,
        set: () => {}, configurable: true });
      Object.defineProperty(car, 'vy', { get: () => Math.sin(car.heading) * forced.mps,
        set: () => {}, configurable: true });
    }
    const phases = [[0.5, 20], [2, 0], [5, -3], [2, 0]];
    for (const [seconds, mps] of phases) {
      out.push('-- speed along ' + mps + ' for ' + seconds + ' s');
      for (let tick = 0; tick < seconds * 60; tick++) {
        forced.mps = mps;
        rt.step(1);
        frame++;
        for (const ask of audio.takeReportSfx()) {
          out.push('t=' + (frame / 60).toFixed(2) + 's ' + ask.event);
        }
      }
    }
  }
  return out;
}, [part]);
console.log(log.join('\n'));
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await ctx.close();
await browser.close();
server.stop?.();
