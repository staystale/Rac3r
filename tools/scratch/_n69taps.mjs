// _n69taps.mjs - how long every Story menu button takes: the longest gap between frames in the 2.5 s
// after a tap (CPU x4, phone size, the normal link's switches, the owner's save), slowest first.
// The menus are walked from the Story home down three levels; buttons that spend money, start a
// race or change the save are not pressed. A button over 80 ms also gets its own profile: the
// functions with the most time of their own, and the time under the main entry points.
// The button handler's own time is read too (the press blink's timer, 160 ms, is wrapped): it is
// what the phone report lists as a slow tap. The page is served as modules (bundle=0) so the
// profile has names.
//   SAVE=C:/path/to/code.txt LINK=normal CHECK_PORT=8191 node tools/scratch/_n69taps.mjs
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const sets = JSON.parse(readFileSync(new URL('../lib/linkflags.json', import.meta.url), 'utf8'));
const params = sets[process.env.LINK || 'normal'].map((name) => name + '=1').join('&');
const code = readFileSync(process.env.SAVE, 'utf8').trim();
const MAX_ROWS = Number(process.env.MAXROWS || 5), AFTER_MS = 2500, SLOW_MS = 30, SLOW_GAP_MS = 150, DEPTH = 3;
// (buttons that move money, start something or change the save are never pressed)
const SKIP = /START|BUY|SELL|BAIL|ACCEPT|REPAIR|SAVE|RESTART|PAY|TAKE|SHOW THEM|OFFER|CONFIRM|LOAN|MORTGAGE|DELETE|MAIN MENU|TEST DRIVE|PASS|RETRY|RESET|WIPE|CODE|CLEAR|FIT|NEW SET|STAND|MOVE|HOME \d|PICK|CHOOSE|SET$/;
const server = await startServer(), browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 440, height: 746 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 2 });
await page.addInitScript(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
  const later = window.setTimeout.bind(window);
  window.__handlerMs = -1;
  window.setTimeout = (call, ms, ...rest) => (ms === 160 && typeof call === 'function'
    ? later(() => {
      const began = performance.now();
      call(...rest);
      window.__handlerMs = Math.round(performance.now() - began);
    }, ms) : later(call, ms, ...rest));
});
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const cdp = await page.context().newCDPSession(page);

const labels = () => page.evaluate(() => [...document.querySelectorAll('#menu button, button')]
  .filter((each) => each.offsetParent && !each.closest('#hud')).map((each) => each.innerText
    .trim().split('\n')[0].trim().toUpperCase()).filter((text) => text));
const screenOf = () => page.evaluate(() => (document.querySelector('#menu')?.innerText ?? '')
  .replace(/\s+/g, ' ').slice(0, 50));
/** Taps the first visible button that starts with the words; the longest frame gap after it. */
const tap = (words, length = AFTER_MS) => page.evaluate(async ([text, span]) => {
  const hit = [...document.querySelectorAll('button')].find((each) => each.offsetParent
    && each.innerText.toUpperCase().trim().startsWith(text));
  if (!hit) return -1;
  let last = performance.now(), most = 0;
  const end = last + span;
  hit.click();
  while (last < end) {
    await new Promise((done) => requestAnimationFrame(done));
    const now = performance.now();
    most = Math.max(most, now - last);
    last = now;
  }
  return Math.round(most);
}, [words, length]);

await page.goto(server.url + '/?' + params + '&menu=1&noaudio=1&bundle=0', { timeout: 120000 });
await page.locator('button.tapbtn').first().click({ timeout: 90000, force: true })
  .catch(() => undefined);
await page.waitForTimeout(6000);
for (const step of ['STORY', 'PASTE A SAVE CODE', 'CODE', 'LOAD']) {
  if (step === 'CODE') await page.locator('textarea:visible').first().fill(code);
  else await tap(step);
  await page.waitForTimeout(2500);
}
await page.waitForTimeout(15000);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await cdp.send('Profiler.enable');

