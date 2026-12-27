// n28-ards-run.mjs - THE ARDS TEST AS THE OWNER MEETS IT: his own Story save (the SAVE_CODE
// environment variable; never printed) on the switches of his link, in the real game.
//   PLAN=walk            the three circuits passed one after the other, the licence, the save read
//                        again after a reload, the circuit list open
//   PLAN=fails LEG=1     one circuit failed in every way (RESET, a hit, cones, off the track, a cut,
//                        a slow lap), each followed by the real RETRY pressed by touch with no
//                        driver at the wheel: does the clock run, does the car answer the pedal
// Pictures come back as "PIC name base64" lines (tools/scratch/n28-pics.mjs writes them out).
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { decodeSave } = await import('../../src/story/savecode.ts');
const PLAN = process.env.PLAN || 'walk', LEG = Number(process.env.LEG || 1);
const WAYS = (process.env.WAYS || 'gas,cones,road,cut,slow').split(',');
const UP = { width: 390, height: 844 };
const T0 = Date.now(), errors = [];
const log = (...words) => console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', ...words);
setTimeout(() => { log('TIMEOUT', errors.join(' | ')); process.exit(2); }, Number(process.env.MAX_S || 1500) * 1000);
const save = decodeSave(process.env.SAVE_CODE.trim()).save;
// DONE=ards1: legs already passed before this run; DRIVER: the AI's difficulty at the wheel, 0..4
const DONE = (process.env.DONE || '').split(',').filter(Boolean), DRIVER = Number(process.env.DRIVER || 1);
save.done.push(...DONE.filter((each) => !save.done.includes(each)));
if (process.env.UNPAID) save.done = save.done.filter((each) => each !== 'ards-fee');
log('save loaded: rep', save.rep, 'money', save.money, 'fee paid', save.done.includes('ards-fee'));
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  localStorage.setItem('carsim.guideSeen', '1');
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); log('PAGE ERROR', String(err)); });
const cdp = await context.newCDPSession(page);
const LINK = LINK_NAMES.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0' + extraQuery();
async function open() {
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(3000);
  await tap(/^STORY$/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
  await page.waitForTimeout(3500);
}
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
  .replace(/\s+/g, ' ').slice(0, 1500));
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
async function pic(name) {
  const data = await page.screenshot({ type: 'jpeg', quality: 55, timeout: 200000 });
  console.log('PIC ' + name + ' ' + data.toString('base64'));
}
/** The real button, pressed by touch in its middle. */
async function tap(words, wait = 1200) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  try {
    // (not waiting for it to stand still: a slow page counts two drawn frames, not time)
    await button.waitFor({ timeout: 60000 });
    await button.evaluate((one) => one.scrollIntoView({ block: 'nearest' }));
    const box = await button.boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  } catch (err) {
    log('STUCK waiting for', String(words), 'MENU:', await text());
    await pic('stuck');
    throw err;
  }
  await page.waitForTimeout(wait);
}
// the touch controls upright: GAS low on the right, RESET at the top
const GAS = { x: 341, y: 775 }, RESET = { x: 115, y: 28 };
const holdGas = (isOn) => cdp.send('Input.dispatchTouchEvent', { type: isOn ? 'touchStart'
  : 'touchEnd', touchPoints: isOn ? [{ x: GAS.x, y: GAS.y, id: 1 }] : [] });
