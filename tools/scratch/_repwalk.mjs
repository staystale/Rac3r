// _repwalk.mjs - ?repfloor in the real game: a bust from rep 2 gives REP BELOW ZERO after ACCEPT, a
// bust from -9 gives CAREER OVER; LAST CHANCE from a drop not shown yet; a reload changes nothing;
// START AGAIN keeps the licences. Pictures upright and on its side, the button in view in each.
//   RAC3R_QUERY=... node tools/scratch/_repwalk.mjs
import { mkdirSync } from 'node:fs';
import { freshRecord } from '../../src/story/eventsave.ts';
import { trophyEvents } from '../../src/story/trophyplace.ts';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const OUT = 'tools/scratch/repwalk', SIZES = [[390, 660], [844, 390]];
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
let bad = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) bad++;
};
const LICENCES = ['driving', 'advanced', 'ards'];
const saveOf = (rep, more = {}, done = []) => ({ v: 1, diff: 'realish', money: 9000, rep,
  licences: LICENCES, owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: {
    engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 6 } }],
  done: ['tc5', 'cop-letoff', 'hw-first', ...done], tried: true, started: true, ...more });
const TICKETS = Array.from({ length: 10 }, (unused, index) => `c${80 + index}.200.${index}..MARKET DAY`);
// three finished series, two of them won
const SERIES = Object.fromEntries(trophyEvents().slice(0, 3).map((event, index) => [event.id,
  { ...freshRecord(1), top: index ? 1 : 3, last: 3 }]));

async function open([width, height], save) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  await context.addInitScript((seed) => {
    if (!localStorage.getItem('carsim.story.v1')) localStorage.setItem('carsim.story.v1',
      JSON.stringify({ v: 1, backedOut: true, save: seed }));
  }, save);
  const page = await context.newPage();
  page.on('pageerror', (error) => { bad++; console.log('PAGE ERROR', error.stack); });
  const size = `${width}x${height}`;
  const at = {
    page, size, close: () => context.close(),
    shot: (tag) => page.screenshot({ path: `${OUT}/${tag}-${size}.png` }),
    text: () => page.evaluate(() => document.querySelector('#menu').innerText.replace(/\s+/g, ' ')),
    saved: () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save),
    tap: async (label) => {
      const button = page.locator('#menu button', { hasText: label }).first();
      await button.waitFor({ state: 'attached', timeout: 120000 });
      await button.evaluate((each) => { each.scrollIntoView({ block: 'center' }); each.click(); });
      await page.waitForTimeout(1500);
    },
    // the button as it stands, without scrolling: wholly on the screen
    inView: (label) => page.evaluate((words) => {
      const button = [...document.querySelectorAll('#menu button')].find((each) =>
        each.innerText.includes(words));
      if (!button) return false;
      const box = button.getBoundingClientRect();
      return box.top >= 0 && box.left >= 0 && box.bottom <= innerHeight && box.right <= innerWidth
        && button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    }, label),
    wait: async (selector) => {
      await page.waitForSelector(selector, { state: 'attached', timeout: 300000 });
      await page.waitForTimeout(2500);
    },
    story: async () => {
      await page.goto(`${server.url}/?touch=1&guide=0&rules=0&loadscreen=0&noaudio=1&menu=1${extraQuery()}`);
      await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 600000 });
      await page.waitForTimeout(3000);
      await at.tap(/^STORY/);
    },
  };
  await at.story();
  return at;
}

/** A card of the three: its words, its button in view, a picture. */
async function card(at, tag, words, button) {
  const text = await at.text();
  check(`${at.size} ${tag}: the words`, words.every((each) => text.includes(each)), text.slice(-260));
  check(`${at.size} ${tag}: the button is in view`, await at.inView(button));
  await at.shot(tag);
}

/** Drives a highway run into a bust and accepts it. */
async function bustRun(at) {
  await at.tap(/^EVENTS/);
  await at.tap(/HIGHWAY RUN/);
  if (!/START RUN/.test(await at.text())) await at.tap(/KM\s*PAYS/);
  await at.tap(/START RUN/);
  await at.page.waitForFunction("window.__game.flow && window.__game.level?.id === 'highway' "
    + "&& window.__game.flow.state === 'racing'", null, { timeout: 600000 });
  // (a gantry camera catches the car, which starts the chase; it then stands still)
  await at.page.evaluate(async () => {
    const { __game: game } = window;
    const began = performance.now();
    // (gantries stand 3 km apart: one is stood 25 m ahead, again each second until it was passed)
    let gantry = null, stoodAt = -9999;
    while (!game.camCaught && performance.now() - began < 90000) {
      const car = game.car, cos = Math.cos(car.heading), sin = Math.sin(car.heading);
      if (performance.now() - stoodAt > 1000) {
        stoodAt = performance.now();
        if (!gantry) game.level.props.push(gantry = { kind: 'gantry', wid: 26 });
        Object.assign(gantry, { x: car.x + cos * 25, y: car.y + sin * 25, ang: car.heading,
          _camHit: 0 });
      }
      car.vx = cos * 50;
      car.vy = sin * 50;
      await new Promise((done) => setTimeout(done, 15));
    }
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0 });
    return game.camCaught && { mph: game.camCaught.mph, fine: game.camCaught.fine };
  });
  for (let tries = 0; tries < 300; tries++) {
    const isBusted = await at.page.evaluate(() => {
      const { traffic, car, busted } = window.__game;
      if (busted) return true;
      const heat = traffic.police().heats.get(car);
      if (heat && Math.hypot(car.vx, car.vy) < 2) {
        Object.defineProperty(heat, 'bustT', { get: () => 5, set() {}, configurable: true });
        heat.stars = 1;
      }
      return false;
    });
    if (isBusted) break;
    await at.page.waitForTimeout(300);
  }
  check(`${at.size}: busted`, await at.page.evaluate('!!window.__game.busted'));
  await at.page.waitForTimeout(5500);
}

