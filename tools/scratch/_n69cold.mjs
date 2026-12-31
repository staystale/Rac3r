// _n69cold.mjs - how long EVENTS takes to open cold (fresh page, nothing worked out yet): the home
// has landed and stood 1 s, then EVENTS is pressed with a real touch; the button's handler time and
// the longest frame gap in the 2.5 s after. WARMOFF=1 drops the warm-up's timers (the branch with
// no warm-up running); the base code has none. N openings; CARS=60 adds cars to the save.
//   SAVE=file LINK=normal N=8 CPU=4 CARS=0|60 WARMOFF=1 CHECK_PORT=8191 node tools/scratch/_n69cold.mjs
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const sets = JSON.parse(readFileSync(new URL('../lib/linkflags.json', import.meta.url), 'utf8'));
const params = sets[process.env.LINK || 'normal'].map((name) => name + '=1').join('&');
const code = readFileSync(process.env.SAVE, 'utf8').trim();
const PAIRS = Number(process.env.N || 8), CPU = Number(process.env.CPU || 4);
const PROFILE = process.env.PROFILE === '1', CARS = Number(process.env.CARS || 0), WARMOFF = process.env.WARMOFF === '1';
const URL_TAIL = '&menu=1&noaudio=1&bundle=0';
const server = await startServer(), browser = await launchBrowser();

/** One opening of the home: returns the numbers. */
async function opening(isOn) {
  const WARM_TEXT = 'warmSlice';
  const page = await browser.newPage({ viewport: { width: 440, height: 746 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await page.addInitScript((on) => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    const later = window.setTimeout.bind(window);
    window.__warm = [];
    window.__handlerMs = -1;
    window.setTimeout = (call, ms, ...rest) => {
      if (typeof call === 'function' && (ms === 40 || ms === 200 || ms === 100)
        && String(call).includes('warmSlice')) {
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
  page.on('console', (msg) => { if (msg.type() === 'error') console.log('CONSOLE', msg.text().slice(0, 200)); });
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message.slice(0, 200)));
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
    if (step === 'CODE') {
      await page.locator('textarea:visible').first().fill(code, { timeout: 8000 }).catch(async (error) => {
        console.log('NO TEXTAREA; screen:', await page.evaluate(() => (document.body.innerText ?? 'none').replace(/\s+/g, ' ').slice(0, 200)), '| tried', step);
        throw error;
      });
    }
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
  await tap('STORY');
  await page.waitForFunction(() => document.querySelector('.hmenu')?.checkVisibility(), null,
    { timeout: 120000, polling: 100 });
  // (landed: the fly seen and over, or no fly seen in 10 s)
  await page.waitForFunction(() => {
    const phase = window.__game.renderer.flyView.stats.phase;
    window.__flew ||= !!phase;
    window.__t0 ||= performance.now();
    return (window.__flew && !phase) || performance.now() - window.__t0 > 10000;
  }, null, { timeout: 120000, polling: 100 });
  await page.waitForTimeout(1000);
  const box = await page.evaluate(() => {
    const hit = [...document.querySelectorAll('button')].find((each) => each.offsetParent
      && each.innerText.toUpperCase().trim().startsWith('EVENTS'));
    const rect = hit.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  await page.evaluate(() => {
    window.__handlerMs = -1;
    window.__gap = 0;
    let last = performance.now();
    const end = last + 2500;
    const frame = (now) => {
      window.__gap = Math.max(window.__gap, Math.round(now - last));
      last = now;
      if (now < end) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  if (PROFILE) {
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.start');
  }
  await page.touchscreen.tap(box.x, box.y);
  await page.waitForTimeout(3000);
  if (PROFILE) {
    const { profile } = await cdp.send('Profiler.stop');
    const nodes = new Map(profile.nodes.map((node) => [node.id, node])), own = new Map();
    profile.samples.forEach((id, at) => own.set(id, (own.get(id) || 0) + (profile.timeDeltas[at]
      || 0)));
    const label = (node) => (node.callFrame.functionName || '(anon)') + ' '
      + node.callFrame.url.split('/').pop() + ':' + node.callFrame.lineNumber;
    const byName = new Map();
    for (const [id, us] of own) byName.set(label(nodes.get(id)), (byName.get(label(nodes.get(id)))
      || 0) + us);
    console.log('OWN', [...byName].sort((one, two) => two[1] - one[1]).slice(0, 14)
      .map(([name, us]) => name + ' ' + Math.round(us / 1000)).join(' | '));
  }
  const out = await page.evaluate(() => ({ handler: window.__handlerMs, gap: window.__gap,
    steps: window.__warm.length, screen: (document.querySelector('#menu')?.innerText ?? '')
      .replace(/\s+/g, ' ').slice(0, 24) }));
  await page.close();
  return out;
}

const rows = [];
for (let at = 0; at < PAIRS; at++) {
  // (a page whose save code box does not come is tried again)
  let row = null;
  for (let tries = 0; tries < 3 && !row; tries++) {
    row = await opening(!WARMOFF).catch((error) => {
      console.log('opening failed:', String(error.message).split('\n')[0]);
      return null;
    });
  }
  if (!row) continue;
  rows.push(row);
  console.log(JSON.stringify(row));
}
const hand = rows.map((each) => each.handler).filter((each) => each >= 0).sort((one, two) => one - two);
console.log('EVENTS cold open handler ms, sorted', hand.join(' '), '| median', hand[hand.length >> 1],
  '| counted', hand.length, 'of', rows.length);
console.log('frame gap ms', rows.map((each) => each.gap).join(' '));
await browser.close();
server.stop();
process.exit(0);
