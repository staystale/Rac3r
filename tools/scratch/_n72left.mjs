// _n72left.mjs - the screen of a race the game was closed on (?midrace): the real game opened on a
// save that holds a left race, Story pressed; a typical one (repairs and two fines) and one the
// car's owner cannot pay, at 440x746 and 844x390. OUT=folder node tools/scratch/_n72left.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'leftout';
mkdirSync(OUT, { recursive: true });
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'onecard', 'clearcards', 'resultskept', 'storycosts',
'midrace'].filter((name, at, list) => list.indexOf(name) === at);
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const errors = [];
const highway = { isFirst: false, key: 7, expires: 0, name: 'THE MILK RUN', mood: '',
  finishCode: 'km5', km: 5, road: 'motorway', scenery: 'countryside', traffic: 0.4, litter: 0.5,
  isNight: false, hour: 11, style: '', pay: 400, rep: 5 };
const cases = { typical: 20000, poor: 300 };
for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
  for (const [name, money] of Object.entries(cases)) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
      hasTouch: true, deviceScaleFactor: 2 });
    const ledger = { repairs: 4310, hurt: [0.3, 0.5, 0.1, 0.2], fines: [
      { kind: 'camera', what: 'SPEED CAMERA 95 MPH', amount: 150, mph: 95 },
      { kind: 'camera', what: 'SPEED CAMERA 88 MPH', amount: 100, mph: 88 }], stars: 0, look: null,
    mends: [3600, 710], tickets: [], timeS: 0, place: 0, rivalPlaces: [], raceS: 0, facts: null };
    const save = { v: 1, diff: 'game', money, rep: 259, licences: ['driving'],
      owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
        levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 5 } }],
      done: ['tc5', 'hw-first'], tried: true, started: true,
      market: { seed: 4242, bought: [], saved: [] },
      pending: { id: 'left-1', carUid: 'c1', version: highway, ledger, ended: 'crashout',
        paid: null, name: 'THE MILK RUN', results: null, launch: null, left: true } };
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
    await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first()
      .evaluate((el) => el.click());
    await page.waitForFunction(() => /RACE LEFT|EVENTS/.test(document.querySelector('#menu')
      ?.innerText ?? ''), null, { timeout: 90000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: OUT + '/left-' + name + '-' + label + '.png' });
    console.log(label, name, await page.evaluate(() => document.querySelector('#menu').innerText
      .replace(/\s+/g, ' ').slice(0, 220)));
    await context.close();
  }
}
console.log('page errors', errors.length);
await browser.close();
server.stop();
process.exit(0);