const look = () => page.evaluate(async () => {
  const eng = await import('/src/missions/engine.ts'), { shared } = await import('/src/game/state.ts');
  const game = window.__game, car = game.car;
  return { mode: shared.mode, clock: +eng.missionSeconds().toFixed(1), lap: shared.lapState.lap,
    lapT: +(shared.lapState.lapTime || 0).toFixed(1), last: shared.lapState.lastTime,
    kmh: Math.round(Math.hypot(car.vx, car.vy) * 3.6), x: Math.round(car.x), y: Math.round(car.y),
    paused: !!shared.paused, guide: !!shared.guide?.active, cones: game.coneTally,
    tyre: (car.spec.tyre?.id ?? 'own') + ' ' + Math.round((car.tyreT ?? [0]).reduce((a, b) => a + b, 0) / 4) + 'C wear ' + Math.max(...(car.tyreWear ?? [0])).toFixed(3),
    levels: car.levels && Object.values(car.levels).join('/'), wet: shared.weatherPlan ? 'WEATHER' : 'dry',
    hits: car.dmgHits || 0, says: eng.examinerLine?.() };
});
async function inSession() {
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 200000 }).catch(() => {});
}
/** After START or RETRY, nobody at the wheel: 7 s read once a second, GAS held from the third. */
async function watchStart(tag) {
  await inSession();
  const rows = [];
  for (let sec = 0; sec < 7; sec++) {
    if (sec === 2) await holdGas(true);
    await page.waitForTimeout(1000);
    rows.push(await look());
    if (sec === 3 && tag.startsWith('START')) await pic(tag.replace(/\W/g, '') + '-box');
  }
  await holdGas(false);
  const first = rows[0], last = rows[6];
  log(tag, last.clock - first.clock > 2 || !last.clock ? 'CLOCK RUNS' : 'CLOCK FROZEN',
    Math.hypot(last.x - first.x, last.y - first.y) > 2 ? 'CAR ANSWERS' : 'CAR DOES NOT MOVE',
    'clock', rows.map((row) => row.clock).join(','), 'kmh', rows.map((row) => row.kmh).join(','),
    JSON.stringify(last));
}
/** The game's own AI at the wheel from the pit box, bent into the way asked for. */
const drive = (way) => page.evaluate(async ({ how, skill }) => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const { shared } = await import('/src/game/state.ts');
  const { branchesOf, looseBandOf, racingLine, nearestIdx } = await import('/src/ai/line.ts');
  const level = game.level, pits = level.pits, driver = createAIDriver(level, aiTraits(skill, 0, 6, 99));
  const line = racingLine(level, looseBandOf(level, driver.traits.skill)), car = game.car;
  const branch = branchesOf(level, line).pit;
  let onRoad = Math.hypot(car.vx, car.vy) > 0 && false;
  if (pits && branch) {
    car._pitPick = pits.boxes.length - 1;
    driver.state.path = branch;
    driver.state.i = nearestIdx(branch.pts, car.x, car.y);
    driver.state.pit = { plan: 99, decLap: 99, want: false, done: true, phase: 'out', until: 0,
      boxI: driver.state.i };
  }
  window.__stock = window.__stock || game.input.update;
  let offS = 0, isCut = false;
  const steerTo = (x, y) => {
    const turn = Math.atan2(y - car.y, x - car.x) - car.heading;
    return Math.max(-1, Math.min(1, 2.2 * Math.atan2(Math.sin(turn), Math.cos(turn))));
  };
  game.input.update = (dt) => {
    let out = driver.drive(car, Math.max(dt, 1 / 120), { cars: game.ai.map((one) => one.car),
      hold: false, lap: 1, laps: 99, pits: { on: !!pits, compulsory: false } });
    const speed = Math.hypot(car.vx, car.vy), lap = shared.lapState;
    const isFree = lap.lapTime > 12;   // (the out lap will do: the rules hold from the pit box)
    if (how === 'slow' && lap.lap === 2 && lap.lapTime > 1) out = { ...out,
      throttle: speed > 13 ? 0 : out.throttle };
    if (how === 'cones' && isFree) {
      // at the nearest standing cone ahead, 45 km/h
      let best = null, near = 60;
      for (const cone of game.cones.list) {
        if (cone.kind !== 'cone' || cone.down > 0.3) continue;
        const dx = cone.x - car.x, dy = cone.y - car.y, dist = Math.hypot(dx, dy);
        const along = dx * Math.cos(car.heading) + dy * Math.sin(car.heading);
        if (along > 3 && along > dist * 0.8 && dist < near) { near = dist; best = cone; }
      }
      out = { ...out, throttle: speed < 12 ? 0.6 : 0, brake: speed > 15 ? 0.5 : 0,
        ...(best ? { steer: steerTo(best.x, best.y) } : {}) };
    }
    if (how === 'road' && isFree) {
      offS += dt;
      out = { ...out, steer: offS < 1.2 ? 0.55 : 0, throttle: speed < 8 ? 0.7 : 0,
        brake: speed > 14 ? 0.7 : 0 };
    }
    if (how === 'cut' && isFree && !isCut) {
      isCut = true;
      window.__cut = true;
    }
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...out, reverse: 0, shiftUp: false,
      shiftDown: false };
  };
  if (how !== 'cut') return;
  // (a cut is made by the tool: the car stood beside the track, then beside it 120 m on, then back)
  const { onTrack, querySubtrack } = await import('/src/lab.ts');
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  window.__cut = false;
  (async () => {
    while (!window.__cut) await wait(50);
    const sub = level.subtrack, at = querySubtrack(sub, car.x, car.y).trackDist;
    for (const [on, side] of [[0, sub.width / 2 + 6], [120, sub.width / 2 + 6], [122, 0]]) {
      const spot = onTrack(sub, (at + on) % sub.totalDist, side, {});
      car.x = spot.x; car.y = spot.y; car.heading = spot.rot;
      car.vx = Math.cos(spot.rot) * 8; car.vy = Math.sin(spot.rot) * 8;
      await wait(120);
    }
  })();
}, { how: way, skill: DRIVER });
const undrive = () => page.evaluate(() => { if (window.__stock) window.__game.input.update = window.__stock; });
const ENDED = /PASSED|FAILED|NOT PASSED/;
/** Waits for the sheet; the instructor's lines as they come. */
async function sheet(tag, maxS = 1500) {
  const from = Date.now();
  let line = null, lap = 0, pictured = 0;
  while (Date.now() - from < maxS * 1000) {
    await page.waitForTimeout(400);
    if (ENDED.test(await text())) break;
    const now = await look();
    if (now.lap !== lap) { log('  ', tag, 'lap', now.lap, 'last', now.last, JSON.stringify(now.cones), now.tyre, now.levels, now.wet); lap = now.lap; }
    if (now.says !== line) { line = now.says; if (line) log('   says:', line, '(lap', now.lap, now.lapT + ' s)'); }
    if (PLAN === 'walk' && pictured < 2 && now.lap === pictured + 1 && now.kmh > 40) { await pic(tag.replace(/\W/g, '') + '-lap' + now.lap); pictured++; }
  }
  await page.waitForTimeout(700);
  log('SHEET', tag, 'after', ((Date.now() - from) / 1000).toFixed(0) + ' s:', await text(), JSON.stringify(await look()));
  await pic(tag.replace(/\W/g, '') + '-sheet');
}
const NAMES = [/BRANDS SNATCH/, /CASTLE KUM/, /THRUSTON/];
const report = async (tag) => { const now = await saved(); log('SAVE', tag, 'money', now.money, 'rep', now.rep, 'licences', now.licences.join(), 'ards', now.done.filter((each) => /ards/.test(each)).join(), 'own cars', JSON.stringify(now.owned.map((car) => [car.carId, Object.values(car.levels).join('/'), car.tyre ?? '-', car.tyres?.length ?? '-']))); };
async function toList() {
  if (!/BRANDS SNATCH/.test(await text())) {
    if (/LICENCES/.test(await text()) === false || !/ARDS RACE/.test(await text())) {
      await tap(/^EVENTS/);
      log('EVENTS:', await text());
      await tap(/^LICENCES/);
    }
    log('LICENCES:', await text());
    await pic('licences');
    await tap(/ARDS RACE/);
  }
  log('ARDS LIST:', await text());
  await pic('ardslist-' + (await saved()).done.filter((each) => /^ards\d/.test(each)).length);
}
await open();
await report('at the start');
await toList();
if (PLAN === 'walk') {
  for (let leg = 0; leg < 3; leg++) {
    if (DONE.includes('ards' + (leg + 1))) continue;
    if (!/BRANDS SNATCH/.test(await text())) await toList();
    await tap(NAMES[leg]);
    log('LEG', leg + 1, await text());
    await pic('leg' + (leg + 1));
    await tap(/START/, 300);
    await inSession();
    await page.waitForTimeout(3000);
    // (RETRY1=1: the first leg is failed by RESET first, its RETRY watched)
    if (process.env.RETRY1 && leg === 0) {
      await page.touchscreen.tap(RESET.x, RESET.y);
      await sheet('fail reset', 60);
      await tap(/RETRY/, 100);
      await watchStart('RETRY after reset');
    }
    let tries = 0;
    for (;;) {
      tries++;
      await drive('pass');
      await sheet('leg' + (leg + 1) + ' try' + tries);
      if (!/NOT PASSED|FAILED/.test(await text()) || tries >= 4) break;
      await undrive();
      await tap(/RETRY/, 300);
      await inSession();
      await page.waitForTimeout(3000);
    }
    log('LEG', leg + 1, 'TRIES', tries);
    await undrive();
    await report('after leg ' + (leg + 1));
    await tap(/ACCEPT/, 3000);
  }
  log('AFTER THE LAST:', await text());
  await pic('after-last');
  await open();
  await report('after a reload');
  await tap(/^EVENTS/);
  log('EVENTS:', await text());
  await pic('events-licensed');
  await tap(/CIRCUIT RACING/);
  log('CIRCUIT RACING:', await text());
  await pic('circuit-list');
} else {
  await tap(NAMES[LEG - 1]);
  log('LEG', LEG, await text());
  await tap(/START/, 300);
  await watchStart('START');
  if (!process.env.WAYS) await page.touchscreen.tap(RESET.x, RESET.y);
  for (const way of [...(process.env.WAYS ? [] : ['reset']), ...WAYS]) {
    if (way === 'gas') { await holdGas(true); await sheet('fail gas (GAS held, no steering)', 90); await holdGas(false); }
    else if (way === 'reset') await sheet('fail reset', 30);
    else {
      await drive(way);
      await sheet('fail ' + way, way === 'slow' ? 900 : 300);
      await undrive();
    }
    if (!ENDED.test(await text())) { log('NO SHEET for', way); await pic('nosheet-' + way); await page.touchscreen.tap(RESET.x, RESET.y); await page.waitForTimeout(3000); }
    await tap(/RETRY/, 100);
    await watchStart('RETRY after ' + way);
    if (ENDED.test(await text())) { log('  (it ended while GAS was held:', (await text()).slice(0, 200) + ')'); await tap(/RETRY/, 100); await inSession(); await page.waitForTimeout(2500); }
  }
  await report('end');
}
log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
