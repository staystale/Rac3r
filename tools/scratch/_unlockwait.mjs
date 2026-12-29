// _unlockwait.mjs - the unlock card after a race: it must come only when the loading screen on the
// way home has begun to fade. Prints the ms of both, and takes a picture of the card.
// LINKQ_FILE=<file with a link> node tools/scratch/_unlockwait.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./out/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const LINK = readFileSync(process.env.LINKQ_FILE, 'utf8').trim().split('?')[1];
const levels = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const licences = ['driving', 'ards', 'advanced'];
const save = { v: 1, diff: 'game', money: 3000, rep: 690, licences, pick: 'yawris-xp90',
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels }], done: ['tc5', 'hw-first'],
  tried: true, started: true, opened: [], told: { rep: 690, licences } };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const errors = [];
for (const [width, height] of [[440, 746], [844, 390]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, save);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&${LINK}&menu=1&tapgate=0`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 240000 });
  await page.waitForTimeout(3000);
  await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first().evaluate((el) => el.click(), null, { timeout: 240000 });
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 240000 });
  await page.waitForTimeout(4000);
  await page.evaluate(() => { document.querySelector('.mstone')?.remove(); });
  await page.evaluate(async () => {
    const flow = await import('/src/game/menuflow.ts');
    flow.launch('croughed', 'yawris-xp90', { ai: 0 });
  });
  await page.waitForFunction("document.querySelector('#loadscreen')?.className === 'gone' && window.__game.level?.id === 'croughed'", null, { timeout: 240000 });
  await page.waitForTimeout(4000);
  const times = await page.evaluate(async () => {
    const { storyStore } = await import('/src/story/store.ts');
    storyStore().save.rep = 705;
    const log = {}, began = performance.now(), screen = document.querySelector('#loadscreen');
    new MutationObserver(() => {
      const now = Math.round(performance.now() - began);
      if (!log.up && screen.className !== 'gone') log.up = now;
      if (log.up && !log.fade && /fading|gone/.test(screen.className)) log.fade = now;
      if (!log.home && document.querySelector('.hmenu')) log.home = now;
      if (!log.card && document.querySelector('.mstone')) log.card = now;
    }).observe(document.body, { subtree: true, childList: true, attributes: true });
    const { menu } = window.__game;
    menu.pause({ close: () => menu.hide(), resume() {}, restart() {}, exit() {}, guide() {} });
    await new Promise((done) => setTimeout(done, 600));
    const button = (words) => [...document.querySelectorAll('#menu button')].find((each) => each.offsetParent && each.innerText.trim() === words);
    log.pressed = !!button('HOME');
    button('HOME')?.click();
    await new Promise((done) => setTimeout(done, 700));
    if (!log.up) log.asked = [...document.querySelectorAll('#menu button')].filter((each) => each.offsetParent).map((each) => each.innerText).join('|');
    await new Promise((done) => setTimeout(done, 14000));
    return log;
  });
  console.log(width + 'x' + height, 'ms after leaving the race:', JSON.stringify(times),
    times.card >= times.fade ? 'ok   the card waits for the screen' : 'FAIL the card came behind the screen');
  await page.screenshot({ path: OUT + 'unlockwait-' + width + '.png' });
  await context.close();
}
console.log('page errors', errors.length, errors.slice(0, 3).join(' | '));
await browser.close();
process.exit(0);
