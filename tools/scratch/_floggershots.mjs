// _floggershots.mjs - ?flogger: pictures of FLOGGER at 844x390 and 390x844 (the empty pitch, the
// stack, a swipe, SAVED, a saved advert that has ended, the BUY page, not enough money, the home
// with the bought car, BARCLUNKS with its line), a check that every button is 44 px tall and
// nothing sticks out sideways. Pictures go to tools/scratch/flogger-shots/.
// node tools/scratch/_floggershots.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./flogger-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const market = { seed: 4242, bought: [], saved: [] };
const saveWith = (money, more = {}) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money,
  rep: 15, licences: [], owned: [], done: ['tc1'], tried: true, started: true, market, ...more } });
// two of one model with different levels (GF2), and one of another
const ownedTwo = [
  { id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: { engine: 3, body: 4, suspension: 3,
    drivetrain: 3, quality: 2 } },
  { id: 'c2', carId: 'hatch-fwd', condition: 'tired', levels: { engine: 3, body: 3, suspension: 2,
    drivetrain: 3, quality: 1 } },
  { id: 'c3', carId: 'hatch-rwd', condition: 'tidy', levels: { engine: 4, body: 4, suspension: 4,
    drivetrain: 4, quality: 5 } }];
const base = '&story=1&storyhub=1&storybank=1&flogger=1&menu=1&loadscreen=0&night=0';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Taps the button with these words and lets the screen settle. */
async function tap(page, words) {
  await page.locator('#menu button', { hasText: words }).first().click({ timeout: 60000, noWaitAfter: true });
  await page.waitForTimeout(900);
}

/** Logs the buttons under 44 px tall and anything wider than the screen. */
async function audit(page, name) {
  const bad = await page.evaluate(() => {
    const wide = innerWidth, out = [];
    const things = document.querySelectorAll('#menu button, #menu .fcard, #menu .fnote');
    for (const el of things) {
      const box = el.getBoundingClientRect();
      if (!box.width) continue;
      if (el.tagName === 'BUTTON' && box.height < 44 && !el.classList.contains('htap')) {
        out.push('SHORT ' + el.textContent.slice(0, 20) + ' ' + Math.round(box.height));
      }
      if (box.right > wide + 1 || box.left < -1) out.push('WIDE ' + el.textContent.slice(0, 20));
    }
    const pane = document.querySelector('#menu .pane');
    if (pane && pane.scrollHeight > pane.clientHeight + 2) {
      out.push('SCROLLS ' + pane.scrollHeight + '>' + pane.clientHeight);
    }
    return out;
  });
  console.log(name, bad.length ? bad.join(' | ') : 'buttons ok');
}

/** Taps STORY on the main menu and waits for the home. */
async function enterStory(page) {
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
}

