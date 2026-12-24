// _hubrackcars.mjs - the TYRE RACK with 12 sets and 2 cars at home: open on car 1, then a tap on
// car 2 (the header, the car at home, its lights), then the car stepper.
// node tools/scratch/_hubrackcars.mjs   Pictures: tools/scratch/out/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./out/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const QUERY = '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&menu=1&loadscreen=0&noaudio=1';
const TYRES = ['pre-spun', 'all-season', 'mud-plugger', 'road-sport', 'semi-slick'];
const levels = { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 };
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 20000, rep: 4,
  licences: ['driving'], done: ['tc5', 'hw-first'], tried: true, started: true,
  owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good', levels },
    { id: 'c2', carId: 'hatch-rwd', condition: 'good', levels }],
  rack: Array.from({ length: 12 }, (unused, i) => ({ tyre: TYRES[i % TYRES.length],
    wear: [0.1, 0.3, 0.5, 0.2] })) } };
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 420000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const press = async (page, text) => {
  await page.locator('#menu button', { hasText: text }).first().click();
  await page.waitForTimeout(1500);
};
const facts = (page) => page.evaluate(() => [...document.querySelectorAll('#menu .prow')]
  .map((row) => row.innerText.replace(/\n+/g, ': ')).filter((line) => /TIME OF DAY|ENDS IN/.test(line)));

try {
  for (const [width, height] of [[390, 844], [844, 390]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
      hasTouch: true });
    await context.addInitScript((arg) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16.75 * 3600));
      const real = Date.now.bind(Date);
      window.__off = 0;
      Date.now = () => real() + window.__off;
    }, store);
    const page = await context.newPage(), size = width + 'x' + height;
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(`${server.url}/?touch=1${QUERY}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 90000 });
    await page.waitForTimeout(2500);
    await press(page, /^STORY$/);
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
      + "&& document.querySelector('.hmenu')", null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    await press(page, /^GARAGE/);
    await page.waitForTimeout(1500);
    await press(page, /TYRE RACK/);
    await page.waitForTimeout(2000);
    const state = () => page.evaluate(() => ({ car: window.__game.car.spec.id,
      head: [...document.querySelectorAll('#menu h2, #menu .prow .val, #menu .sub')]
        .map((el) => el.innerText.replace(/\n+/g, ' ')).slice(0, 4),
      taps: document.querySelectorAll('#menu .htap').length }));
    console.log(size, 'car 1', JSON.stringify(await state()));
    await page.screenshot({ path: OUT + 'rackcar1-' + size + '.png' });
    const taps = page.locator('#menu .htap');
    const was = (await state()).car;
    for (let index = 0; index < await taps.count(); index++) {
      await taps.nth(index).click({ force: true });
      await page.waitForTimeout(1500);
      if ((await state()).car !== was) break;
    }
    await page.waitForTimeout(1500);
    console.log(size, 'after tap', JSON.stringify(await state()));
    await page.screenshot({ path: OUT + 'rackcar2-' + size + '.png' });
    await press(page, '▶');
    await page.waitForTimeout(1500);
    console.log(size, 'after stepper', JSON.stringify(await state()));
    await context.close();
  }
  console.log('page errors: ' + errors.length + ' ' + errors.join(' ; '));
} finally {
  await browser.close();
  process.exit(0);
}
