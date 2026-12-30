// _n58shots.mjs - YOUR OWN HOME with its garage (?homegarage): the hub's own picture of a home you
// OWN (detached, mansion, carstle), with N parked cars, at the phone's sizes, day or night, with
// every tap zone listed and how many cars are on the screen (not under the menu or the strip).
// node tools/scratch/_n58shots.mjs <out dir> <home id> <cars> [night|card|tap] [garage=0]
// env: SIZES=440x746,844x390 SETS=20 DSF=2 EXTRA=&x=1 GARAGE=0 (the switch off, the same save)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'n58') + '/', HOME = process.argv[3] || 'detached';
const COUNT = Number(process.argv[4] || 12), MODE = process.argv[5] || '';
const SETS = Number(process.env.SETS || 20), DSF = Number(process.env.DSF || 2);
const HAS_GARAGE = process.env.GARAGE !== '0';
mkdirSync(OUT, { recursive: true });
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id));
const TYRES = ['pre-spun', 'all-season', 'mud-plugger', 'road-sport', 'semi-slick'];
const storeOf = () => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000,
  rep: 1700, licences: [], done: ['tc1', 'tc2'], tried: true, started: true, home: MODE === 'buy' ? 'semi' : HOME,
  ...(HOME === 'carstle' ? { carstleTrack: 'a' } : {}),
  cards: { homes: ['flat', 'terrace', 'semi', 'detached', 'mansion', 'carstle'], offers: [],
    ...(MODE === 'buy' ? {} : { guides: ['garage'] }) },
  owned: Array.from({ length: COUNT }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 7) % POOL.length].id, condition: 'fair',
    levels: stockLevels(POOL[(i * 7) % POOL.length].id), uses: i * 3 })),
  rack: Array.from({ length: SETS }, (unused, i) => ({ tyre: TYRES[i % TYRES.length],
    wear: [0, 0.3, 0.7, 0.95].map((w) => Math.min(0.98, (w + i * 0.13) % 1)) })) } });
/** MORE, HOMES, the detached, BUY, PAY: the purchase, the card after it, GOT IT, the save's word. */
async function buyDetached(page, tag) {
  const press = async (text) => {
    await page.locator('#menu button', { hasText: text }).first().click();
    await page.waitForTimeout(1200);
  };
  await press(/^MORE/);
  await press(/^HOMES/);
  await press(/DETACHED/);
  await press(/^BUY/);
  await page.screenshot({ path: `${tag}-1-sheet.png` });
  await press(/^PAY/);
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${tag}-2-card.png` });
  const words = await page.evaluate(() => document.querySelector('#menu').innerText.replace(/\n/g, ' | '));
  console.log('after the purchase the screen says:', words.slice(0, 160));
  await press(/GOT IT/);
  await page.screenshot({ path: `${tag}-3-after.png` });
  console.log('saved guides', await page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1'))
    .save.cards.guides));
}

/** MODE limo: a long vehicle (env LIMO) on the mansion's ring at a quarter and a third turn, the hub's frame. */
async function limoShots(page, tag) {
  const row = ROSTER.find((entry) => entry.id === (process.env.LIMO || 'routemonster'));
  const base = row.lf + row.lr, ring = HAS_GARAGE ? 13.5 : 13, centre = [0, -14];
  await page.addStyleTag({ content: '#menu, .hmenu, .hstrip { opacity: 0 !important; }' });
  for (const degrees of [20, 125, 200]) {
    // (the front axle on the middle line, the body's middle half a wheelbase behind it)
    const turn = Math.sqrt(ring * ring - (base / 2) ** 2), angle = degrees * Math.PI / 180;
    const lead = Math.atan2(base / 2, turn);
    await page.evaluate(([id, px, py, head]) => {
      const game = window.__game;
      game.selectCar(id);
      Object.assign(game.car, { x: px, y: py, heading: head, vx: 0, vy: 0, yawRate: 0 });
      game.renderer.snap(game.car);
    }, [row.id, centre[0] + turn * Math.cos(angle - lead), centre[1] + turn * Math.sin(angle - lead),
      angle + Math.PI / 2 - lead]);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${tag}-limo-${row.id}-${degrees}.png` });
  }
}

