// n31-storyrace.mjs (from _eventplay.mjs) - one Story round with ?ranklooks on the owner's switches;
// RACE_Q=... node tools/scratch/n31-storyrace.mjs up 1. Was: play test of a Story championship with real taps (?storyevents, ?ards=1, ?evlaps=1):
// EVENTS > CIRCUIT RACING > CHEAP HATCH CUP, every round raced by the game's own AI driver at the wheel,
// one RETRY, the bonus, then SEASON 2 round 1 at half pay. Pictures go to tools/scratch/n31race/.
// CHECK_PORT=8191 node tools/scratch/_eventplay.mjs up|wide [rounds]
// (up = 390x844 the whole series and season 2; wide = 844x390 the card and one round)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const OUT = new URL('./n31race/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const mode = process.argv[2] || 'up', wide = mode === 'wide';
const size = wide ? { width: 844, height: 390 } : { width: 390, height: 844 };
const LAPS = process.env.EVLAPS || '1';
// the owner's switches come in RACE_Q (name=1,name=2,...: a comma stands for &), ranklooks added
const LINK = '&' + (process.env.RACE_Q ?? '').replace(/,/g, '&') + '&ranklooks=1&evlaps=' + LAPS
  + '&menu=1&loadscreen=0';
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 2400000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const save = { v: 1, diff: 'game', money: 3000, rep: 30, licences: ['driving'],
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: LV }],
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
// RESUME=1: starts with three rounds of the series already accepted (the figures of a played series)
if (process.env.RESUME) {
  save.money = 4050;
  save.rep = 46;
  save.events = { 'cheap-hatch-cup': { season: 1, paid: true, dealt: 30, places: [10, 2, 4], pts: [6, 15, 12],
    best: [10, 2, 4], bonus: false, rv: [40, 46, 38, 14, 21, 35, 24, 7, 29, 14, 24, 15, 11, 18] } };
}
const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 900));
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
const shot = (name) => page.screenshot({ path: OUT + mode + (process.env.TAG || '') + '-' + name + '.png' });
async function tap(words, wait = 1200) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 30000, noWaitAfter: true });
  } catch (err) {
    await shot('stuck');
    console.log('STUCK waiting for', String(words), 'MENU:', await text(), 'BUTTONS:', await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.innerText.trim()).join(' | ')));
    throw err;
  }
  await page.waitForTimeout(wait);
}
// the game's own racing AI driver takes the wheel of the player's car for the round
const drive = () => page.evaluate(async () => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99)); let still = 0; let sim = 0;
  game.input.update = (dt) => {
    const rivals = (game.ai ?? []).map((rival) => rival.car);
    sim += dt; still = Math.hypot(game.car.vx, game.car.vy) < 1.5 && sim > 12 ? still + dt : 0;
    if (still > 5) { still = 0; game.reset(); }
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: rivals, hold: false }), reverse: 0, shiftUp: false, shiftDown: false };
  };
});
async function raceRound(label) {
  await page.waitForFunction(() => window.__game.mode === 'session' && !document.querySelector('#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(4000);
  await drive();
  const t0 = Date.now();
  while (Date.now() - t0 < 900000) {
    await page.waitForTimeout(5000);
    const now = await text();
    if (/ACCEPT/.test(now)) break;
  }
  await page.waitForTimeout(800);
  await shot(label + '-results');
  console.log(label + ' RESULTS:', await text());
}
async function openCard() {
  await tap(/^STORY$/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(3500);
  await tap(/^EVENTS/); await tap(new RegExp(process.env.CAT ?? 'GRASS TRACK'));
  // (the first event that is open to the car)
  const rows = await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter(
    (button) => button.offsetParent).map((button) => button.innerText.replace(/\s+/g, ' ')));
  console.log('EVENT ROWS:', JSON.stringify(rows));
  const open = rows.find((row) => !/BACK|NEEDS|LOCKED|NO SUITABLE|COMING|^STORY|HOME/.test(row));
  await tap(open.slice(0, 20));
}
const record = async () => JSON.stringify((await saved()).events);
await openCard();
await shot('card-before');
console.log('CARD BEFORE:', await text());
let was = await saved();
console.log('START money', was.money, 'rep', was.rep);
const rounds = process.argv[3] === '0' ? 0 : Number(process.argv[3]) || (wide ? 1 : 4);
for (let round = process.env.RESUME ? 4 : 1; round <= rounds; round++) {
  await tap(new RegExp('START ROUND ' + round), 500);
  await raceRound('r' + round);
  if (round === 2 && !wide) {
    // RESTART: the round never happened (nothing paid, nothing recorded)
    const mid = await saved();
    console.log('BEFORE RETRY money', mid.money, 'events', JSON.stringify(mid.events));
    await tap(/RETRY/, 500);
    await raceRound('r2retry');
  }
  was = await saved();
  await tap(/ACCEPT/, 3000);
  const now = await saved();
  await shot('card-after-r' + round);
  console.log('ROUND', round, 'ACCEPTED: money', was.money, '->', now.money, 'rep', was.rep, '->', now.rep,
    'events', JSON.stringify(now.events));
  console.log('CARD:', await text());
}
if (!wide && rounds === 4) {
  console.log('PAYMENTS', JSON.stringify((await saved()).payments.slice(0, 8)));
  await shot('card-done');
  was = await saved();
  await tap(/SEASON 2 · START ROUND 1/, 500);
  await raceRound('s2r1');
  await tap(/ACCEPT/, 3000);
  const now = await saved();
  await shot('card-season2');
  console.log('SEASON 2 ROUND 1: money', was.money, '->', now.money, 'rep', was.rep, '->', now.rep,
    'events', await record());
  console.log('CARD:', await text());
}
console.log('PICTURES in', process.cwd() + '/tools/scratch/eventplay/');
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
