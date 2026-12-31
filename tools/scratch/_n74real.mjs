// _n74real.mjs - ?midrace in the real game, two ways. (1) A real page closed in mid-race: a Story
// highway run started through the menus, a speed camera fine put on its bill (the game's own
// noteStoryFine), the page closed, a new page opened in the same browser profile: Story shows RACE
// LEFT, and ACCEPT bills it once. (2) EXIT: the real pause menu (the P key) > HOME > LEAVE: RACE
// LEFT at once, ACCEPT goes home; MAIN MENU too. Pictures at 440x746 and 844x390.
// OUT=folder CHECK_PORT=8191 node tools/scratch/_n74real.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'exitout';
mkdirSync(OUT, { recursive: true });
const sets = JSON.parse(readFileSync(new URL('../lib/linkflags.json', import.meta.url), 'utf8'));
const LINK = sets.normal.map((name) => '&' + name + '=1').join('') + '&menu=1&noaudio=1&bundle=0&guide=0';
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const errors = [];
const save = { v: 1, diff: 'game', money: 20000, rep: 259, licences: ['driving'],
  owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 5 } }],
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
const FINE = { kind: 'camera', what: 'SPEED CAMERA 95 MPH', amount: 150, mph: 95 };

async function open(context) {
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  return page;
}
const press = (page, pattern) => page.locator('button:visible', { hasText: pattern }).first()
  .evaluate((el) => el.click());
const screen = (page) => page.evaluate(() => (document.querySelector('#menu')?.innerText ?? '')
  .replace(/\s+/g, ' ').slice(0, 200));

/** Story home > EVENTS > HIGHWAY RUN > the first run > START: the race is on. */
async function startRun(page) {
  await press(page, /^STORY$/);
  await page.waitForFunction(() => /EVENTS/.test(document.querySelector('#menu')?.innerText ?? ''),
    null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  for (const step of [/^EVENTS/, /^HIGHWAY RUN/]) {
    await press(page, step);
    await page.waitForTimeout(1200);
  }
  await page.locator('#menu button:visible').filter({ hasNotText: /BACK/ }).first()
    .evaluate((el) => el.click());
  await page.waitForTimeout(1500);
  await press(page, /^START/);
  await page.waitForFunction(() => window.__game?.level?.id === 'highway', null,
    { timeout: 300000 });
  await page.waitForTimeout(6000);
}
const fine = (page) => page.evaluate(async (one) => {
  const run = await import('/src/story/storyrun.ts');
  return run.noteStoryFine(one);
}, FINE);
const newContext = (width, height, profile) => browser.newContext({ viewport: { width, height },
  isMobile: true, hasTouch: true, deviceScaleFactor: 2, ...(profile ? { storageState: profile } : {}) });

for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
  // (1) a page closed in mid-race
  let context = await newContext(width, height);
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, save);
  let page = await open(context);
  await startRun(page);
  console.log(label, 'racing; fine written:', await fine(page));
  await page.waitForTimeout(500);
  await page.close();
  page = await open(context);
  await press(page, /^STORY$/);
  await page.waitForFunction(() => /RACE LEFT|EVENTS/.test(document.querySelector('#menu')?.innerText
    ?? ''), null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  console.log(label, 'CLOSED PAGE, reopened:', await screen(page));
  await page.screenshot({ path: OUT + '/closed-' + label + '.png' });
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1'))
    .save.money);
  await press(page, /^ACCEPT/);
  await page.waitForTimeout(3000);
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1'))
    .save);
  console.log(label, 'ACCEPT: money', before, '->', after.money, 'pending', !!after.pending);
  await context.close();
  // (2) EXIT by the real pause menu
  context = await newContext(width, height);
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, save);
  page = await open(context);
  await startRun(page);
  await fine(page);
  await page.keyboard.press('p');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: OUT + '/pause-' + label + '.png' });
  await press(page, /^HOME/);
  await page.waitForTimeout(1200);
  console.log(label, 'after HOME:', await screen(page));
  await page.screenshot({ path: OUT + '/ask-' + label + '.png' });
  await press(page, /^LEAVE/);
  await page.waitForTimeout(2000);
  console.log(label, 'EXIT:', await screen(page));
  await page.screenshot({ path: OUT + '/exit-' + label + '.png' });
  await press(page, /^ACCEPT/);
  await page.waitForTimeout(6000);
  console.log(label, 'after ACCEPT:', await screen(page));
  const left = await page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
  console.log(label, 'money', left.money, 'pending', !!left.pending);
  await context.close();
}
// (3) MAIN MENU by the pause menu: RACE LEFT, then ACCEPT goes on to the main menu
{
  const context = await newContext(440, 746);
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, save);
  const page = await open(context);
  await startRun(page);
  await fine(page);
  await page.keyboard.press('p');
  await page.waitForTimeout(1500);
  await press(page, /^MAIN MENU/);
  await page.waitForTimeout(1200);
  await press(page, /^LEAVE/);
  await page.waitForTimeout(2000);
  console.log('MAIN MENU exit:', await screen(page));
  await press(page, /^ACCEPT/);
  await page.waitForTimeout(8000);
  console.log('MAIN MENU after ACCEPT:', await screen(page));
  await context.close();
}
console.log('page errors', errors.length);
await browser.close();
server.stop();
process.exit(0);