const rows = [], seen = new Set();
/** One tap with a profile; the profile kept when the tap was slow. */
async function measure(path, words, length = AFTER_MS) {
  await cdp.send('Profiler.start');
  await page.evaluate(() => { window.__handlerMs = -1; });
  const gap = await tap(words, length);
  const { profile } = await cdp.send('Profiler.stop');
  const handler = await page.evaluate(() => window.__handlerMs);
  const row = { path: path.join(' > '), gap, handler, screen: await screenOf() };
  if (handler > SLOW_MS || gap > SLOW_GAP_MS) row.top = topOf(profile);
  rows.push(row);
  return gap;
}
/** The functions with most time of their own, and the inclusive time under chosen entry points. */
function topOf(profile) {
  const own = new Map(), nodes = new Map(profile.nodes.map((node) => [node.id, node]));
  const step = profile.timeDeltas;
  profile.samples.forEach((id, at) => own.set(id, (own.get(id) || 0) + (step[at] || 0)));
  const named = (node) => (node.callFrame.functionName || '(anon)') + ' '
    + node.callFrame.url.split('/').pop() + ':' + node.callFrame.lineNumber;
  const byName = new Map();
  for (const [id, us] of own) byName.set(named(nodes.get(id)), (byName.get(named(nodes.get(id)))
    || 0) + us);
  const parent = new Map();
  for (const node of profile.nodes) for (const child of node.children ?? []) parent.set(child, node.id);
  const inclusive = new Map();
  for (const [id, us] of own) {
    const done = new Set();
    for (let at = id; at !== undefined; at = parent.get(at)) {
      const name = named(nodes.get(at));
      if (done.has(name)) continue;
      done.add(name);
      inclusive.set(name, (inclusive.get(name) || 0) + us);
    }
  }
  const pick = (map, count, skip = /^\((root|program|idle|garbage)|drawImage|frame |loop /) => [...map]
    .filter(([name]) => !skip.test(name)).sort((one, two) => two[1] - one[1]).slice(0, count)
    .map(([name, us]) => Math.round(us / 1000) + ' ' + name);
  // (the menu's and the story's own code under the tap, the frame loop left out)
  const menuCode = new Map([...inclusive].filter(([name]) => process.env.ALLFRAMES || /(menu|story|events?|eventcard|ownlimits|\bgame)\w*\.ts:|storyscreens|widgets/.test(name)));
  return { own: pick(byName, 8), inclusive: pick(menuCode, 16) };
}
/** Presses the first back button of the screen. */
const back = async () => (await tap('◀')) >= 0;

/** Walks the buttons of the screen we are on, then the screens behind them. */
async function walk(path, depth) {
  const here = await screenOf(), list = [...new Set(await labels())];
  let pressed = 0;
  for (const label of list) {
    // (a long list of rows: the first few only)
    if (pressed >= MAX_ROWS) break;
    const key = path.join('>') + '>' + label;
    if (label.startsWith('◀') || SKIP.test(label) || seen.has(key) || label.length > 40) continue;
    seen.add(key);
    pressed++;
    const before = await screenOf();
    await measure([...path, label], label);
    await page.waitForTimeout(400);
    const after = await screenOf();
    if (after === before) continue;
    if (depth < DEPTH) await walk([...path, label], depth + 1);
    await measure([...path, label, '◀ BACK'], '◀');
    await page.waitForTimeout(800);
    if ((await screenOf()) !== here) {
      console.log('NOT BACK', path.join(' > '), label, '|', here, '|', await screenOf());
      if (!(await back()) || (await screenOf()) !== here) return;
    }
  }
}
await walk(['HOME'], 1);
// START ROUND 2: a championship under way is written into the save, the page opened again on it
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
await page.evaluate(async () => {
  const { storyStore, autoSave } = await import('/src/story/store.ts');
  const save = storyStore().save, car = save.owned[0];
  save.events = { ...(save.events ?? {}), 'bumper-to-bumper': { season: 1, paid: true, dealt: 30,
    places: [2], pts: [12], best: [], bonus: false, rv: [8, 9, 10], top: 0, last: 0,
    carUid: car.id } };
  save.pick = car.carId;
  autoSave();
});
await page.goto(server.url + '/?' + params + '&menu=1&noaudio=1&bundle=0', { timeout: 120000 });
await page.locator('button.tapbtn').first().click({ timeout: 90000, force: true })
  .catch(() => undefined);
await page.waitForTimeout(6000);
await tap('STORY');
await page.waitForTimeout(18000);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
if ((await labels()).some((text) => text.startsWith('START ROUND'))) {
  await measure(['START ROUND'], 'START ROUND', 12000);
  console.log('AFTER START ROUND buttons:', (await labels()).join(' / '));
  // (the card's own start: the level builds behind it; the tasks that stand longer than 50 ms)
  await page.evaluate(() => {
    window.__tasks = [];
    new PerformanceObserver((list) => window.__tasks.push(...list.getEntries().map((each) =>
      [Math.round(each.startTime), Math.round(each.duration)]))).observe({ type: 'longtask',
      buffered: false });
  });
  const labelsNow = await labels();
  console.log('START BUTTON', await page.evaluate(() => [...document.querySelectorAll('button')]
    .filter((each) => each.innerText.startsWith('START')).map((each) => each.className
      + ' | ' + each.getAttribute('aria-disabled')).join(' ; ')));
  // (the saved car does not suit the event in this save: the button is opened to time the code)
  await page.evaluate(() => document.querySelectorAll('button.is-locked').forEach((each) => {
    if (each.innerText.startsWith('START')) each.classList.remove('is-locked');
  }));
  console.log('AUTOSAVE ms at x4', await page.evaluate(async () => {
    const { autoSave } = await import('/src/story/store.ts'), took = [];
    for (let at = 0; at < 3; at++) {
      const began = performance.now();
      autoSave();
      took.push(Math.round(performance.now() - began));
    }
    return took.join(' ');
  }));
  const go = labelsNow.find((text) => /^(START|GO|RACE|DRIVE)/.test(text));
  if (go) {
    const began = await page.evaluate(() => Math.round(performance.now()));
    await measure(['START ROUND', go], go, 25000);
    console.log('LONG TASKS after the tap at', began, JSON.stringify(
      await page.evaluate(() => window.__tasks)));
    console.log('THEN', await screenOf());
  }
} else console.log('NO START ROUND:', await screenOf());
rows.sort((one, two) => two.handler - one.handler);
console.log('TABLE (the handler ms, the longest frame gap ms: CPU x4)');
for (const row of rows) console.log(String(row.handler).padStart(5), String(row.gap).padStart(5),
  row.path, '=>', row.screen);
for (const row of rows.filter((each) => each.top)) {
  console.log('\nPROFILE handler', row.handler, 'gap', row.gap, row.path);
  console.log('  own:', row.top.own.join(' | '));
  console.log('  inclusive:', row.top.inclusive.join(' | '));
}
console.log('errors', errors.length, errors[0] ?? '');
await browser.close();
process.exit(0);
