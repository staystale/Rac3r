// _n69start.mjs - START ROUND 2 split: a made save with a series at round 2 in a car that suits it
// (the button is checked enabled before it is timed), the tap profiled at CPU x1 or x4: the time in
// startRound and in the parts of it (the fee and save, the field, the tune), and in the launch.
//   SAVE=file LINK=normal CPU=4 CHECK_PORT=8191 node tools/scratch/_n69start.mjs
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const sets = JSON.parse(readFileSync(new URL('../lib/linkflags.json', import.meta.url), 'utf8'));
const params = sets[process.env.LINK || 'normal'].map((name) => name + '=1').join('&');
const code = readFileSync(process.env.SAVE, 'utf8').trim();
const CPU = Number(process.env.CPU || 4), TAIL = '&menu=1&noaudio=1&bundle=0';
const NAMES = ['startRound', 'takeEventFee', 'autoSave', 'roundRules', 'fieldOfRound', 'frontOf',
  'blendOfField', 'withGradedCars', 'withBlendCars', 'tuneOfRound', 'typesOfRound', 'lineOfRound',
  'carRangeOf', 'evenSteps', 'buildWithin', 'blendBuild', 'isOfClass', 'partsWorth', 'slowEnough', 'middleStock', 'buildParts', 'withRankCars', 'limitsOfCar', 'paceFigure', 'specAt', 'ownLimitOf', 'carLimitOf', 'fitsEvent', 'racingLine', 'buildLine', 'startField', 'spawnAI'];
const server = await startServer(), browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 440, height: 746 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 2 });
await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const cdp = await page.context().newCDPSession(page);
const tap = (words) => page.evaluate((text) => {
  const hit = [...document.querySelectorAll('button')].find((each) => each.offsetParent
    && each.innerText.toUpperCase().trim().startsWith(text));
  if (hit) hit.click();
  return !!hit;
}, words);
await page.goto(server.url + '/?' + params + TAIL, { timeout: 120000 });
await page.locator('button.tapbtn').first().click({ timeout: 90000, force: true })
  .catch(() => undefined);
await page.waitForTimeout(6000);
for (const step of ['STORY', 'PASTE A SAVE CODE', 'CODE', 'LOAD']) {
  if (step === 'CODE') await page.locator('textarea:visible').first().fill(code);
  else await tap(step);
  await page.waitForTimeout(2500);
}
await page.waitForTimeout(12000);
const made = await page.evaluate(async () => {
  const { storyStore, autoSave } = await import('/src/story/store.ts');
  const { EVENTS } = await import('/src/story/events.ts');
  const { suitableCars } = await import('/src/story/eventcar.ts');
  const save = storyStore().save;
  for (const event of EVENTS) {
    if (event.coming || event.venues.length < 3 || event.rivals < 3 || event.ladder) continue;
    const fits = suitableCars(event, save.owned);
    if (!fits.length) continue;
    const car = fits[0];
    save.events = { ...(save.events ?? {}), [event.id]: { season: 1, paid: true, dealt: save.rep,
      places: [2], pts: [12], best: [], bonus: false, rv: Array.from({ length: event.rivals },
        (_each, at) => 8 + at), top: 0, last: 0, carUid: car.id, four: true, own: true,
      fit: true } };
    save.pick = car.carId;
    autoSave();
    return { event: event.id, car: car.carId, cars: save.owned.length };
  }
  return null;
});
console.log('MADE', JSON.stringify(made));
await page.goto(server.url + '/?' + params + TAIL, { timeout: 120000 });
await page.locator('button.tapbtn').first().click({ timeout: 90000, force: true })
  .catch(() => undefined);
await page.waitForTimeout(6000);
await tap('STORY');
await page.waitForTimeout(20000);
console.log('SCREEN', await page.evaluate(() => (document.querySelector('#menu')?.innerText ?? '')
  .replace(/\s+/g, ' ').slice(0, 120)));
const state = () => page.evaluate(() => [...document.querySelectorAll('button')].filter((each) =>
  each.innerText.startsWith('START')).map((each) => each.innerText.trim() + ' locked='
  + each.classList.contains('is-locked')).join(' ; '));
console.log('BUTTONS', await state());
await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
await cdp.send('Profiler.enable');
await cdp.send('Profiler.start');
await page.evaluate(() => {
  window.__tasks = [];
  new PerformanceObserver((list) => window.__tasks.push(...list.getEntries().map((each) =>
    [Math.round(each.startTime), Math.round(each.duration)]))).observe({ type: 'longtask' });
  window.__tapAt = Math.round(performance.now());
  [...document.querySelectorAll('button')].find((each) => each.innerText.startsWith('START ROUND'))
    ?.click();
});
await page.waitForTimeout(30000);
const { profile } = await cdp.send('Profiler.stop');
const nodes = new Map(profile.nodes.map((node) => [node.id, node]));
const parent = new Map();
for (const node of profile.nodes) for (const child of node.children ?? []) parent.set(child, node.id);
const own = new Map();
profile.samples.forEach((id, at) => own.set(id, (own.get(id) || 0) + (profile.timeDeltas[at] || 0)));
const inclusive = new Map();
for (const [id, us] of own) {
  const done = new Set();
  for (let at = id; at !== undefined; at = parent.get(at)) {
    const name = nodes.get(at).callFrame.functionName;
    if (!done.has(name)) {
      done.add(name);
      inclusive.set(name, (inclusive.get(name) || 0) + us);
    }
  }
}
for (const name of NAMES) console.log(name.padEnd(16), Math.round((inclusive.get(name) || 0) / 1000), 'ms');
const top = [...inclusive].sort((one, two) => two[1] - one[1]).filter(([name]) => name
  && !NAMES.includes(name)).slice(0, 25).map(([name, us]) => name + ' ' + Math.round(us / 1000));
console.log('TOP', top.join(' | '));
const tasks = await page.evaluate(() => ({ tap: window.__tapAt, list: window.__tasks }));
const after = tasks.list.filter(([at]) => at >= tasks.tap);
console.log('LONG TASKS after the tap', after.length, 'longest', Math.max(0, ...after.map(([, ms]) => ms)),
  'first 8', JSON.stringify(after.slice(0, 8).map(([at, ms]) => [at - tasks.tap, ms])));
console.log('NOW', await page.evaluate(() => (document.querySelector('#menu')?.innerText ?? 'no menu')
  .replace(/\s+/g, ' ').slice(0, 60)), '| level', await page.evaluate(() =>
  window.__game?.level?.id));
console.log('errors', errors.length, errors[0] ?? '');
await browser.close();
server.stop();
process.exit(0);
