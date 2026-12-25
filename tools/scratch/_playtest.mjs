// _playtest.mjs - foreman's play test with real taps on the owner's full switch set, phone size.
// CHECK_PORT=8191 node tools/scratch/_playtest.mjs [money|run|race ...]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const OUT = new URL('./playtest/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const LINK = 'story storyhub storybank storymoney storycosts streetraces careerramp worldweather homeclock storyevents storypaint customlock stationfix homecars hwbonus tyresym drunk2 hitpoint bothways garageslip stylemix flylive openedge trafficlife hwtraffic towing towtraffic ailongcall flogger licacc hwnonum sponsorboards testgrounds2 wideline albertpark indcancel compassfinish tracks linevary hwcards tcmissions2 tcexaminer tclayout4 dakarvoice pitsall interlagos redbullring imola zandvoort montreal raceownstats fluidcool saltsplit stagesigns trackdressing tyrebrand fieldbase soundvariants codriverreact codriverfirst oneliquid aityres stagetiming bushlane stickers realtyres steepsheen resetrejoin rigease hudrig'
  .split(' ').map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0';
const jobs = process.argv.slice(2);
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 3300000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const LV = (n) => ({ engine: n, body: n, suspension: n, drivetrain: n, quality: n });
const base = { v: 1, diff: 'game', money: 3000, rep: 4, licences: ['driving'], owned: [],
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
async function open(save, size = { width: 390, height: 844 }, clockAt = undefined) {
  const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
  if (clockAt) await context.addInitScript((at) => { window.__clockAt = at; }, clockAt);
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(window.__clockAt ?? 9 * 86400 + 12 * 3600));
  }, { ...base, ...save });
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err), (err.stack || '').split('\n')[1]); });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(3000);
  return { context, page };
}
const text = (page) => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 700));
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
const shot = (page, name) => page.screenshot({ path: OUT + name + '.png' });
async function tap(page, words, wait = 1200) {
  await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(wait);
}
async function home(page) {
  await tap(page, /^STORY$/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(3500);
}
async function money() {
  const { context, page } = await open({ money: 1000, owned: [
    { id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: LV(4) },
    { id: 'c2', carId: 'hatch-fwd', condition: 'tired', levels: LV(2), owed: 900, hurt: [1, 1, 1, 1] }] });
  await home(page); await shot(page, 'm1-home');
  await tap(page, /^GARAGE/, 2500); await shot(page, 'm2-garage');
  console.log('GARAGE (own two of one model):', await text(page));
  console.log('garage buttons:', await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((b) => b.offsetParent).map((b) => b.innerText.replace(/\s+/g, ' ')).join(' | ')));
  await tap(page, /^UPGRADE/); await shot(page, 'm3-engine');
  console.log('ENGINE:', await text(page));
  const pips = await page.evaluate(() => [...document.querySelectorAll('#menu button, #menu [class*=pip]')].map((b) => b.className + ':' + b.innerText.trim()).slice(0, 40).join(' | '));
  console.log('pips:', pips);
  await context.close();
}
async function twins() {
  const { context, page } = await open({ money: 5000, owned: [
    { id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: LV(4), paint: { paint: '#d02020' } },
    { id: 'c2', carId: 'hatch-fwd', condition: 'tired', levels: LV(2), owed: 900, hurt: [1, 1, 1, 1], paint: { paint: '#2050d0' } }] });
  await home(page); await shot(page, 't1-home');
  await tap(page, /^GARAGE/, 2500); await shot(page, 't2-first'); console.log('FIRST:', await text(page));
  await tap(page, /YOU OWN 2/, 2000); await shot(page, 't3-second'); console.log('SECOND:', await text(page));
  await tap(page, /^REPAIR/, 2000); await tap(page, /UPGRADE/, 1500); await tap(page, /^BUY LEVEL/, 2000);
  await page.waitForFunction(() => !document.querySelector('#menu').innerText.includes('…'), null, { timeout: 90000 }).catch(() => console.log('FIGURES NEVER CAME')); await shot(page, 't4-upgraded'); console.log('AFTER:', await text(page));
  const after = await saved(page); console.log('SAVE:', after.money, JSON.stringify(after.owned), JSON.stringify(after.front));
  await tap(page, /BACK/, 3000); await shot(page, 't5-home');
  await context.close();
}
async function label() {
  for (const [name, at] of [['rain ending (world kind dry, rain 0.34)', 821700], ['rain over', 821700 + 3600]]) {
    const { context, page } = await open({}, undefined, at);
    await home(page); await shot(page, 'w-' + at);
    console.log(name + ':', await page.evaluate(() => document.querySelector('.hclock').innerText.replace(/\s+/g, ' ')));
    await context.close();
  }
}
async function lights() {
  for (const [name, size] of [['up', { width: 390, height: 844 }], ['wide', { width: 844, height: 390 }], ['small', { width: 360, height: 640 }]]) {
    const { context, page } = await open({ owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: LV(4) }] }, size);
    await home(page); await tap(page, /^EVENTS/); await tap(page, /HIGHWAY RUN/);
    if (!(await page.locator('#menu button:visible', { hasText: 'START RUN' }).count())) { await page.locator('#menu button.cat:visible').first().click(); await page.waitForTimeout(1000); }
    await tap(page, /START RUN/, 0);
    await page.waitForFunction(() => window.__game.start?.on && !window.__game.start.green && window.__game.mode === 'session' && !document.querySelector('#menu')?.innerText, null, { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(6000); await shot(page, 'l-' + name); await context.close();
  }
}
async function sellOwing() {
  const { context, page } = await open({ money: 0, owned: [
    { id: 'c2', carId: 'hatch-fwd', condition: 'fair', levels: LV(3), owed: 900, hurt: [1, 1, 1, 1] }] });
  await home(page);
  await tap(page, /^BUY & SELL/, 2500); await tap(page, /SELL/); await shot(page, 's1-list');
  console.log('SELL LIST (car owes 900):', await text(page));
  await tap(page, /OFFER/); await shot(page, 's2-offer'); console.log('OFFER:', await text(page));
  await tap(page, /^SELL FOR/, 3000);
  const after = await saved(page); console.log('AFTER: money', after.money, 'cars', after.owned.length, JSON.stringify(after.payments));
  await context.close();
}
// hands the player's car to the game's own racing AI (it sees the traffic), as a careful player
const drive = (page) => page.evaluate(async () => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const { hwFrames } = await import('/src/highwayrace.ts');
  const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99)); let still = 0; window.__resets = 0; window.__sim = 0;
  game.input.update = (dt) => { const traffic = game.traffic?.cars ?? [], rivals = (game.ai ?? []).map((r) => r.car);
    if (game.level.endless) hwFrames(game.level, [game.car, ...rivals, ...traffic]);
    window.__sim += dt; still = Math.hypot(game.car.vx, game.car.vy) < 1.5 && window.__sim > 12 ? still + dt : 0;
    if (still > 5) { still = 0; window.__resets++; game.reset(); }
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: [...rivals, ...traffic], hold: false }), reverse: 0, shiftUp: false, shiftDown: false }; };
});
async function strip() {
  // buys a real advert, sells every part to level 1, sells the shell
  const { context, page } = await open({ money: 3000 });
  await home(page); await tap(page, /^BUY & SELL/, 2500); await shot(page, 't1-advert');
  console.log('ADVERT:', await text(page));
  for (let i = 0; i < 12; i++) {
    const buy = page.locator('#menu button:visible', { hasText: /^BUY/ }).first();
    if (await buy.count() && await buy.isEnabled()) { await buy.click(); await page.waitForTimeout(1200);
      const words = await text(page);
      if (!/NOT ENOUGH|NEED/.test(words)) { await shot(page, 't2-buy'); console.log('BUY PAGE:', words); break; }
      await tap(page, /BACK/); }
    await tap(page, /PASS|NEXT|NOPE|SKIP|✕/);
  }
  await page.locator('#menu button:visible', { hasText: /BUY|PAY/ }).last().click(); await page.waitForTimeout(6000);
  let now = await saved(page); console.log('BOUGHT: money', now.money, JSON.stringify(now.owned.map((c) => [c.carId, c.condition, c.levels])));
  if (!now.owned.length) { await shot(page, 't2-failed'); console.log(await text(page)); await context.close(); return; }
  await tap(page, /^GARAGE/, 2500);
  for (let stat = 0; stat < 5; stat++) {
    const ups = page.locator('#menu button:visible', { hasText: 'UPGRADE' });
    if (stat >= await ups.count()) break;
    await ups.nth(stat).click(); await page.waitForTimeout(900);
    if (stat === 0) { await shot(page, 't3-engine'); console.log('PART SCREEN:', await text(page)); }
    await page.evaluate(() => { const all = [...document.querySelectorAll('#menu *')].filter((e) => e.onclick || e.style.cursor === 'pointer' || e.tagName === 'BUTTON');
      const one = all.find((e) => e.innerText.trim() === '1') ?? all.find((e) => /pip/i.test(e.className)); if (one) one.click(); });
    await page.waitForTimeout(500);
    const go = page.locator('#menu button:visible', { hasText: 'SELL' }).first();
    if (await go.count()) { await go.click(); await page.waitForTimeout(400); await page.locator('#menu button:visible', { hasText: 'TAP AGAIN' }).first().click().catch(() => {}); await page.waitForTimeout(1200); }
    if (await page.locator('#menu button:visible', { hasText: '◀ GARAGE' }).count()) await tap(page, /◀ GARAGE/);
  }
  now = await saved(page); console.log('STRIPPED: money', now.money, JSON.stringify(now.owned[0].levels));
  await tap(page, /BACK/, 3000); await tap(page, /^BUY & SELL/, 2500); await tap(page, /SELL/); await tap(page, /OFFER/); await shot(page, 't4-shell');
  await tap(page, /^SELL FOR/, 3000);
  now = await saved(page); console.log('END: started with 3000, now', now.money, 'cars', now.owned.length, JSON.stringify(now.payments));
  await context.close();
}
async function run() {
  const { context, page } = await open({ owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: LV(4) }] });
  await home(page); await tap(page, /^EVENTS/); await shot(page, 'r1-events'); console.log('EVENTS:', await text(page));
  await tap(page, /HIGHWAY RUN/); await shot(page, 'r2-runs'); console.log('RUNS:', await text(page));
  if (!(await page.locator('#menu button:visible', { hasText: 'START RUN' }).count())) {
    await page.locator('#menu button.cat:visible').first().click(); await page.waitForTimeout(1000); }
  await shot(page, 'r3-panel'); console.log('PANEL:', await text(page));
  await tap(page, /START RUN/, 9000); await shot(page, 'r4-start');
  await drive(page);
  const t0 = Date.now(); let last = '';
  while (Date.now() - t0 < 1200000) {
    await page.waitForTimeout(10000);
    const now = await page.evaluate(() => ({ kmh: Math.round(Math.hypot(window.__game.car?.vx ?? 0, window.__game.car?.vy ?? 0) * 3.6), menu: (document.querySelector('#menu')?.innerText || '').slice(0, 60).replace(/\s+/g, ' '), mode: window.__game.mode, resets: window.__resets, hud: window.__game.flow?.state, dmg: (window.__game.car.dmg || []).map((d) => +d.toFixed(2)) }));
    if ((Date.now() - t0) % 60000 < 11000) console.log(Math.round((Date.now() - t0) / 1000) + ' s', JSON.stringify(now));
    last = now.menu;
    if (/ACCEPT|PAID|RESULT|FINISH/.test(await text(page))) break;
  }
  await shot(page, 'r5-end'); console.log('END:', await text(page) || last);
  const before = await saved(page);
  if (await page.locator('#menu button:visible', { hasText: 'ACCEPT' }).count()) await tap(page, /ACCEPT/, 5000);
  const after = await saved(page); await shot(page, 'r6-after');
  console.log('money', before.money, '->', after.money, 'rep', before.rep, '->', after.rep, JSON.stringify(after.payments));
  await context.close();
}
async function street() {
  const { context, page } = await open({ owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: LV(4) }] }, { width: 844, height: 390 });
  await home(page); await tap(page, /^EVENTS/); await tap(page, /STREET RACES/); await shot(page, 'x1-list'); console.log('STREET LIST:', await text(page));
  const rows = page.locator('#menu button.cat:visible'); for (let i = 0; i < await rows.count(); i++) { await rows.nth(i).click(); await page.waitForTimeout(900); if (await page.locator('#menu button:visible', { hasText: /START|ENTER|PAY/ }).count()) break; }
  await shot(page, 'x2-card'); console.log('STREET CARD:', await text(page));
  await context.close();
}
async function streetrun() {
  // a street race raced to its results: the place, the prize, the fee, rep
  const { context, page } = await open({ owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: LV(4) }] }, { width: 844, height: 390 });
  await home(page); await tap(page, /^EVENTS/); await tap(page, /STREET RACES/);
  const rows = page.locator('#menu button.cat:visible'), count = await rows.count();
  for (let i = 0; i < count; i++) { if (/NEEDS/.test(await rows.nth(i).innerText())) continue; await rows.nth(i).click(); await page.waitForTimeout(900); break; }
  console.log('CARD:', await text(page)); const before = await saved(page);
  await tap(page, /START RACE/, 9000); await shot(page, 'x3-start'); await drive(page);
  for (let step = 0; step < 150; step++) {
    await page.waitForTimeout(10000);
    if (step === 3) await shot(page, 'x4-racing');
    if (step % 6 === 0) console.log(step * 10 + ' s', await page.evaluate(() => JSON.stringify({ sim: Math.round(window.__sim), resets: window.__resets, kmh: Math.round(Math.hypot(window.__game.car.vx, window.__game.car.vy) * 3.6) })));
    if (/ACCEPT|RESULT/.test(await text(page))) break;
  }
  await shot(page, 'x5-end'); console.log('END:', await text(page));
  if (await page.locator('#menu button:visible', { hasText: 'ACCEPT' }).count()) await tap(page, /ACCEPT/, 5000);
  const after = await saved(page); await shot(page, 'x6-after');
  console.log('money', before.money, '->', after.money, 'rep', before.rep, '->', after.rep, JSON.stringify(after.payments));
  await context.close();
}
async function zand() { await race('zandvoort'); }
async function race(track = 'brands-snatch-indy') {
  const { context, page } = await open({}, { width: 844, height: 390 });
  await page.evaluate((id) => { const { menu } = window.__game; menu.hide(); menu.api.launch(id, 'hatch-fwd', { ai: 9, laps: 2 }); }, track);
  await page.waitForTimeout(12000); await shot(page, 'c1-grid');
  await drive(page);
  for (let step = 0; step < 120; step++) {
    await page.waitForTimeout(12000);
    if (step % 10 === 0) console.log(step * 12 + ' s', await page.evaluate(() => JSON.stringify({ sim: Math.round(window.__sim), resets: window.__resets, kmh: Math.round(Math.hypot(window.__game.car.vx, window.__game.car.vy) * 3.6) })));
    if (step === 1) await shot(page, 'c2-racing');
    if (/RESULT|1ST|RETRY|PODIUM/.test(await text(page))) break;
  }
  await shot(page, 'c3-end'); console.log('RACE END:', await text(page));
  await context.close();
}
const all = { money, sellOwing, strip, run, street, streetrun, race, zand, twins, label, lights };
for (const job of jobs.length ? jobs : Object.keys(all)) {
  console.log('\n=== ' + job);
  try { await all[job](); } catch (err) { console.log('STOPPED', job, String(err).slice(0, 400)); }
}
console.log('\npage errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(0);
