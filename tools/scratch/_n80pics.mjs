// _n80pics.mjs - pictures for the n80 plan (impound, overdue loan, the road tap, track day price):
// the REAL game's screens at 440x746 with a car that owes something; the proposed words are put
// over the real screen by script (marked PROPOSED in the filename), nothing is built.
// OUT=folder CHECK_PORT=8191 node tools/scratch/_n80pics.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n80pics';
mkdirSync(OUT, { recursive: true });
const sets = JSON.parse(readFileSync(new URL('../lib/linkflags.json', import.meta.url), 'utf8'));
const LINK = sets.normal.map((name) => '&' + name + '=1').join('') + '&menu=1&noaudio=1&bundle=0&guide=0';
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const errors = [];
const save = { v: 1, diff: 'game', money: 2400, rep: 300, licences: ['driving'],
  owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good', owed: 150, hurt: [0, 0, 0, 0],
    levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 5 } },
  { id: 'c2', carId: 'saloon-rwd', condition: 'good',
    levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 5 } }],
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] },
  loan: { term: 'short', borrowed: 2000, owed: 1200, share: 40, left: 0 } };
const context = await browser.newContext({ viewport: { width: 440, height: 746 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 2 });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(2500);
const press = (pattern) => page.locator('button:visible', { hasText: pattern }).first()
  .evaluate((el) => el.click());
const shot = async (name) => {
  await page.waitForTimeout(1200);
  await page.screenshot({ path: OUT + '/' + name + '.png' });
  console.log(name, '|', await page.evaluate(() => (document.querySelector('#menu')?.innerText ?? '')
    .replace(/\s+/g, ' ').slice(0, 160)));
};
/** Replaces words in the visible menu (the proposal laid over the real screen). */
const reword = (pairs) => page.evaluate((list) => {
  const walker = document.createTreeWalker(document.querySelector('#menu'), NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const [from, to] of list) {
      if (node.nodeValue.includes(from)) node.nodeValue = node.nodeValue.replace(from, to);
    }
  }
}, pairs);

await press(/^STORY$/);
await page.waitForFunction(() => /EVENTS/.test(document.querySelector('#menu')?.innerText ?? ''),
  null, { timeout: 120000 });