const below = await open(SIZES[0], saveOf(2));
await below.wait('.hmenu');
await bustRun(below);
check('no card over the results', !(await below.text()).includes('BELOW ZERO'));
check('the results say REP -3', /REP -3\b/.test(await below.text()), (await below.text()).slice(-200));
await below.shot('0-results');
await below.tap(/ACCEPT/);
await below.wait('.mstone');
await card(below, '1-below', ['REP BELOW ZERO', '-1', 'AT -10 YOUR CAREER IS OVER.'], 'FAIR ENOUGH');
await below.tap(/FAIR ENOUGH/);
await below.shot('1-below-home');
check('the card goes, rep -1 is saved', !(await below.text()).includes('BELOW ZERO')
  && (await below.saved()).rep === -1);
await below.story();
await below.wait('.hmenu');
check('after a reload: -1, no card again', /REP -1\b/.test(await below.text())
  && !(await below.text()).includes('BELOW ZERO'));
await below.close();

for (const [size, rep, mark, tag, words, button] of [
  [SIZES[1], -3, 'rep-below', '1-below', ['REP BELOW ZERO', '-3'], 'FAIR ENOUGH'],
  [SIZES[0], -9, 'rep-last', '2-last', ['LAST CHANCE', '-9', 'WITH SOUP.'], 'NO PRESSURE'],
  [SIZES[1], -9, 'rep-last', '2-last', ['LAST CHANCE', '-9', 'WITH SOUP.'], 'NO PRESSURE']]) {
  const at = await open(size, saveOf(rep, {}, [mark]));
  await at.wait('.mstone');
  await card(at, tag, words, button);
  await at.close();
}

const OVER = ['CAREER OVER', 'BURGER VAN', 'TROPHIES 3 OF', 'BEST RESULT P1 IN 2 EVENTS',
  'POLICE TICKETS 10+', 'YOU KEEP YOUR LICENCES.'];
for (const size of SIZES) {
  const at = await open(size, saveOf(-9, { tickets: TICKETS, events: SERIES }));
  await at.wait('.hmenu');
  await bustRun(at);
  await at.tap(/ACCEPT/);
  await at.page.waitForFunction("document.querySelector('#menu').innerText.includes('CAREER OVER')",
    null, { timeout: 300000 });
  await at.page.waitForTimeout(1500);
  await card(at, '3-over', OVER, 'START AGAIN');
  check(`${at.size}: MAIN MENU is in view too, and nothing else to press`, await at.inView('MAIN MENU')
    && await at.page.evaluate(() => document.querySelectorAll('#menu button').length) === 2);
  await at.tap(/MAIN MENU/);
  await at.page.waitForTimeout(5000);
  check(`${at.size}: MAIN MENU leaves, still over`, !(await at.text()).includes('CAREER OVER')
    && /TEST MODE/.test(await at.text()) && (await at.saved()).rep === -10, (await at.text()).slice(0, 160));
  await at.shot('3-main-menu');
  await at.tap(/^STORY/);
  await at.page.waitForTimeout(6000);
  await card(at, '3-over-again', OVER, 'START AGAIN');
  await at.story();
  await at.page.waitForTimeout(6000);
  check(`${at.size}: closing the page does not undo it`, (await at.text()).includes('CAREER OVER')
    && (await at.saved()).rep === -10, (await at.text()).slice(0, 120));
  await at.shot('3-over-reload');
  await at.tap(/START AGAIN/);
  await at.wait('.hmenu');
  const fresh = await at.saved();
  check(`${at.size}: a new career with the licences`, fresh.rep === 0 && fresh.tried === true
    && JSON.stringify(fresh.licences) === JSON.stringify(LICENCES) && !fresh.owned.length
    && !fresh.tickets && !fresh.events, JSON.stringify(fresh).slice(0, 200));
  await at.shot('4-fresh');
  await at.close();
}
console.log(bad ? 'FAILED ' + bad : 'ALL OK');
await browser.close();
server.stop();
process.exit(bad ? 1 : 0);
