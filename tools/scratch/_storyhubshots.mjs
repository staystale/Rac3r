// _storyhubshots.mjs - ?story&storyhub: real-game pictures of YOUR HOME (day, night, rain, a car, an
// empty pitch), the fly transitions (3+ frames each way), the hub's load time (x4 CPU) and the text
// overlap check on every hub screen at several sizes. node tools/scratch/_storyhubshots.mjs [part]
// part: shots | fly | time | overlap (default: all). Pictures go to tools/scratch/storyhub-shots/.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./storyhub-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const part = process.argv[2] || 'all';
const want = (name) => part === 'all' || part === name;
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
const SIZES = [[390, 844], [844, 390]];
const base = '&story=1&storyhub=1&menu=1&loadscreen=0';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Opens the game at a size with a Story save, the player named; returns the page. */
async function open(width, height, query, throttle = 0) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height} ${query}: ${err}`));
  if (throttle) {
    const client = await context.newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  }
  await page.goto(`${server.url}/?touch=1${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
  return { page, context };
}

/** Taps STORY (the click time is returned). */
async function tapStory(page) {
  await page.evaluate(() => { window.__t0 = performance.now(); });
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
}

const atHome = (page) => page.waitForFunction(
  "window.__game.level && window.__game.level.id === 'storyhub' && document.querySelector('.hmenu')",
  null, { timeout: 120000 });

if (want('shots')) {
  const cases = [['day', '&night=0', ''], ['night', '&night=0.9', ''], ['rain', '&night=0&rain=0.8', ''],
    ['car-day', '&night=0&hubcar=hatch-rwd', ''], ['car-night', '&night=0.9&hubcar=hatch-rwd', ''],
    ['car-rain', '&night=0&rain=0.8&hubcar=hatch-rwd', ''],
    ['artic', '&night=0&hubcar=scanyah-r450', '']];
  for (const [width, height] of SIZES) for (const [name, query] of cases) {
    const { page, context } = await open(width, height, base + query);
    await tapStory(page);
    await atHome(page);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}${name}-${width}x${height}.png` });
    console.log('shot', name, width, height);
    await context.close();
  }
}

if (want('fly')) {
  const { page, context } = await open(390, 844, base + '&night=0&hubcar=hatch-rwd&veilms=2400');
  await page.screenshot({ path: `${OUT}fly-in-0.png` });
  await tapStory(page);
  const marks = [300, 900, 1500, 2200, 3200, 4200];
  let last = 0;
  for (const [index, ms] of marks.entries()) {
    await page.waitForTimeout(ms - last);
    last = ms;
    await page.screenshot({ path: `${OUT}fly-in-${index + 1}.png` });
  }
  await atHome(page);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}fly-in-end.png` });
  await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
  last = 0;
  for (const [index, ms] of marks.entries()) {
    await page.waitForTimeout(ms - last);
    last = ms;
    await page.screenshot({ path: `${OUT}fly-out-${index + 1}.png` });
  }
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${OUT}fly-out-end.png` });
  await context.close();
}

if (want('dbg')) {
  for (const query of ['&veilms=2400', '']) {
    const { page, context } = await open(390, 844, base + '&night=0&hubcar=hatch-rwd' + query);
    await tapStory(page);
    await atHome(page);
    await page.waitForTimeout(3500);
    console.log(query || 'default', JSON.stringify(await page.evaluate(() => { const r = window.__game.renderer; return { zoom: r.zoom ?? null, PPM: r.PPM, W: r.W, H: r.H, car: [window.__game.car.x, window.__game.car.y], canvas: document.getElementById('c').style.cssText }; })));
    await page.screenshot({ path: `${OUT}dbg${query ? '-slow' : ''}.png` });
    await context.close();
  }
}

if (want('taps')) {
  // the taps on the scene: the joker arrow opens EVENTS, the vehicle opens the garage
  const { page, context } = await open(390, 844, base + '&night=0&hubcar=hatch-rwd');
  await tapStory(page);
  await atHome(page);
  await page.waitForTimeout(1500);
  const zones = await page.evaluate(() => [...document.querySelectorAll('#menu .htap')].map((el) => {
    const rect = el.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, w: rect.width, h: rect.height };
  }));
  console.log('tap zones (car, arrow):', JSON.stringify(zones.map((z) => [Math.round(z.x), Math.round(z.y), z.w, z.h])));
  await page.screenshot({ path: `${OUT}taps-home.png` });
  await page.touchscreen.tap(zones[1].x, zones[1].y);
  await page.waitForTimeout(600);
  console.log('arrow tap opens:', await page.evaluate(() => document.querySelector('#menu h2')?.textContent));
  await page.screenshot({ path: `${OUT}taps-arrow.png` });
  await page.locator('#menu button', { hasText: /BACK/ }).last().click();
  await page.waitForTimeout(800);
  await page.touchscreen.tap(zones[0].x, zones[0].y);
  await page.waitForTimeout(1500);
  console.log('car tap opens the garage:', await page.evaluate(() => !!document.querySelector('#menu canvas')), await page.evaluate(() => document.querySelector('#menu h2')?.textContent));
  await page.screenshot({ path: `${OUT}taps-car.png` });
  await context.close();
}

if (want('sheet')) {
  // a lesson's end sheet in Story: RETRY and HOME only; HOME goes straight back (no fly)
  const { page, context } = await open(390, 844, base + '&night=0&tcmissions=1&tcmap=1');
  await tapStory(page);
  await atHome(page);
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: /EVENTS/ }).first().click();
  await page.locator('#menu button', { hasText: /LICENCES/ }).first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}licences.png` });
  await page.locator('#menu button', { hasText: /1 ·/ }).first().click();
  await page.waitForTimeout(8000);
  console.log('in lesson:', await page.evaluate(() => window.__game.level.id));
  await page.evaluate(() => window.__game.restart && 0);
  await context.close();
}

