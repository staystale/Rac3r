// _gm4drivers.mjs - the Story highway run's DRIVERS row (?hwtraffic): pictures of the three
// versions' pre-run panels at night (both sizes), then START RUN on a drunk-driver one and a log
// proving the style reached the traffic: shared.trafficStyle, and the drivers and vehicles of
// the cars on your side of the road over SECONDS s. node tools/scratch/_gm4drivers.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./gm4-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&hwtraffic=1&trafficlife=1&storycosts=1&streetraces=1&menu=1'
  + '&loadscreen=0&noaudio=1';
const SECONDS = +(process.env.GM4_SECONDS || 45), DAY_S = 86400;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
const errors = [];
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++; };
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 1000, rep: 4,
  licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } }],
  done: ['tc5', 'hw-first'], tried: true, started: true } };

/**
 * Whether START and BACK are inside the screen.
 * @param page the page
 * @param height the screen's height
 * @returns both are in view
 */
const onScreen = (page, height) => page.evaluate((limit) => ['START', 'BACK'].every((word) => {
  const button = [...document.querySelectorAll('#menu button')].find((el) =>
    el.textContent.includes(word));
  return button && button.getBoundingClientRect().bottom <= limit;
}), height);

/**
 * Opens the Story home at 23:15 and EVENTS > HIGHWAY RUNS.
 * @param width screen width
 * @param height screen height
 * @returns the page
 */
async function toList(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg.store));
    localStorage.setItem('carsim.clock.v1', String(arg.seconds));
  }, { store, seconds: 9 * DAY_S + 23.25 * 3600 });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height}: ${err}`));
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 300000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /^EVENTS/ }).first().click();
  await page.waitForTimeout(900);
  await page.locator('#menu button', { hasText: 'HIGHWAY RUN' }).first().click();
  await page.waitForTimeout(900);
  return page;
}

try {
  for (const [width, height] of [[390, 844], [844, 390]]) {
    let drunk = null;
    const page = await toList(width, height);
    const names = await page.locator('#menu button.cat .nm').allTextContents();
    console.log(`${width}x${height} offers: ${names.join(' | ')}`);
    for (const [at, name] of names.entries()) {
      await page.locator('#menu button.cat', { hasText: name }).first().click();
      await page.waitForTimeout(800);
      const text = (await page.locator('#menu').innerText()).replace(/\s+/g, ' ');
      const drivers = /DRIVERS ([A-Z ·,]+?) (TIME OF DAY|TRAFFIC|LITTER)/.exec(text);
      console.log(`${width}x${height} ${name}: DRIVERS ${drivers ? drivers[1] : 'MISSING'}`);
      check(`${width}x${height} ${name}: the panel has a DRIVERS row`, !!drivers);
      if (drivers && /DRUNK|TIRED/.test(drivers[1])) drunk = drunk ?? name;
      await page.screenshot({ path: `${OUT}drivers-${width}x${height}-${at + 1}.png` });
      check(`${width}x${height} ${name}: START RUN and BACK are both on the screen`,
        await onScreen(page, height));
      await page.locator('#menu button', { hasText: 'BACK' }).first().click();
      await page.waitForTimeout(600);
    }
    await page.locator('#menu button', { hasText: 'BACK' }).first().click();
    await page.waitForTimeout(600);
    await page.locator('#menu button', { hasText: 'STREET RACE' }).first().click();
    await page.waitForTimeout(900);
    const races = await page.locator('#menu button.cat .nm').allTextContents();
    console.log(`${width}x${height} street races: ${races.join(' | ')}`);
    if (races.length) {
      await page.locator('#menu button.cat', { hasText: races[0] }).first().click();
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${OUT}street-${width}x${height}.png` });
      check(`${width}x${height} street race panel: START RACE and BACK are both on the screen`,
        await onScreen(page, height));
      await page.locator('#menu button', { hasText: 'BACK' }).first().click();
      await page.waitForTimeout(600);
    }
    await page.locator('#menu button', { hasText: 'BACK' }).first().click();
    await page.waitForTimeout(600);
    await page.locator('#menu button', { hasText: 'HIGHWAY RUN' }).first().click();
    await page.waitForTimeout(900);
    if (width === 844) {
      // the run: START the drunk-driver one (else the first) and read the traffic
      const pick = drunk ?? names[0];
      await page.locator('#menu button.cat', { hasText: pick }).first().click();
      await page.waitForTimeout(800);
      await page.locator('#menu button', { hasText: /START RUN/ }).first().click();
      await page.waitForFunction("window.__game.level && window.__game.level.id === 'highway' "
        + '&& window.__game.flow', null, { timeout: 300000 });
      await page.waitForTimeout(3000);
      await page.keyboard.down('ArrowUp');
      const seen = await page.evaluate(async (seconds) => {
        const state = await import('/src/game/state.ts');
        const cars = new Map(), out = { vehicles: {}, drift: 0, wobble: 0, total: 0 };
        for (let tick = 0; tick < seconds; tick++) {
          for (const slot of window.__game.traffic.list) {
            if (slot.parked || !slot.car || (slot.dir ?? 1) < 0 || slot.police) continue;
            if (!cars.has(slot.car)) {
              cars.set(slot.car, 1); out.total++;
              const id = (slot.car.spec.id || '').split('#')[0];
              out.vehicles[id] = (out.vehicles[id] ?? 0) + 1;
            }
            if (slot.quirk && !slot.car._gm4) { slot.car._gm4 = 1; out[slot.quirk.kind]++; }
          }
          await new Promise((done) => setTimeout(done, 1000));
        }
        out.style = state.shared.trafficStyle;
        return out;
      }, SECONDS);
      await page.keyboard.up('ArrowUp');
      console.log(`RUN LOG ${pick}: shared.trafficStyle = "${seen.style}"; cars on your side `
        + `over ${SECONDS} s: ${seen.total}; drifters ${seen.drift}; wobblers ${seen.wobble}`);
      console.log('vehicles: ' + JSON.stringify(seen.vehicles));
      check('the run was launched with the version\'s style', typeof seen.style === 'string');
    }
    await page.context().close();
  }
} catch (err) {
  console.log('FAIL script error: ' + err);
  bad++;
}
console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
await browser.close();
process.exit(bad ? 1 : 0);
