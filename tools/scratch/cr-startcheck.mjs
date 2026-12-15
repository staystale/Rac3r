// cr-startcheck.mjs - ?startsound IN THE REAL GAME: each start case fires exactly once with the
// right clip, a reset / repair of a running car fires none, an EV none. Reads the sfx asks
// (audiosfx.ts takeReportSfx) the game's own code makes.
//   CHECK_PORT=8192 node tools/scratch/cr-startcheck.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS, launchLevel, installDriver } from '../lib/determinism.mjs';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true,
  hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.addInitScript(installDeterminism);
const query = process.env.QUERY ?? '&startsound=1&parkedsys=1&enginedeath=1&dev=1';
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=thruston${query}&skip=world,ground,car`);
await page.waitForFunction('window.__game && window.__rt', null, { polling: 50, timeout: 30000 });
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(() => { window.__rt.seed(5); dispatchEvent(new KeyboardEvent('keydown',
  { key: 'x' })); window.__rt.step(10); });
await page.evaluate(launchLevel, ['thruston', { ai: 3, weather: { mode: 'dry', season: 2 } }]);
await page.waitForTimeout(SETTLE_MS);
await page.evaluate(installDriver);
await page.evaluate(() => window.__rt.step(120));
const rows = await page.evaluate(async () => {
  const standing = await import('/src/ai/standing.ts');
  const sfxMod = await import('/src/audiosfx.ts');
  const damage = await import('/src/damage.ts');
  const heat = await import('/src/physics/engineheat.ts');
  const vehicle = await import('/src/vehicle.ts');
  window.__fuel = (await import('/src/game/startsounds.ts')).startEventOf;
  const game = window.__game, you = game.car;
  const out = [];
  const asks = () => sfxMod.takeReportSfx().map((entry) => entry.event).filter((name) => name.startsWith('start-'));
  const dummy = (id) => ({ x: you.x + 20, y: you.y, spec: { id } });
  asks();
  const check = (name, expected, run) => {
    asks();
    run();
    const got = asks();
    out.push({ name, expected: expected.join(',') || '-', got: got.join(',') || '-',
      ok: got.join() === expected.join() });
  };
  check('request wake, petrol', ['start-petrol'], () => {
    const car = dummy('madza-free');
    standing.parkCar(car, { request: true }, 'cr');
    standing.wakeCar(car, { request: true });
  });
  check('timer wake + release after START_S, diesel tractor', ['start-diesel'], () => {
    const car = dummy('tractor');
    standing.parkCar(car, { timer: 2 }, 'cr');
    for (let i = 0; i < 400; i++) standing.tickStanding(car, 0.01);
  });
  check('event (crime) wake, rotary RX-7 uses petrol', ['start-petrol'], () => {
    const car = dummy('madza-rx7');
    standing.parkCar(car, { event: 'crime' }, 'cr');
    standing.wakeCar(car, { event: 'crime' });
  });
  check('wrong trigger wakes nothing', [], () => {
    const car = dummy('madza-free');
    standing.parkCar(car, { event: 'crime' }, 'cr');
    standing.wakeCar(car, { request: true });
  });
  check('woken twice fires once', ['start-diesel'], () => {
    const car = dummy('scanyah-r450');
    standing.parkCar(car, { request: true }, 'cr');
    standing.wakeCar(car, { request: true });
    standing.wakeCar(car, { request: true });
  });
  check('releaseCar of a parked lorry', ['start-diesel'], () => {
    const car = dummy('scanyah-r450');
    standing.parkCar(car, { none: true }, 'cr');
    standing.releaseCar(car);
  });
  check('releaseCar of a car that was running', [], () => {
    standing.releaseCar(dummy('madza-free'));
  });
  check('EV woken: none', [], () => {
    const car = dummy('tesla-m3');
    standing.parkCar(car, { request: true }, 'cr');
    standing.wakeCar(car, { request: true });
  });
  const ai = game.ai[0].car;
  check('real AI car parked then woken', [window.__fuel(ai.spec.id)], () => {
    standing.parkCar(ai, { request: true }, 'cr');
    standing.wakeCar(ai, { request: true });
    standing.releaseCar(ai);
  });
  check('RESET of a running AI car: none', [], () => { vehicle.reset(ai, ai.x, ai.y, ai.heading); });
  check('your engine killed then repaired (reset): once', [window.__fuel(you.spec.id)], () => {
    heat.killEngine(you, 'a');
    if (!you.engDead) throw new Error('not dead');
    damage.repair(you);
  });
  check('repair of a running engine: none', [], () => { damage.repair(you); });
  check('RESET of your running car: none', [], () => { vehicle.reset(you, you.x, you.y, you.heading); });
  return out;
}, null).catch((err) => [{ name: 'ERROR ' + err.message, ok: false, expected: '', got: '' }]);
let bad = 0;
for (const row of rows) {
  if (!row.ok) bad++;
  console.log(`${row.ok ? 'ok  ' : 'FAIL'} ${row.name.padEnd(58)} expected ${row.expected.padEnd(13)} got ${row.got}`);
}
console.log(`page errors: ${errors.length ? errors.join(' | ') : 'none'}; failing cases: ${bad}`);
await browser.close();
server.stop();
process.exit(bad || errors.length ? 1 : 0);
