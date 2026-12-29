// _carstlefield.mjs - A FULL FIELD ON A CARSTLE TRACK (?carstle, Test mode's entry): the player's
// car (the bench driver) and AI cars (EXPERT) off the grid, LAPS laps, every 0.5 s of sim time
// every car is judged: in the moat (the ground under it below -0.4 m), stuck (under 1.8 km/h for
// 8 s once the race is 20 s old), thrown (in the air, over 0.45 s, near a deck). Prints per-event
// lines and the last lap counts. node tools/scratch/_carstlefield.mjs <a|b|c> [ai 19] [laps 2]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const KEY = process.argv[2] || 'b', AI = Number(process.argv[3] || 19), LAPS = Number(process.argv[4] || 2);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 320, height: 200 } })).newPage();
page.setDefaultTimeout(900000);
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
const id = `storyhub-carstle-${KEY}-track`;
await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1`
  + `&homebuy=1&carstle=1&flyfields=1&flylive=1&level=${id}`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(160, 100);
await page.waitForTimeout(1500);
const report = await page.evaluate(([levelId, ai, laps]) => new Promise(async (done) => {
  const game = window.__game;
  const terrain = await import('/src/world/terrain.ts');
  const auto = await import('/src/ai/autodrive.ts');
  const { CLOCK } = await import('/src/world/clock.ts');
  game.launch(levelId, 'hatch-rwd', { ai, diff: 4, aiCars: 'same', laps,
    weather: { mode: 'dry', season: 2 }, time: 12 });
  const driver = auto.createAutoDriver(game.level.subtrack);
  game.input.update = () => driver.drive(game.car);
  const decks = game.level.props.filter((prop) => prop.kind === 'drawbridge');
  const nearDeck = (car) => decks.some((deck) => Math.hypot(car.x - deck.x, car.y - deck.y) < 9);
  const events = [], slow = new Map(), seen = new Set(), prog = new Map(), done_ = new Map();
  const pts = game.level.subtrack.pts;
  const along = (car) => {
    let best = 0, gap = Infinity;
    for (const point of pts) {
      const away = Math.hypot(point.x - car.x, point.y - car.y);
      if (away < gap) [best, gap] = [point.dist, away];
    }
    return best;
  };
  const started = performance.now(), total = game.level.subtrack.totalDist;
  const timer = setInterval(() => {
    const cars = [['player', game.car], ...game.ai.map((entry, i) => ['ai' + i, entry.car])];
    const now = CLOCK.globalS;
    for (const [name, car] of cars) {
      const speed = Math.hypot(car.vx, car.vy) * 3.6;
      const flag = (kind) => { const key = name + kind; if (!seen.has(key)) { seen.add(key);
        events.push(`${kind} ${name} at ${car.x.toFixed(0)},${car.y.toFixed(0)} t=${now.toFixed(0)}`); } };
      const low = terrain.heightAt(car.x, car.y) < -0.4;
      if (low) flag('MOAT');
      else if (seen.has(name + 'MOAT') && !seen.has(name + 'OUT')) {
        seen.add(name + 'OUT');
        events.push(`OUT-OF-MOAT ${name} at ${car.x.toFixed(0)},${car.y.toFixed(0)} t=${now.toFixed(0)}`);
      }
      if (now > 20 && speed < 1.8) {
        slow.set(name, (slow.get(name) || 0) + 0.5);
        if (slow.get(name) > 8) flag('STUCK');
      } else {
        slow.set(name, 0);
        if (seen.has(name + 'STUCK') && speed > 15 && !seen.has(name + 'FREE')) {
          seen.add(name + 'FREE');
          events.push(`FREE ${name} at ${car.x.toFixed(0)},${car.y.toFixed(0)} t=${now.toFixed(0)}`);
        }
      }
      if ((car.air || 0) > 0.45 && nearDeck(car)) flag('THROWN');
    }
    for (const [name, car] of cars) {
      const at = along(car), before = prog.get(name);
      if (before !== undefined && before > total * 0.8 && at < total * 0.2) {
        done_.set(name, (done_.get(name) || 0) + 1);
      }
      prog.set(name, at);
    }
    const finishers = cars.filter(([name]) => (done_.get(name) || 0) >= laps).length;
    if (finishers >= cars.length * 0.85 || performance.now() - started > 780000) {
      clearInterval(timer);
      done({ events, seconds: +CLOCK.globalS.toFixed(0), cars: cars.length, finishers,
        lapsOf: Object.fromEntries(cars.map(([name]) => [name, done_.get(name) || 0])), total });
    }
  }, 500);
}), [id, AI, LAPS]);
console.log('field', KEY, JSON.stringify(report));
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