if (want('time')) {
  for (const rate of [1, 4]) {
    const { page, context } = await open(390, 844, base + '&night=0', rate);
    await tapStory(page);
    await atHome(page);
    const first = await page.evaluate(() => performance.now() - window.__t0);
    // back to the menu and in again: the hub level is built already
    await page.waitForTimeout(1500);
    await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
    await page.waitForFunction("document.querySelector('#menu .mainmenu')", null,
      { timeout: 120000 });
    await page.waitForTimeout(1500);
    await tapStory(page);
    await atHome(page);
    const again = await page.evaluate(() => performance.now() - window.__t0);
    console.log(`hub load x${rate} CPU: first ${Math.round(first)} ms, again ${Math.round(again)} ms`
      + ' (incl. the 500 ms veil)');
    await context.close();
  }
}

if (want('overlap')) {
  const sizes = [[390, 844], [844, 390], [360, 640], [412, 915], [667, 375], [1280, 720]];
  const screens = [['home', null], ['events', 'EVENTS'], ['licences', 'LICENCES'], ['more', 'MORE'],
    ['buy', 'BUY & SELL'], ['bank', 'BANK']];
  let bad = 0;
  for (const [width, height] of sizes) {
    const { page, context } = await open(width, height, base + '&night=0&hubcar=hatch-rwd');
    await tapStory(page);
    await atHome(page);
    await page.waitForTimeout(1500);
    for (const [name, label] of screens) {
      if (label) {
        const exact = label === 'BUY & SELL' || label === 'BANK' || label === 'MORE';
        await page.locator('#menu button', { hasText: exact ? new RegExp('^' + label.replace('&', '&') + '|' + label) : label }).first().click().catch(() => {});
        await page.waitForTimeout(500);
      }
      const found = await page.evaluate(() => {
        const rects = [...document.querySelectorAll('#menu h2, #menu .sub, #menu .nm, #menu .k, '
          + '#menu .hv, #menu .hk, #menu .hrow span, #menu .hhint, #menu .hcap > div:first-child, '
          + '#menu .tag')].map((el) => ({ el, r: el.getBoundingClientRect(),
          t: (el.textContent || '').trim().slice(0, 24) })).filter((e) => e.r.width > 0 && e.t);
        const out = [];
        for (const e of rects) {
          const scrolls = !!e.el.closest('.pane');   // (a pane scrolls down: only sideways counts)
          if (e.r.left < -1 || e.r.right > innerWidth + 1 || (!scrolls && (e.r.top < -1
            || e.r.bottom > innerHeight + 1))) out.push(`off-screen: ${e.t}`);
        }
        for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i], b = rects[j];
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
          const wide = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const high = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (wide > 2 && high > 2) out.push(`${a.t} / ${b.t}`);
        }
        return out;
      });
      if (found.length) {
        bad += found.length;
        console.log(`OVERLAP ${width}x${height} ${name}: ${found.join(' | ')}`);
      }
      if (label) {
        // (back to the home: the strip's BACK on the screen)
        await page.locator('#menu button', { hasText: /BACK/ }).last().click().catch(() => {});
        await page.waitForTimeout(500);
      }
    }
    await context.close();
  }
  console.log(bad ? `text overlap: ${bad} problem(s)` : 'text overlap: none at 6 sizes, 6 screens');
}

console.log(errors.length ? 'PAGE ERRORS:\n' + errors.join('\n') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(errors.length ? 1 : 0);