/** After the rack screen: BACK, with the page noting every 25 ms the sets out, standing and the camera. */
async function backShots(page) {
  await page.evaluate(async () => {
    const rack = await import('/src/game/hubrack.ts');
    window.__rec = [];
    const begun = performance.now();
    setInterval(() => window.__rec.push([Math.round(performance.now() - begun), rack.areStacksOut(),
      window.__game.cones.list.filter((obj) => obj.rack !== undefined).length,
      Math.round(window.__game.renderer.cam.x * 10) / 10]), 25);
  });
  await page.locator('#menu button', { hasText: /BACK/ }).first().click();
  await page.waitForTimeout(4000);
  const rec = await page.evaluate(() => window.__rec);
  // (only the moments something changed: the sets out, the sets standing, the camera moving or still)
  const moves = [];
  rec.forEach((row, i) => {
    const last = moves[moves.length - 1];
    if (!last || last[1] !== row[1] || last[2] !== row[2] || (i % 8 === 0)) moves.push(row);
  });
  console.log('BACK: [ms, stacks out, sets standing, camera x]', JSON.stringify(moves));
}

/** MODE film: the pictures the page itself shows, one after another, from the garage tap on (a screencast). */
async function filmOpening(page, tag, report) {
  const tap = report.taps.find((zone) => /Garage/.test(zone[0]));
  if (!tap) return console.log('NO GARAGE TAP');
  const frames = [], session = await page.context().newCDPSession(page);
  session.on('Page.screencastFrame', async (event) => {
    frames.push({ at: event.metadata.timestamp, data: event.data });
    await session.send('Page.screencastFrameAck', { sessionId: event.sessionId }).catch(() => {});
  });
  await session.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
  await page.waitForTimeout(500);
  const before = frames.length;
  await page.mouse.click(tap[1] + tap[3] / 2, tap[2] + tap[4] / 2);
  await page.waitForTimeout(4000);
  await session.send('Page.stopScreencast');
  const after = frames.slice(Math.max(0, before - 1));
  const first = after[0] ? after[0].at : 0;
  // (the first picture before the tap, then every picture shown, ten of them spread over the opening)
  const pick = Array.from({ length: 10 }, (unused, i) => after[Math.min(after.length - 1,
    Math.round(i * (after.length - 1) / 9))]);
  pick.forEach((frame, i) => writeFileSync(`${tag}-film-${String(i).padStart(2, '0')}.png`,
    Buffer.from(frame.data, 'base64')));
  console.log('film: pictures the page showed from the tap on:', after.length, 'times (s):',
    JSON.stringify(pick.map((frame) => +(frame.at - first).toFixed(2))));
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const levelId = MODE === 'buy' ? 'storyhub-semi' : 'storyhub-' + HOME + (HOME === 'carstle' ? '-a' : '');
for (const size of (process.env.SIZES || '440x746,844x390').split(',')) {
  const [width, height] = size.split('x').map(Number);
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: DSF,
    isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), storeOf());
  // (MODE film: the page's clock can run slow from the tap on, so a slow screenshot is a short step)
  if (MODE === 'film') {
    await context.addInitScript(() => {
      const real = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window);
      let virtual = real(), last = virtual;
      performance.now = () => {
        const now = real();
        virtual += (now - last) * (window.__slow ?? 1);
        last = now;
        return virtual;
      };
      window.requestAnimationFrame = (frame) => raf(() => frame(performance.now()));
    });
  }
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${HOME} ${width}: ${err}`));
  page.on('console', (msg) => msg.type() === 'error' && console.log('console:', msg.text()));
  const began = Date.now();
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1`
    + '&storyhub=1&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&homebuy=1&carstle=1'
    + `&owncards=1&night=${MODE === 'night' ? 1 : 0}${HAS_GARAGE ? '&homegarage=1' : ''}`
    + (process.env.EXTRA || ''));
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction(`window.__game.level && window.__game.level.id === '${levelId}' `
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  console.log('hub up after ms', Date.now() - began);
  await page.waitForTimeout(5000);
  if (MODE === 'buy') {
    await buyDetached(page, `${OUT}buy-${width}x${height}`);
    await context.close();
    continue;
  }
  const tag = `${OUT}${HOME}-${COUNT}${HAS_GARAGE ? '' : '-off'}-${width}x${height}`
    + (MODE === 'night' ? '-night' : '');
  const report = await page.evaluate(() => {
    const rect = (el) => { const box = el.getBoundingClientRect(); return [Math.round(box.x),
      Math.round(box.y), Math.round(box.width), Math.round(box.height)]; };
    const game = window.__game, renderer = game.renderer;
    const standing = [game.car, ...game.traffic.parked.filter((entry) => entry.isHome)
      .map((entry) => entry.car)];
    const boxes = standing.map((car) => ({ x: renderer.toScreenX(car.x),
      y: renderer.toScreenY(car.y) }));
    const blocks = ['.hmenu', '.hstrip', '.hcap'].map((sel) => document.querySelector(sel))
      .filter(Boolean).map((el) => el.getBoundingClientRect());
    const inView = (box) => box.x > 0 && box.y > 0 && box.x < innerWidth && box.y < innerHeight
      && !blocks.some((blk) => box.x > blk.left && box.x < blk.right && box.y > blk.top
        && box.y < blk.bottom);
    return { cars: boxes.length, onScreen: boxes.filter(inView).length,
      taps: [...document.querySelectorAll('#menu .htap')].filter((el) => !el.hidden)
        .map((el) => [el.getAttribute('aria-label') || 'car', ...rect(el)]),
      parked: window.__game.traffic.parked.length };
  });
  console.log(size, 'cars', report.cars, 'on screen', report.onScreen, 'parked', report.parked);
  const zones = report.taps.map((zone) => zone.slice(1));
  let overlap = 0;
  zones.forEach((one, i) => zones.slice(i + 1).forEach((two) => {
    if (one[0] < two[0] + two[2] && two[0] < one[0] + one[2] && one[1] < two[1] + two[3]
      && two[1] < one[1] + one[3]) overlap++;
  }));
  // (the garage's own zone against every other: the one pair that must be none)
  const garageZone = report.taps.find((zone) => /Garage/.test(zone[0]));
  const garageHits = garageZone ? report.taps.filter((zone) => zone !== garageZone
    && garageZone[1] + 1 < zone[1] + zone[3] && zone[1] + 1 < garageZone[1] + garageZone[3]
    && garageZone[2] + 1 < zone[2] + zone[4] && zone[2] + 1 < garageZone[2] + garageZone[4])
    .map((zone) => zone.join('/')) : -1;
  console.log(size, 'garage zone overlaps (more than 1 px)', JSON.stringify(garageHits));
  console.log(size, 'tap zones', zones.length, 'overlapping pairs', overlap,
    JSON.stringify(report.taps.filter((zone) => zone[0] !== 'car')));
  await page.screenshot({ path: `${tag}-menu.png` });
  if (MODE === 'limo') await limoShots(page, tag);
  if (MODE === 'film') await filmOpening(page, tag, report);
  if (MODE === 'tap') {
    const tap = report.taps.find((zone) => /Garage/.test(zone[0]));
    if (tap) {
      await page.mouse.click(tap[1] + tap[3] / 2, tap[2] + tap[4] / 2);
      await page.waitForFunction("/TYRE RACK/.test(document.querySelector('#menu').innerText)",
        null, { timeout: 60000 }).catch(() => console.log('the rack did not open in 60 s'));
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${tag}-rackscreen.png` });
      if (process.env.BACK) await backShots(page);
      console.log('tapped the garage; screen text:',
        (await page.evaluate(() => document.querySelector('#menu').innerText)).slice(0, 80)
          .replace(/\n/g, ' | '));
    } else console.log('NO GARAGE TAP');
  }
  await page.addStyleTag({ content: '#menu, .hmenu, .hstrip { opacity: 0 !important; }' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${tag}-alone.png` });
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
