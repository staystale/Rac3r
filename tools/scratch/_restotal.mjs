// _restotal.mjs - the results' cost lines and TOTAL on the game's own results screen, three cases
// (a win with a mortgage, a loss, sponsors with a cap), 440x746 and 844x390; each case's lines are
// added up from the screen and compared with its TOTAL. OUT=folder node tools/scratch/_restotal.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'totalout';
mkdirSync(OUT, { recursive: true });
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'onecard', 'clearcards', 'resultskept', 'storycosts']
  .filter((name, at, list) => list.indexOf(name) === at);
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const errors = [];
const save = { v: 1, diff: 'game', money: 20000, rep: 259, licences: ['driving'],
  owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 5 } }],
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, save);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  const open = async () => {
    await page.goto(`${server.url}/?touch=1${LINK}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
    await page.waitForTimeout(2500);
    await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first()
      .evaluate((el) => el.click());
    await page.waitForFunction(() => /ACCEPT|EVENTS/.test(document.querySelector('#menu')?.innerText
      ?? ''), null, { timeout: 90000 });
    await page.waitForTimeout(1500);
  };
  const text = () => page.evaluate(() => document.querySelector('#menu')?.innerText
    .replace(/\s+/g, ' ').slice(0, 260));
  await open();
  const base = { end: 'finish', loanShare: 0, mortgageShare: 0, rep: 11, bonus: 0, timeS: 0, targetS: 0,
    repairs: 0, mends: [], fines: [], fineTotal: 0, owed: 0, after: 42218 };
  const cases = { win: { ...base, pay: 30700, mortgageShare: 7675, repairs: 8665, mends: [8405, 260],
    series: { rank: 1, total: 28, bonus: 0, roundPts: [], seasonPts: [] } },
  loss: { ...base, pay: 1200, mortgageShare: 300, repairs: 4310, mends: [4310], rep: 2,
    fines: [{ kind: 'camera', what: 'SPEED CAMERA 95 MPH', amount: 150 }], fineTotal: 150 },
  sponsors: { ...base, pay: 5000, loanShare: 500, sponsorCut: 220, bonus: 400, timeS: 80.1,
    targetS: 95, sponsors: [{ brand: 'DODGY DAVE', amount: 640 }, { brand: 'PRE-SPUN', amount: 90 }] } };
  for (const [name, settled] of Object.entries(cases)) {
    await page.evaluate((cost) => window.__game.menu.results({ results: [{ car: { spec: { num: 7 },
      driverName: 'G' }, player: true, num: 7, paint: '#ff0000', pos: 1, time: 80.1, penalty: 0,
    total: 80.1, est: false, dnf: false, best: 40.2, bill: 120, gap: 0 }], t: 90, endT: 88, laps: 3,
    highway: false, endWhy: 'finish' }, { name: 'LEVEL', restart() {}, tracks() {}, menu() {},
      costs: { name: 'X', settlement: () => cost, accept() {}, eventId: undefined } }), settled);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: OUT + '/total-' + name + '-' + label + '.png' });
    const all = await page.evaluate(() => document.querySelector('#menu').innerText);
    const num = (text) => (text.startsWith('-') ? -1 : 1) * Number(text.replace(/[^0-9]/g, ''));
    const lines = [...all.matchAll(/([^\n]+)\n+([+-]?£[0-9,]+)/g)].map((hit) => [hit[1], num(hit[2])]);
    const total = lines.find(([word]) => word === 'TOTAL')?.[1];
    const sum = lines.filter(([word]) => word !== 'TOTAL' && !/IN PAID/.test(word))
      .reduce((most, [, value]) => most + value, 0);
    console.log(label, name, total === sum ? 'ok' : 'FAIL', 'total', total, 'sum', sum);
  }
  await context.close();
}
console.log('page errors', errors.length);
await browser.close();
server.stop();
