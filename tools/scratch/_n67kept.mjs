// _n67kept.mjs - ?resultskept in the real game: a street race's results are written as pending
// (the game's own keepFlowResults), the page is closed and opened again, Story is opened: the same
// results come back first (pictures at 440x746 and 844x390), ACCEPT settles once, and another
// opening finds the home. LAYOUT=1: no keeping: the same results are shown by the game's own
// results call (how a race shows them), for comparing the screen on another commit.
// CHECK_PORT=8191 OUT=C:/path node tools/scratch/_n67kept.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n67out';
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
  // a street race over: its results are kept as the game keeps them, then the game is "closed"
  const money = await page.evaluate(async (layout) => {
    const { storyStore } = await import('/src/story/store.ts');
    const Run = await import('/src/story/storyrun.ts');
    const Street = await import('/src/story/elusive.ts');
    const { clockNow } = await import('/src/story/hwclock.ts');
    const current = storyStore().save;
    const version = Street.racesNow(Date.now(), current, clockNow())[0];
    Run.beginStoryRun({ carUid: 'c1', version }, { levelId: 'highway', carId: 'hatch-fwd',
      opts: { story: { carUid: 'c1', version } } });
    Run.noteStoryFine({ kind: 'camera', what: 'SPEED CAMERA 95 MPH', amount: 150, mph: 95 });
    Run.endStoryRunAs('finish', { engine: 0.3, body: 0.5, suspension: 0.1, quality: 0.2 }, 2);
    const flow = { results: [
      { car: { spec: { num: 7 }, driverName: 'AN OTHER' }, player: true, num: 7, paint: '#ff0000',
        pos: 2, time: 80.1, penalty: 0, total: 80.1, est: false, dnf: false, best: 40.2, bill: 120,
        gap: 0.2 },
      { car: { spec: { num: 0 }, driverName: 'SOME ONE' }, player: false, num: 12, pos: 1,
        time: 79.9, penalty: 0, total: 79.9, est: false, dnf: false, best: null, bill: 0 }],
    t: 90, endT: 88, laps: 3, highway: false, endWhy: 'finish' };
    if (layout) {
      // (one racer: the table at once, as the podium needs a real car's sprite)
      flow.results = [{ ...flow.results[0], pos: 1, gap: 0 }];
      window.__game.menu.results(flow, { name: 'LEVEL', restart() {}, tracks() {}, menu() {},
        costs: { name: version.name, settlement: () => Run.storySettlement(), accept() {},
          eventId: undefined } });
    } else Run.keepFlowResults('LEVEL', flow, false);
    return current.money;
  }, !!process.env.LAYOUT);
  if (process.env.LAYOUT) {
    await page.waitForTimeout(2500);
    await page.screenshot({ path: OUT + '/n67-layout-' + label + '.png' });
    console.log('LAYOUT', label, '|', await text());
    await context.close();
    continue;
  }
  await open();
  console.log('REOPENED', label, 'money before', money, '|', await text());
  await page.screenshot({ path: OUT + '/n67-kept-' + label + '.png' });
  await page.locator('#menu button:visible', { hasText: /^ACCEPT/ }).first().evaluate((el) => el.click());
  await page.waitForTimeout(3500);
  const after = await page.evaluate(async () => (await import('/src/story/store.ts'))
    .storyStore().save);
  console.log('ACCEPTED', label, 'money', after.money, 'pending', !!after.pending, '|', await text());
  await open();
  console.log('OPENED AGAIN', label, '|', await text());
  await context.close();
}
console.log('page errors', errors.length);
await browser.close();
server.stop();