/** Opens the page in a context holding this store, and gets to the home. */
async function openHome(width, height, money, more = {}, slow = 1, stay = false) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((store) => {
    if (!localStorage.getItem('carsim.story.v1')) {
      localStorage.setItem('carsim.story.v1', JSON.stringify(store));
    }
  }, saveWith(money, more));
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    errors.push(`${width}x${height}: ${err}`);
    console.log('PAGE ERROR', String(err));
  });
  await page.goto(`${server.url}/?touch=1${base}${slow > 1 ? '&flyslow=' + slow : ''}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__game.menu.profile.name = 'G'; });
  await page.evaluate(() => { window.__game.menu.profile.active = 'hatch-rwd'; });
  if (stay) return { context, page };
  await enterStory(page);
  return { context, page };
}

/** Drags the card sideways with the pointer (a swipe). */
async function swipe(page, dx) {
  const box = await page.locator('#menu .fcard').first().boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y, { steps: 4 });
  await page.mouse.move(x + dx, y, { steps: 4 });
  return { release: () => page.mouse.up() };
}

/** Whether a strip cell's text is wider than its box (a clip). */
const stripClips = (page) => page.evaluate(() => [...document.querySelectorAll('.hstrip .hv')]
  .map((cell) => cell.textContent + (cell.scrollWidth > cell.clientWidth + 1 ? ' CLIPS' : ' fits')));

/** A grid of frames as one picture (the frames are jpeg buffers). */
async function contactSheet(frames, path, width) {
  const page = await browser.newPage({ viewport: { width, height: 400 } });
  const cell = Math.floor(width / 5) - 6;
  const html = frames.map((buf, i) => `<figure style="margin:2px;display:inline-block;position:relative">`
    + `<img width="${cell}" src="data:image/jpeg;base64,${buf.toString('base64')}">`
    + `<b style="position:absolute;left:3px;top:1px;color:#ff0;font:12px monospace">${i}</b></figure>`).join('');
  await page.setContent(`<body style="margin:0;background:#222">${html}</body>`);
  await page.waitForTimeout(500);
  await page.screenshot({ path, fullPage: true });
  await page.close();
}

/** GF2: instances, SELL, TEST DRIVE, the strip, the purchase moment, the Story garage. */
async function gf2Phase(width, height) {
  const tag = `${width}x${height}`;
  const out = (name) => `${OUT}${name}-${tag}.png`;
  if (process.env.ONLY_PHASE === 'garage') {
    await storyGarage(width, height, out);
    return;
  }
  // the strip with five and six digits
  for (const money of [50000, 123456]) {
    const { context, page } = await openHome(width, height, money);
    await page.screenshot({ path: out('20-strip-' + money) });
    console.log('strip', money, tag, (await stripClips(page)).join(' | '));
    await context.close();
  }
  // two of one model owned: home, garage, SELL list, the offer, the sale, BARCLUNKS
  const two = await openHome(width, height, 1000, { owned: ownedTwo, pick: 'hatch-fwd' });
  const pg = two.page;
  await pg.screenshot({ path: out('21-two-same-home') });
  await tap(pg, /^GARAGE/);
  await pg.waitForTimeout(1200);
  await pg.screenshot({ path: out('22-story-garage-owned-only') });
  console.log('garage h2/picker', tag, await pg.evaluate(() => document.querySelector('#menu .pane')
    ?.innerText.replace(/\s+/g, ' ').slice(0, 260)));
  await tap(pg, /BACK/);
  await pg.waitForTimeout(1500);
  await tap(pg, /^BUY & SELL/);
  await tap(pg, /^SELL/);
  await pg.screenshot({ path: out('23-sell-list') });
  await pg.locator('#menu button', { hasText: /OFFER/ }).first().click();
  await pg.waitForTimeout(700);
  await pg.screenshot({ path: out('24-sell-confirm') });
  await tap(pg, /^SELL FOR/);
  await pg.waitForTimeout(2500);
  await pg.screenshot({ path: out('25-home-after-sale') });
  await tap(pg, /^BANK/);
  await pg.screenshot({ path: out('26-bank-sale-line') });
  console.log('after sale', tag, JSON.stringify(await pg.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('carsim.story.v1')).save;
    return { cars: save.owned.map((car) => car.id + ':' + car.carId), money: save.money,
      line: save.payments?.[0] };
  })));
  await two.context.close();
  await testDriveRun(width, height, out);
  await buyMoment(width, height, out);
  await storyGarage(width, height, out);
}

/** TEST DRIVE: the advert, the run on the highway with the advert's levels, back at the advert. */
async function testDriveRun(width, height, out) {
  const { context, page } = await openHome(width, height, 50000, {}, 1);
  await tap(page, /^BUY & SELL/);
  await page.screenshot({ path: out('30-advert-test-drive') });
  const advert = await page.evaluate(async () => {
    const market = await import('/src/story/market.ts');
    const list = market.listingsAt('flogger', { seed: 4242, bought: [], saved: [] }, Date.now() / 1000);
    return { carId: list[0].carId, levels: list[0].levels };
  });
  const testLevels = await page.evaluate(() => JSON.stringify(window.__game.menu.profile.levels || {}));
  await page.locator('#menu button', { hasText: /^TEST DRIVE/ }).first().click();
  await page.waitForFunction("window.__game.mode === 'session'", null, { timeout: 120000 });
  await page.waitForTimeout(7000);
  await page.screenshot({ path: out('31-test-drive-highway') });
  console.log('test drive', width + 'x' + height, JSON.stringify(await page.evaluate(() => ({
    level: window.__game.level.id, car: window.__game.car.spec.id, levels: window.__game.car.levels,
    wearOwned: window.__game.car.tyreWearOwned }))), 'advert', JSON.stringify(advert));
  await page.evaluate(() => window.__game.menu.pause({ resume() {}, restart() {}, guide() {},
    exit() {}, close() {}, tests: false, rules: null, hud: [] }));
  await page.waitForTimeout(800);
  await page.screenshot({ path: out('32-test-drive-pause') });
  await page.locator('#menu button', { hasText: /^HOME/ }).first().click();
  await page.waitForTimeout(4000);
  await page.screenshot({ path: out('33-back-at-advert') });
  console.log('after test drive', await page.evaluate((before) => JSON.stringify({
    money: JSON.parse(localStorage.getItem('carsim.story.v1')).save.money,
    owned: JSON.parse(localStorage.getItem('carsim.story.v1')).save.owned.length,
    levelsSame: JSON.stringify(window.__game.menu.profile.levels || {}) === before,
    onAdvert: !!document.querySelector('#menu .fcard') }), testLevels));
  await context.close();
}

/** The purchase moment: a slow-motion contact sheet and a real-speed frame log. */
async function buyMoment(width, height, out) {
  const slow = await openHome(width, height, 50000, {}, 10);
  await tap(slow.page, /^BUY & SELL/);
  await tap(slow.page, /^BUY £/);
  const frames = [];
  await slow.page.locator('#menu button', { hasText: /^BUY FOR/ }).first().click();
  await slow.page.waitForTimeout(5000);
  console.log('overlay car', JSON.stringify(await slow.page.evaluate(() => [...document.querySelectorAll(
    '.buyfx canvas')].map((cnv) => { const box = cnv.getBoundingClientRect(); const ctx = cnv.getContext('2d');
    let alpha = 0; try { const px = ctx.getImageData(0, 0, cnv.width, cnv.height).data;
      for (let i = 3; i < px.length; i += 4) alpha += px[i] ? 1 : 0; } catch (err) { alpha = String(err); }
    return { w: cnv.width, h: cnv.height, cls: cnv.className, rect: [box.x, box.y, box.width, box.height]
      .map(Math.round), alpha, tf: getComputedStyle(cnv).transform }; }))));
  console.log('animations', JSON.stringify(await slow.page.evaluate(() => document.getAnimations().map(
    (anim) => ({ tag: anim.effect?.target?.tagName, state: anim.playState,
      frames: JSON.stringify(anim.effect?.getKeyframes()).slice(0, 420) })))));
  for (let i = 0; i < 44; i++) frames.push(await slow.page.screenshot({ type: 'jpeg', quality: 70 }));
  await contactSheet(frames, out('40-buy-sheet'), width * 2.5 | 0);
  await slow.page.screenshot({ path: out('41-after-buy') });
  await slow.context.close();
  const real = await openHome(width, height, 50000, {}, 1);
  await tap(real.page, /^BUY & SELL/);
  await tap(real.page, /^BUY £/);
  await real.page.evaluate(() => {
    window.__deltas = [];
    let last = performance.now();
    const tick = (now) => { window.__deltas.push(now - last); last = now; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  await real.page.waitForTimeout(3000);
  console.log('idle frames before the buy', width + 'x' + height, JSON.stringify(await real.page.evaluate(
    () => ({ frames: window.__deltas.length, longestMs: Math.round(Math.max(...window.__deltas)) }))));
  await real.page.evaluate(() => { window.__deltas = []; });
  await real.page.locator('#menu button', { hasText: /^BUY FOR/ }).first().click();
  await real.page.waitForTimeout(6000);
  console.log('real-speed frames', width + 'x' + height, JSON.stringify(await real.page.evaluate(() => ({
    frames: window.__deltas.length, longestMs: Math.round(Math.max(...window.__deltas)),
    over50: window.__deltas.filter((d) => d > 50).length }))));
  await real.page.screenshot({ path: out('42-real-after-buy') });
  await real.context.close();
}

/** Opens Test mode's garage (TEST MODE, a category, a track, GARAGE) for a picture; logs a miss. */
async function testGarage(page, shotPath, label) {
  try {
    await tap(page, /^TEST MODE/);
    await page.locator('#menu button.cat').first().click({ timeout: 8000 });
    await page.waitForTimeout(900);
    await page.locator('#menu .card').first().click({ timeout: 8000 });
    await page.waitForTimeout(900);
    await tap(page, /^GARAGE/);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: shotPath });
    console.log(label, await page.evaluate(() => document.querySelector('#menu .pane')
      ?.innerText.replace(/\s+/g, ' ').slice(0, 120)));
  } catch (err) {
    console.log(label, 'navigation failed', String(err).slice(0, 80));
  }
  await page.reload();
  await page.waitForFunction("window.__game && window.__game.menu", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
}

/** The Story garage lists only your cars; Test mode's pick is untouched. */
async function storyGarage(width, height, out) {
  const { context, page } = await openHome(width, height, 50000, { licences: ['driving'] }, 1, true);
  const active = () => page.evaluate(() => window.__game.menu.profile.active);
  console.log('test pick before', width + 'x' + height, await active());
  await testGarage(page, out('49-test-garage-before'), 'test garage before');
  await enterStory(page);
  await tap(page, /^BUY & SELL/);
  await tap(page, /^BUY £/);
  await tap(page, /^BUY FOR/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 60000 });
  await page.waitForTimeout(6000);
  await tap(page, /^GARAGE/);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: out('50-story-garage-new-car') });
  console.log('story garage', await page.evaluate(() => document.querySelector('#menu .pane')
    ?.innerText.replace(/\s+/g, ' ').slice(0, 200)), 'profile.active', await active());
  await page.reload();
  await page.waitForFunction("window.__game && window.__game.menu", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await testGarage(page, out('51-test-garage-after'), 'test garage after');
  console.log('test pick after', await active());
  await context.close();
}

for (const [width, height] of [[844, 390], [390, 844]]) {
  if (process.env.ONLY_SIZE && process.env.ONLY_SIZE !== width + 'x' + height) continue;
  const tag = `${width}x${height}`;
  // (ONLY_GF2=1: just the step-2 pictures; the step-1 ones are in the earlier runs)
  if (process.env.ONLY_GF2) {
    await gf2Phase(width, height);
    continue;
  }
  const { context, page } = await openHome(width, height, 50000);
  const shot = async (name) => {
    await page.screenshot({ path: `${OUT}${name}-${tag}.png` });
    await audit(page, name + ' ' + tag);
  };
  await shot('1-home-empty-pitch');
  // (timing of the market on this machine, in the page's own module)
  console.log('market timing', JSON.stringify(await page.evaluate(async () => {
    const market = await import('/src/story/market.ts');
    const started = performance.now();
    const list = market.listingsAt('flogger', { seed: 4242, bought: [], saved: [] }, Date.now() / 1000);
    return { now: Date.now(), ms: Math.round(performance.now() - started), count: list.length,
      first: list[0]?.carId };
  })));
  await tap(page, /^BUY & SELL/);
  await shot('2-stack');
  // a half swipe to the right shows the SAVE stamp, then let go past the line
  const drag = await swipe(page, 110);
  await page.waitForTimeout(150);
  await shot('3-swipe-save');
  await drag.release();
  await page.waitForTimeout(700);
  const saved = await swipe(page, -160);
  await saved.release();
  await page.waitForTimeout(700);
  console.log('after a save and a pass: saved list',
    JSON.stringify(await page.evaluate(() =>
      JSON.parse(localStorage.getItem('carsim.story.v1')).save.market.saved)));
  await tap(page, /^SAVE$/);
  await tap(page, /^SAVED/);
  await shot('4-saved-list');
  await page.evaluate(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + 40 * 3600 * 1000;
  });
  await tap(page, /BACK TO THE ADVERTS/);
  await tap(page, /^SAVED/);
  await shot('5-saved-ended');
  await context.close();

  const buy = await openHome(width, height, 50000);
  const buyPage = buy.page;
  const shot2 = async (name) => {
    await buyPage.screenshot({ path: `${OUT}${name}-${tag}.png` });
    await audit(buyPage, name + ' ' + tag);
  };
  await tap(buyPage, /^BUY & SELL/);
  await tap(buyPage, /^BUY £/);
  await shot2('6-buy-page');
  await tap(buyPage, /^BUY FOR/);
  await buyPage.waitForTimeout(2500);
  await shot2('7-home-bought-car');
  console.log('bought', JSON.stringify(await buyPage.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('carsim.story.v1')).save;
    return { owned: save.owned, money: save.money, line: save.payments?.[0] };
  })));
  await tap(buyPage, /^BANK/);
  await shot2('8-bank-line');
  await buy.context.close();

  await gf2Phase(width, height);
  const poor = await openHome(width, height, 300);
  await tap(poor.page, /^BUY & SELL/);
  await tap(poor.page, /^BUY £/);
  await poor.page.screenshot({ path: `${OUT}9-not-enough-${tag}.png` });
  await audit(poor.page, '9-not-enough ' + tag);
  await tap(poor.page, /BARCLUNKS LOANS/);
  await poor.page.screenshot({ path: `${OUT}10-loans-${tag}.png` });
  await poor.context.close();
}
console.log('page errors:', errors.length ? errors.join('\n') : 'none');
await browser.close();
server.close?.();
process.exit(errors.length ? 1 : 0);