await page.waitForTimeout(3000);
// (5) the home, with the road tap proposed over a stretch of the road
const road = await page.evaluate(async () => {
  const { homeScene } = await import('/src/world/levels/homes/scene.ts');
  const scene = homeScene(), pts = scene.road.pts(), view = window.__game.renderer;
  const on = pts.map((point) => ({ x: view.toScreenX(point.x), y: view.toScreenY(point.y) }))
    .filter((point) => point.x > 20 && point.x < 420 && point.y > 330 && point.y < 720);
  return on.length ? on : null;
});
console.log('road points on screen', road ? road.length : 'none');
await shot('home-real-440x746');
if (road) {
  await page.evaluate((points) => {
    const xs = points.map((point) => point.x), ys = points.map((point) => point.y);
    const box = document.createElement('div');
    const left = Math.min(...xs), top = Math.min(...ys), right = Math.max(...xs);
    Object.assign(box.style, { position: 'fixed', left: left + 'px', top: top + 'px',
      width: Math.min(150, right - left) + 'px', height: '64px', border: '3px dashed #ffd23a',
      background: 'rgba(255,210,58,0.18)', zIndex: 9999, font: '14px monospace', color: '#ffd23a',
      display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' });
    box.textContent = 'TRACK DAYS';
    document.body.appendChild(box);
  }, road);
  await shot('home-PROPOSED-road-tap-440x746');
}
// (1) the garage: the real DAMAGED row of a car that owes £150 (fines), then the proposed words
await press(/^GARAGE/);
await shot('garage-real-440x746');
await reword([['DAMAGED · OWES £150', 'IMPOUNDED · PAY £150'], ['LOCKED UNTIL REPAIRED',
  'LOCKED UNTIL PAID'], ['REPAIR £150', 'PAY £150']]);
await shot('garage-PROPOSED-impounded-440x746');
await press(/BACK/).catch(() => undefined);
await page.waitForTimeout(2000);
// (2) a race card with that car: the real block word, then the proposed
await press(/^EVENTS/);
await page.waitForTimeout(1000);
await press(/^HIGHWAY RUN/);
await page.waitForTimeout(1000);
await page.locator('#menu button:visible').filter({ hasNotText: /BACK/ }).first()
  .evaluate((el) => el.click());
await shot('card-real-440x746');
await reword([['CAR DAMAGED', 'CAR IMPOUNDED']]);
await shot('card-PROPOSED-impounded-440x746');
// (3) a bust: the costs screen as the game builds it, with the proposed headline, line and button
await page.evaluate(() => window.__game.menu.costs({ name: 'THE MILK RUN', accept() {},
  isLeft: true, settlement: () => ({ end: 'busted', pay: 0, loanShare: 0, mortgageShare: 0,
    rep: -6, bonus: 0, timeS: 0, targetS: 0, repairs: 0, mends: [], fines: [{ kind: 'bust',
      what: 'BUSTED 2 STARS', amount: 1000 }], fineTotal: 1000, owed: 0, after: 1400 }) }));
await page.waitForTimeout(800);
await reword([['RACE LEFT', 'BUSTED'], ['ACCEPT', 'PAY £1,000 · GET YOUR CAR BACK']]);
await page.evaluate(() => {
  const line = document.createElement('div');
  line.className = 'sub';
  line.textContent = 'YOUR CAR IS IMPOUNDED UNTIL THE FINE IS PAID';
  document.querySelector('#menu h2').after(line);
});
await shot('bust-PROPOSED-can-pay-440x746');
await page.evaluate(() => window.__game.menu.costs({ name: 'THE MILK RUN', accept() {},
  isLeft: true, settlement: () => ({ end: 'busted', pay: 0, loanShare: 0, mortgageShare: 0,
    rep: -6, bonus: 0, timeS: 0, targetS: 0, repairs: 0, mends: [], fines: [{ kind: 'bust',
      what: 'BUSTED 2 STARS', amount: 3000 }], fineTotal: 3000, owed: 3000, after: 2400 }) }));
await page.waitForTimeout(800);
await reword([['RACE LEFT', 'BUSTED'], ['THIS CAR STAYS LOCKED UNTIL IT IS REPAIRED',
  'THIS CAR STAYS IMPOUNDED UNTIL IT IS PAID'], ['ACCEPT', 'LEAVE IT IMPOUNDED']]);
await shot('bust-PROPOSED-cannot-pay-440x746');
// (4) the overdue loan: the warning, on the costs panel's look
await page.evaluate(() => window.__game.menu.costs({ name: '', accept() {}, isLeft: true,
  settlement: () => ({ end: 'crashout', pay: 0, loanShare: 0, mortgageShare: 0, rep: 0, bonus: 0,
    timeS: 0, targetS: 0, repairs: 0, mends: [], fines: [], fineTotal: 0, owed: 0, after: 2400 }) }));
await page.waitForTimeout(800);
await page.evaluate(() => {
  const panel = document.querySelector('#menu h2').parentElement;
  panel.innerHTML = '';
  const add = (tag, text, cls) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    panel.appendChild(el);
    return el;
  };
  add('h2', 'LOAN OVERDUE');
  add('div', 'BARCLUNKS WANTS £1,200 BACK', 'sub');
  add('div', '2 MORE EVENTS TO PAY IT (PAY OFF IN THE BANK). THEN THE BANK TAKES A CAR: ITS SALE PAYS THE LOAN, REP -10.', 'sub');
  const row = add('div', '', 'row');
  const ok = document.createElement('button');
  ok.textContent = 'OK ▶';
  ok.className = 'go';
  row.appendChild(ok);
});
await shot('loan-PROPOSED-warning-440x746');
// (6) a track day card with a price and the badge line
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(2500);
await press(/^STORY$/);
await page.waitForFunction(() => /EVENTS/.test(document.querySelector('#menu')?.innerText ?? ''),
  null, { timeout: 120000 });
await page.waitForTimeout(2500);
await press(/^EVENTS/);
await page.waitForTimeout(900);
await press(/^TRACK DAY/);
await page.waitForTimeout(900);
await press(/SHORT CIRCUITS/).catch(() => press(/^(?!.*BACK)/));
await page.waitForTimeout(900);
await page.locator('#menu button:visible').filter({ hasNotText: /BACK/ }).first()
  .evaluate((el) => el.click());
await shot('trackday-card-real-440x746');
await reword([['NO FEE', '£60'], ['NO PRIZE', 'BADGE WHEN DONE']]);
await shot('trackday-card-PROPOSED-price-440x746');
console.log('page errors', errors.length);
await browser.close();
server.stop();
process.exit(0);
