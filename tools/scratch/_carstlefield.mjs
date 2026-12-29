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
  const events = [], slow = new Map(), air = new Map(), seen = new Set();
  const started = performance.now(), total = game.level.subtrack.totalDist;
  const timer = setInterval(() => {
    const cars = [['player', game.car], ...game.ai.map((entry, i) => ['ai' + i, entry.car])];
    const now = CLOCK.globalS;
    for (const [name, car] of cars) {
      const speed = Math.hypot(car.vx, car.vy) * 3.6;
      const flag = (kind) => { const key = name + kind; if (!seen.has(key)) { seen.add(key);
        events.push(`${kind} ${name} at ${car.x.toFixed(0)},${car.y.toFixed(0)} t=${now.toFixed(0)}`); } };
      if (terrain.heightAt(car.x, car.y) < -0.4) flag('MOAT');
      if (now > 20 && speed < 1.8) {
        slow.set(name, (slow.get(name) || 0) + 0.5);
        if (slow.get(name) > 8) flag('STUCK');
      } else slow.set(name, 0);
      if ((car.air || 0) > 0.45 && nearDeck(car)) flag('THROWN');
    }
    const lapsNow = cars.map(([name, car]) => (car.lap ?? 0));
    if (game.finished || performance.now() - started > 780000) {
      clearInterval(timer);
      done({ events, seconds: +CLOCK.globalS.toFixed(0), finished: !!game.finished,
        lapsOf: Object.fromEntries(cars.map(([name, car]) => [name, car.lap ?? null])), total });
    }
  }, 500);
}), [id, AI, LAPS]);
console.log('field', KEY, JSON.stringify(report));
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
