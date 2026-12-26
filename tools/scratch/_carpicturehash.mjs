// _carpicturehash.mjs - a hash of car pictures by the game's own drawing (render/cars.ts), to prove
// a change to it draws the same: every roster car whole (standing, steering and braking) and hurt,
// on the garage's lift and from both sides, and the cars standing at the Story home as they are.
// node tools/scratch/_carpicturehash.mjs <file.json>   writes it, or compares with it when it exists
// (RAC3R_QUERY=story=1,... the switches)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const FILE = process.argv[2];
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
await context.addInitScript(() => {
  const cars = ['yawris-xp90', 'fiester-mk7', 'hatch-rwd'];
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: { v: 1,
    diff: 'game', money: 60, rep: 1, licences: ['driving'], done: ['tc5', 'hw-first'], tried: true,
    started: true, owned: cars.map((carId, i) => ({ id: 'c' + i, carId, condition: 'fair',
      levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 5 } })) } }));
});
const page = await context.newPage(), errors = [];
// (a busy PC: the menu can take minutes to answer)
page.setDefaultTimeout(300000);
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0&bundle=0${extraQuery()}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 300000, polling: 500 });
await page.waitForTimeout(1500);
await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
await page.waitForFunction("window.__game.level.id === 'storyhub'", null,
  { timeout: 240000, polling: 500 });
await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase', null,
  { timeout: 240000, polling: 500 });
await page.waitForTimeout(3000);
const hashes = await page.evaluate(async () => {
  const [{ createCars }, { createCarSprite }, { createCarDamage }, { ROSTER }, { makeCar }] =
    await Promise.all(['/src/render/cars.ts', '/src/render/carsprite.ts',
      '/src/render/cardamage.ts', '/src/cars.ts', '/src/vehicle.ts'].map((path) => import(path)));
  const clockNow = 5000;
  performance.now = () => clockNow;
  const cars = createCars({ ctx: null, W: 844, H: 390 }, {}, { PPMz: () => 20,
    toScreenX: () => 0, toScreenY: () => 0, ...createCarSprite(), ...createCarDamage() });
  const hashOf = (canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    let hash = 5381;
    for (const byte of data) hash = ((hash * 33) ^ byte) >>> 0;
    return hash + ':' + canvas.width + 'x' + canvas.height;
  };
  const out = {};
  const picture = (car) => hashOf(cars.paintCarPicture(car, 3).canvas);
  for (const row of ROSTER) {
    const car = makeCar(row.id);
    out[row.id + ' whole'] = picture(car);
    Object.assign(car, { delta: 0.3, brake: 1, lightsOn: true });
    out[row.id + ' turning'] = picture(car);
    out[row.id + ' lift'] = hashOf(cars.pixelCarWithWheels(car.spec).c);
    for (const flank of ['left', 'right']) {
      out[row.id + ' ' + flank] = hashOf(cars.sideView(car.spec, flank).c);
    }
    const hurt = makeCar(row.id);
    Object.assign(hurt, { dmg: [0.8, 0.4, 0, 0.3], crushL: [0.7, 0.3, 0, 0.1],
      crushS: [0.3, 0, 0, 0.3], roofDmg: 0.2, wheelOff: [false, true, false, false],
      partLost: 'wing:0,boot:4,spoiler:4', _dsp: null });
    out[row.id + ' hurt'] = picture(hurt);
  }
  const game = window.__game;
  const atHome = [game.car, ...game.traffic.parked.filter((each) => each.isHome)
    .map((each) => each.car)];
  atHome.forEach((car, i) => { out['home ' + i + ' ' + car.spec.id] = picture(car); });
  return out;
});
const names = Object.keys(hashes);
if (existsSync(FILE)) {
  const before = JSON.parse(readFileSync(FILE, 'utf8'));
  const changed = names.filter((name) => before[name] !== hashes[name]);
  console.log('car pictures: ' + names.length + ' of ' + Object.keys(before).length + ', '
    + (changed.length ? changed.length + ' DIFFERENT: ' + changed.slice(0, 20).join(' | ')
      : 'ALL SAME'), names.filter((name) => name.startsWith('home')).join(' | '),
  'distinct ' + new Set(Object.values(hashes)).size);
} else {
  writeFileSync(FILE, JSON.stringify(hashes));
  console.log('car pictures: saved ' + names.length);
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
