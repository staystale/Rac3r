// _eventsshot.mjs - pictures of the Story EVENTS pane, the street race list, the highway run
// list and one street race panel, on a portrait and a landscape phone, with the driving licence
// and a car; prints each row's lines and what runs off the screen.
// node tools/scratch/_eventsshot.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./out/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&storycosts=1&streetraces=1&menu=1'
  + '&loadscreen=0&noaudio=1';
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 1000, rep: 4,
  licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } }],
  done: ['tc5', 'hw-first'], tried: true, started: true } };
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 400000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });

/**
 * Prints the rows' lines and what is cut off, then takes the picture.
 * @param page the page
 * @param size the screen's words, e.g. 390x844
 * @param name the picture's name
 * @param height the screen's height
 */
async function look(page, size, name, height) {
  const rows = await page.locator('#menu button').evaluateAll((list) => list.map((el) => ({
    text: el.innerText.replace(/\n+/g, ' / '), bottom: Math.round(el.getBoundingClientRect().bottom),
    wide: el.scrollWidth > el.clientWidth + 1 })));
  console.log(size + ' ' + name);
  for (const row of rows) {
    console.log('  ' + row.text + (row.wide ? ' [TOO WIDE]' : '')
      + (row.bottom > height ? ' [BELOW SCREEN ' + row.bottom + ']' : ''));
  }
  await page.screenshot({ path: OUT + name + '-' + size + '.png' });
}

/**
 * Opens a button by its words and waits.
 * @param page the page
 * @param text the words
 */
async function open(page, text) {
  await page.locator('#menu button', { hasText: text }).first().click();
  await page.waitForTimeout(900);
}

try {
  for (const [width, height] of [[390, 844], [844, 390]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
      hasTouch: true });
    await context.addInitScript((arg) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
    }, store);
    const page = await context.newPage(), size = width + 'x' + height;
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto(`${server.url}/?touch=1${QUERY}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 60000 });
    await page.waitForTimeout(2500);
    await open(page, /^STORY$/);
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
      + "&& document.querySelector('.hmenu')", null, { timeout: 60000 });
    await page.waitForTimeout(3000);
    await open(page, /^EVENTS/);
    await look(page, size, 'events', height);
    await open(page, 'HIGHWAY RUN');
    await look(page, size, 'hwlist', height);
    await open(page, 'BACK');
    await open(page, 'STREET RACES');
    await look(page, size, 'streetlist', height);
    await page.locator('#menu button.cat').first().click();
    await page.waitForTimeout(900);
    await look(page, size, 'streetpanel', height);
    await context.close();
  }
  console.log('page errors: ' + errors.length + ' ' + errors.join(' ; '));
} finally {
  await browser.close();
  process.exit(0);
}
