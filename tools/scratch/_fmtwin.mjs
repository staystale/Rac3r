// _fmtwin.mjs PARAMS [SECONDS] - THE SEMI WITH TEN CARS OF YOUR OWN, the first a Fjord Kar: taps the cars
// one after another as a player does (the garage and back), and after every step lists every pair of
// cars whose middles are under 2.4 m apart, with what each car is (yours, a parked one, traffic)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { stockLevels } from '../../src/carlevels.ts';
const params = process.argv[2], waitS = Number(process.argv[3] || 60);
const IDS = ['fjord-kar', 'coarsa-c', 'swiff-s1600', 'citrone-c2s16', 'pugoat-106', 'renolt-twingo1',
  'toyoter-aygoh', 'cinq-gtturbo', 'pugoat-107', 'toyoter-chasah'].filter((id) => stockLevels(id));
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'rich', money: 90000, rep: 300,
  licences: ['driving'], done: ['tc1', 'tc2'], tried: true, started: true, home: 'semi',
  cards: { homes: ['flat', 'terrace', 'semi'], offers: [], guides: ['garage'] },
  owned: IDS.map((carId, i) => ({ id: 'c' + (i + 1), carId, condition: 'fair',
    levels: stockLevels(carId), uses: i * 3 })), pick: IDS.at(-1) } };
const server = await startServer(), browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 440, height: 746 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 1 });
await page.addInitScript((data) => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
  localStorage.setItem('carsim.story.v1', JSON.stringify(data));
}, store);
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto(server.url + '/?' + params + '&menu=1&noaudio=1&guide=0&loadscreen=0', { timeout: 120000 });
await page.locator('button.tapbtn').first().click({ timeout: 30000, force: true }).catch(() => 0);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
await page.waitForTimeout(4000);
await page.locator('#menu button', { hasText: /^STORY/ }).first().click();
await page.waitForFunction("window.__game.level?.id === 'storyhub-semi' && document.querySelector('.hmenu')",
  null, { timeout: 180000 });
await page.waitForTimeout(6000);
let shots = 0, backs = 0;
const look = async (tag) => {
  const found = await page.evaluate((ids) => {
    const game = window.__game, all = [];
    const add = (what, car) => all.push({ what, id: String(car.spec.id), x: +car.x.toFixed(2), y: +car.y.toFixed(2),
      h: +car.heading.toFixed(2) });
    add('YOURS', game.car);
    for (const entry of game.traffic.parked) add(entry.isHome ? 'home' : 'bay', entry.car);
    for (const slot of game.traffic.list) if (!slot.parked) add('traffic', slot.car);
    for (const each of game.traffic.roamWorld()?.cars ?? []) add('roaming', each.car);
    for (const each of game.ai) add('ai', each.car);
    if (game.ghostCar) add('ghost', game.ghostCar);
    const pairs = [];
    all.forEach((one, i) => all.slice(i + 1).forEach((two) => {
      if (Math.hypot(one.x - two.x, one.y - two.y) < 2.4) pairs.push([one, two]);
    }));
    return { pairs, cars: all.length, yours: all[0], extra: all.filter((each) => !['home', 'YOURS', 'bay'].includes(each.what)),
      twice: all.filter((one, i) => one.what !== 'ghost' && ids.includes(one.id)
        && all.some((two, j) => j !== i && two.id === one.id)) };
  }, IDS);
  if (found.twice.length) console.log('  TWICE', JSON.stringify(found.twice));
  console.log(tag, JSON.stringify(found.yours), found.cars, 'extra', JSON.stringify(found.extra).slice(0, 260));
  if (found.pairs.length) {
    console.log('  CLOSE', JSON.stringify(found.pairs));
    await page.screenshot({ path: `../_twin-${++shots}.png` });
  }
};
await look('arrived');
// (many due wakes at once: whichever parked cars may be woken drive off now, not after minutes)
const force = () => page.evaluate(() => {
  const world = window.__game.traffic.roamWorld();
  if (!world) return 'no world';
  world.moving = [0, 9];
  for (let i = 0; i < 6; i++) world.balance.events.push({ at: 0, who: null });
  return 'forced';
});
for (const index of [7, 9, 0, 1, 0, 9, 0]) {
  console.log(await force());
  await page.waitForTimeout(2500);
  await look('after the wakes');
  await page.evaluate((nth) => document.querySelectorAll('#menu .htap')[nth]?.click(), index);
  await page.waitForTimeout(4500);
  await look('tapped ' + index);
  await page.evaluate(() => [...document.querySelectorAll('#menu button')].find((each) =>
    /BACK/.test(each.textContent))?.click());
  await page.waitForTimeout(4500);
  await look('back');
  await page.screenshot({ path: `../_twin-back${index}-${++backs}.png` });
}
for (let s = 0; s < waitS; s += 5) {
  await page.waitForTimeout(5000);
  await look('t' + s);
}
console.log('pictures', shots, 'errors', errors.length, errors[0] ?? '');
await browser.close();
process.exit(0);
