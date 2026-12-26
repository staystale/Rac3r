// _trophyconfetti.mjs - ?trophyhome: the confetti behind the trophy card by result (3rd, 2nd, 1st,
// the diamond; mid-fall at 390x844, the diamond also on its side) and the diamond's frame times at
// a phone's density with the confetti falling against the card alone. Pictures in
// tools/scratch/trophyconfetti/.   CHECK_PORT=8194 node tools/scratch/_trophyconfetti.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
for (const pair of ['trophyset=1', 'storyevents=1', 'trophyhome=1']) {
  const [name, value] = pair.split('=');
  process.env[name.toUpperCase()] = value;
}
const OUT = new URL('./trophyconfetti/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const UP = { width: 390, height: 844 }, WIDE = { width: 844, height: 390 };
const BASE = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock worldweather trophyset trophyhome').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&menu=1&touch=1&guide=0&loadscreen=0&noaudio=1';
const save = { v: 1, diff: 'game', money: 20000, rep: 120, licences: ['driving', 'ards'], owned: [
  { id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: { engine: 2, body: 2, suspension: 2,
    drivetrain: 2, quality: 8 } }], done: ['tc5', 'hw-first'], tried: true, started: true,
market: { seed: 4242, bought: [], saved: [] } };
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1200000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
async function open(size, density) {
  const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true,
    deviceScaleFactor: density });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, save);
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${BASE}&night=0`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
  await page.waitForTimeout(3500);
  return { page, context };
}
const present = (page, eventId, place, isDiamond) => page.evaluate(async ([id, rank, dia]) => {
  const mod = await import('/src/menu/trophypresent.ts');
  window.__calm = [];
  mod.presentTrophy({ root: document.getElementById('menu'), openedAt: 0,
    api: { calm: (on) => window.__calm.push(on) } }, id, rank, dia, () => { window.__closed = true; });
}, [eventId, place, isDiamond]);
const close = (page) => page.evaluate(() => [...document.querySelectorAll('#menu button')]
  .find((b) => /CONTINUE/.test(b.innerText))?.click());
const CASES = [['third', 'van-cup', 3, false, 600], ['second', 'folk-friday', 2, false, 800],
  ['first', 'cheap-hatch-cup', 1, false, 1000], ['diamond', 'sheep-stages', 1, true, 1700]];
{
  const { page, context } = await open(UP, 1);
  for (const [name, id, place, dia, at] of CASES) {
    await present(page, id, place, dia);
    await page.waitForTimeout(at);
    await page.screenshot({ path: OUT + 'confetti-' + name + '-up.png' });
    await page.waitForTimeout(4500);
    await close(page);
    await page.waitForTimeout(1200);
    console.log(name, 'calm calls:', JSON.stringify(await page.evaluate(() => window.__calm)));
  }
  await context.close();
}
{
  const { page, context } = await open(WIDE, 1);
  await present(page, 'sheep-stages', 1, true);
  await page.waitForTimeout(1800);
  await page.screenshot({ path: OUT + 'confetti-diamond-wide.png' });
  await context.close();
}
// the diamond's frames at a phone's density: while the confetti falls, then the card alone
{
  const { page, context } = await open(UP, 3);
  const gaps = (ms) => page.evaluate((span) => new Promise((resolve) => {
    const list = []; let last = performance.now(); const end = last + span;
    const tick = (now) => { list.push(now - last); last = now; if (now < end) requestAnimationFrame(tick); else resolve(list); };
    requestAnimationFrame(tick);
  }), ms);
  const stats = (list) => ({ frames: list.length, mean: +(list.reduce((sum, gap) => sum + gap, 0) / list.length).toFixed(2), worst: +Math.max(...list).toFixed(1) });
  for (let round = 0; round < 3; round++) {
    await present(page, 'sheep-stages', 1, true);
    const falling = await gaps(3800);
    await page.waitForTimeout(1500);
    const alone = await gaps(3000);
    console.log('FRAMES diamond round', round, 'confetti falling', JSON.stringify(stats(falling)), '| card alone', JSON.stringify(stats(alone)));
    await close(page);
    await page.waitForTimeout(800);
  }
  await context.close();
}
// calm is the card's life: on while it is up, off after CONTINUE (the button's blink delay waited
// for) and off when the card is taken away any other way
{
  const { page, context } = await open(UP, 1);
  const show = () => page.evaluate(async () => {
    const mod = await import('/src/menu/trophypresent.ts');
    mod.presentTrophy({ root: document.getElementById('menu'), openedAt: 0,
      api: { calm: (on) => { window.__game.calm = on; } } }, 'cheap-hatch-cup', 1, false, () => {});
  });
  const flag = () => page.evaluate(() => window.__game.calm);
  await show();
  await page.waitForTimeout(600);
  console.log('CALM while the card is up:', await flag());
  await close(page);
  await page.waitForTimeout(1500);
  console.log('CALM after CONTINUE (waited 1.5 s):', await flag());
  await show();
  await page.waitForTimeout(600);
  await page.evaluate(() => { document.getElementById('menu').innerHTML = ''; });
  await page.waitForTimeout(300);
  console.log('CALM after the card was taken away without CONTINUE:', await flag());
  await context.close();
}
{
  const { page, context } = await open(UP, 3);
  const cost = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 390; canvas.height = 844;
    const ctx = canvas.getContext('2d'), rounds = 2000;
    const run = (pieces) => { const start = performance.now(); for (let round = 0; round < rounds; round++) { ctx.clearRect(0, 0, 390, 844); for (let i = 0; i < pieces; i++) { ctx.fillStyle = i % 2 ? '#ffc928' : '#6fc6f2'; ctx.fillRect(i % 390, (i * 7 + round) % 844, 14, 8); } } return (performance.now() - start) / rounds; };
    return { none: +run(0).toFixed(4), diamond420: +run(420).toFixed(4) };
  });
  console.log('CONFETTI OWN COST per frame (ms): clear only', cost.none, '| 420 pieces', cost.diamond420);
  await context.close();
}
console.log('DONE page errors:', errors.length, errors.join(' | '));
await browser.close();
server.stop();
