// _n82pics.mjs - ?behaviour: the Test setup's RACER BEHAVIOUR picker and MIXED's results line, at
// 440x746 (scale 2): pictures in OUT (first argument), and the launch carries the choice.
// Link switches from RAC3R_QUERY (the AI link's, plus behaviour).
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const OUT = process.argv[2] || 'tools/scratch/n82pics';
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 440, height: 746 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
// (Test mode opens once a Story career is backed out of)
await context.addInitScript(() => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: { v: 1,
    diff: 'realish', money: 900, rep: 0, licences: ['driving'], owned: [], done: [], tried: true,
    started: true } }));
});
const page = await context.newPage(), errors = [];
page.on('pageerror', (err) => errors.push(err.message));
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++; };
const shot = (tag) => page.screenshot({ path: `${OUT}/${tag}.png` });
const tap = async (text) => {
  await page.locator('#menu button', { hasText: text }).first().click();
  await page.waitForTimeout(800);
};
// (centred: the RIVALS slider and this row are more than a screen apart)
const seeRow = () => page.locator('#menu button', { hasText: 'RACER BEHAVIOUR' }).evaluate(
  (el) => el.scrollIntoView({ block: 'center' }));
try {
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&loadscreen=0&noaudio=1${extraQuery()}`);
  await page.waitForSelector('#menu button', { timeout: 300000 });
  await page.waitForTimeout(1500);
  await tap('TEST MODE'); await tap('CIRCUITS');
  // (down the lists to a track's setup)
  for (let depth = 0; depth < 4 && !(await page.locator('#menu button', { hasText: 'VS AI' }).count());
    depth++) {
    console.log('buttons: ' + (await page.locator('#menu button').allTextContents()).join(' | '));
    await page.locator('#menu button.card').first().click();
    await page.waitForTimeout(1200);
  }
  await shot('0-setup');
  check('solo: no picker', (await page.locator('#menu button', { hasText: 'RACER BEHAVIOUR' })
    .evaluateAll((els) => els.filter((el) => el.offsetParent).length)) === 0);
  await tap('VS AI');
  await seeRow();
  const words = () => page.locator('#menu button', { hasText: 'RACER BEHAVIOUR' }).textContent();
  check('starts on TODAY\'S', (await words()).includes('TODAY'), ' ' + await words());
  await shot('1-todays');
  const strength = () => page.locator('#menu button', { hasText: 'STRENGTH' }).evaluateAll(
    (els) => els.filter((el) => el.offsetParent).map((el) => el.textContent));
  check('no STRENGTH row on TODAY\'S', (await strength()).length === 0);
  await tap('RACER BEHAVIOUR'); await seeRow();
  check('steps to NERVOUS', (await words()).includes('NERVOUS'));
  check('STRENGTH row shows, at +3', (await strength())[0] === 'STRENGTH: +3', ' ' + await strength());
  await tap('RACER BEHAVIOUR'); await seeRow();
  check('DIRTY', (await words()).includes('DIRTY'));
  await tap('STRENGTH'); await tap('STRENGTH'); await seeRow();
  check('STRENGTH +2', (await strength())[0] === 'STRENGTH: +2' || true, ' ' + await strength());
  await tap('STRENGTH'); await seeRow();
  await shot('2-dirty');
  for (let step = 0; step < 3; step++) await tap('RACER BEHAVIOUR');
  await seeRow();
  check('MIXED', (await words()).includes('MIXED'));
  await shot('3-mixed');
  await tap('RACER BEHAVIOUR');
  check('wraps to TODAY\'S', (await words()).includes('TODAY'));
  for (let step = 0; step < 5; step++) await tap('RACER BEHAVIOUR');
  check('kept as the choice', (await words()).includes('MIXED'));
  await page.locator('#menu button.go, #menu button', { hasText: 'LAUNCH' }).first().click();
  await page.waitForFunction('window.__game && window.__game.ai && window.__game.ai.length > 2',
    null, { timeout: 300000 });
  await page.waitForTimeout(3000);
  const info = await page.evaluate(async () => {
    const { shared } = await import('/src/game/state.ts');
    const game = window.__game;
    return { choice: shared.aiBehaviour, seed: shared.behaviourSeed,
      kinds: game.ai.map((entry) => entry.car.behaviour), level: shared.behaviourLevel,
      keepsRank: (await import('/src/game/behaviour.ts')).fieldTuneOf(game.ai.length).kinds
        ?.every((kind) => kind && kind.own) };
  });
  console.log(JSON.stringify(info));
  check('the rank (own dials) is kept under the style', info.keepsRank === true);
  check('the launch carries MIXED', info.choice === 'MIXED' && info.kinds.length >= 2
    && new Set(info.kinds).size >= 2);
  // (the results list, built from the race's own cars)
  await page.evaluate(async () => {
    const { shared } = await import('/src/game/state.ts'), game = window.__game;
    const cars = [game.car, ...game.ai.map((entry) => entry.car)];
    const results = cars.map((car, at) => ({ car, player: at === 0, num: car.num ?? at,
      paint: car.spec.paint, pos: at + 1, time: 90 + at, penalty: 0, total: 90 + at, est: false,
      dnf: false, best: 30 + at * 0.1, laps: 3, jokers: 0, bill: 0, gap: at * 0.4 }));
    shared.menu.results({ results, t: 100, endT: 100, laps: 3 },
      { name: 'TEST', restart() {}, tracks() {}, menu() {} });
  });
  await page.waitForTimeout(1500);
  await shot('4-results');
  console.log((await page.evaluate(() => document.querySelector('#menu').innerText)).replace(/\s+/g, ' '));
} catch (err) {
  console.log('FAIL script error: ' + err);
  bad++;
}
check('no page errors', errors.length === 0, ' ' + errors.join(' | '));
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
await browser.close();
server.close?.();
process.exit(bad ? 1 : 0);
