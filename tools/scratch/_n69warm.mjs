// _n69warm.mjs - what the home's event warm-up (story/eventcar.ts warmEventCars) costs: its steps
// (every timer of 40 ms or 200 ms the page sets is timed) and the home's frame gaps in its first
// 6 s, with it and without it (the timers dropped), paired openings, each on a fresh page (cold
// caches). EARLY=1: EVENTS is tapped EARLY_MS (2500) ms after the home shows, and its handler time read.
//   SAVE=file LINK=normal PAIRS=5 CPU=4 CARS=0|60 EARLY=0|1 CHECK_PORT=8191 node tools/scratch/_n69warm.mjs
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const sets = JSON.parse(readFileSync(new URL('../lib/linkflags.json', import.meta.url), 'utf8'));
const params = sets[process.env.LINK || 'normal'].map((name) => name + '=1').join('&');
const code = readFileSync(process.env.SAVE, 'utf8').trim();
const PAIRS = Number(process.env.PAIRS || 5), CPU = Number(process.env.CPU || 4);
const CARS = Number(process.env.CARS || 0), EARLY = process.env.EARLY === '1';
const URL_TAIL = '&menu=1&noaudio=1&bundle=0';
const server = await startServer(), browser = await launchBrowser();

/** One opening of the home: returns the numbers. */
async function opening(isOn) {
  const page = await browser.newPage({ viewport: { width: 440, height: 746 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await page.addInitScript((on) => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    const later = window.setTimeout.bind(window);
    window.__warm = [];
    window.__handlerMs = -1;
    window.setTimeout = (call, ms, ...rest) => {
      if (typeof call === 'function' && (ms === 40 || ms === 200)) {
        if (!on) return 0;
        return later(() => {
          const began = performance.now();
          call(...rest);
          window.__warm.push({ at: Math.round(began), ms: +(performance.now() - began).toFixed(2) });
        }, ms);
      }
      if (typeof call === 'function' && ms === 160) {
        return later(() => {
          const began = performance.now();
          call(...rest);
          window.__handlerMs = Math.round(performance.now() - began);
        }, ms);
      }
      return later(call, ms, ...rest);
    };
  }, isOn);
  const cdp = await page.context().newCDPSession(page);
  const tap = (words) => page.evaluate((text) => {
    const hit = [...document.querySelectorAll('button')].find((each) => each.offsetParent
      && each.innerText.toUpperCase().trim().startsWith(text));
    if (hit) hit.click();
    return !!hit;
  }, words);
  await page.goto(server.url + '/?' + params + URL_TAIL, { timeout: 120000 });
  await page.locator('button.tapbtn').first().click({ timeout: 90000, force: true })
    .catch(() => undefined);
  await page.waitForTimeout(6000);
  for (const step of ['STORY', 'PASTE A SAVE CODE', 'CODE', 'LOAD']) {
    if (step === 'CODE') await page.locator('textarea:visible').first().fill(code);
    else await tap(step);
    await page.waitForTimeout(2500);
  }
  await page.waitForTimeout(12000);
  if (CARS) {
    await page.evaluate(async (many) => {
      const { storyStore, autoSave } = await import('/src/story/store.ts');
      const { ROSTER } = await import('/src/cars.ts');
      const { stockLevels } = await import('/src/carlevels.ts');
      const save = storyStore().save;
      const models = ROSTER.map((row) => row.id).filter((id) => !id.includes('#')
        && stockLevels(id));
      let at = 0;
      while (save.owned.length < many) {
        const carId = models[(at * 7) % models.length];
        save.owned.push({ id: 'w' + at, carId, condition: 'good', levels: stockLevels(carId) });
        at++;
      }
      autoSave();
    }, CARS);
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await page.goto(server.url + '/?' + params + URL_TAIL, { timeout: 120000 });
  await page.locator('button.tapbtn').first().click({ timeout: 90000, force: true })
    .catch(() => undefined);
  await page.waitForTimeout(6000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await page.evaluate(() => {
    window.__gaps = [];
    window.__home = 0;
    let last = performance.now();
    const frame = (now) => {
      window.__gaps.push([Math.round(now), Math.round(now - last)]);
      last = now;
      if (!window.__home && document.querySelector('.hmenu')?.checkVisibility()) {
        window.__home = Math.round(now);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  await tap('STORY');
  await page.waitForFunction(() => window.__home, null, { timeout: 120000, polling: 100 });
  let early = null;
  if (EARLY) {
    await page.waitForTimeout(Number(process.env.EARLY_MS || 2500));
    await page.evaluate(() => { window.__handlerMs = -1; });
    await tap('EVENTS');
    await page.waitForTimeout(2500);
    early = await page.evaluate(() => window.__handlerMs);
  }
  await page.waitForTimeout(EARLY ? 4000 : 6500);
  const out = await page.evaluate(() => {
    const home = window.__home, gaps = window.__gaps.filter(([at]) => at >= home && at <= home
      + 6000).map(([, gap]) => gap), steps = window.__warm;
    const sum = (list) => list.reduce((one, two) => one + two, 0);
    return { frames: gaps.length, maxGap: Math.max(...gaps), over50: gaps.filter((gap) => gap > 50)
      .length, over100: gaps.filter((gap) => gap > 100).length, steps: steps.length,
    stepMax: Math.max(0, ...steps.map((each) => each.ms)), stepTotal: +sum(steps.map((each) =>
      each.ms)).toFixed(1), first: steps[0]?.ms ?? 0, stepList: steps.slice(0, 6).map((each) =>
      each.ms), owned: 0 };
  });
  out.early = early;
  await page.close();
  return out;
}

const rows = [];
for (let pair = 0; pair < PAIRS; pair++) {
  for (const isOn of pair % 2 ? [false, true] : [true, false]) {
    const row = await opening(isOn);
    rows.push({ isOn, ...row });
    console.log(isOn ? 'ON ' : 'OFF', JSON.stringify(row));
  }
}
const mean = (list) => (list.reduce((one, two) => one + two, 0) / list.length).toFixed(1);
for (const isOn of [true, false]) {
  const mine = rows.filter((each) => each.isOn === isOn);
  console.log(isOn ? 'WITH   ' : 'WITHOUT', 'maxGap mean', mean(mine.map((each) => each.maxGap)),
    'worst', Math.max(...mine.map((each) => each.maxGap)), '| >50ms frames mean',
    mean(mine.map((each) => each.over50)), '| >100ms mean', mean(mine.map((each) => each.over100)),
    EARLY ? '| EVENTS handler ms ' + mine.map((each) => each.early).join(' ') : '');
}
const on = rows.filter((each) => each.isOn);
console.log('STEPS per opening', on.map((each) => each.steps).join(' '), '| longest step ms',
  Math.max(...on.map((each) => each.stepMax)), '| first step ms mean', mean(on.map((each) =>
    each.first)), '| total ms mean', mean(on.map((each) => each.stepTotal)));
await browser.close();
server.stop();
process.exit(0);
