// _repmarks.mjs - the EVENTS list and each type's list with the rep in the corner of every button, and
// any words the mark lies over. LINKQ_FILE=<file with a link> node tools/scratch/_repmarks.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./out/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const LINK = process.env.LINKQ_FILE ? readFileSync(process.env.LINKQ_FILE, 'utf8').trim()
  .split('?')[1] : '';
const QUERY = LINK ? '&' + LINK + '&menu=1&tapgate=0&loadscreen=0&noaudio=1' : '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&menu=1&loadscreen=0&noaudio=1&tyrewarmer=1&storyevents=1&rivallooks=1&ranklooks=1&careerramp=1&allblend=1&eventmix=1';
const levels = { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 };
const rack = ['road-sport', 'semi-slick', 'kum-wet'].map((tyre) => ({ tyre,
  wear: [0.2, 0.3, 0.4, 0.2] }));
const STATES = [['mid', { rep: 726, money: 30795 }], ['early', { rep: 60, money: 900 }]];
const storeOf = ([unused, own]) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game',
  money: own.money, rep: own.rep, licences: ['driving', 'ards'], done: ['tc5', 'hw-first'], tried: true,
  started: true, ...(own.warmer ? { warmer: own.warmer } : {}),
  ...(own.repBy ? { repBy: own.repBy } : {}),
  owned: [{ id: 'c0', carId: 'hatch-rwd', condition: 'good', levels,
    ...(own.set ? { set: own.set } : {}) }], rack } });
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const press = async (page, text) => {
  const button = page.locator('#menu button:visible', { hasText: text }).first();
  try {
    await button.evaluate((el) => el.click(), null, { timeout: 30000 });
  } catch (err) {
    console.log('PRESS FAILED', String(text), JSON.stringify(await page.evaluate(() => [
      ...document.querySelectorAll('#menu button')].map((el) => el.innerText))));
    await page.screenshot({ path: OUT + 'fail.png' });
    throw err;
  }
  await page.waitForTimeout(1800);
};
try {
  for (const state of STATES.filter((each) => !process.env.ONLY || process.env.ONLY.split(',').includes(each[0]))) for (const [width, height] of [[440, 746], [844, 390]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
      hasTouch: true });
    await context.addInitScript((arg) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16.75 * 3600));
    }, storeOf(state));
    const page = await context.newPage();
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(`${server.url}/?touch=1${QUERY}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 240000 });
    await page.waitForTimeout(2500);
    await press(page, /^STORY$/);
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
      + "&& document.querySelector('.hmenu')", null, { timeout: 240000 });
    await page.waitForTimeout(3000);
    await press(page, /^EVENTS/);
    const look = async (tag) => {
      const said = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('#menu button')].filter((el) => el.querySelector('.repmark'));
        const over = [];
        for (const row of rows) {
          const mark = row.querySelector('.repmark').getBoundingClientRect();
          const ribbon = row.querySelector('.nribbon')?.getBoundingClientRect();
          if (ribbon && ribbon.bottom > mark.top) over.push(row.innerText.split('\n')[0] + ' <> NEW ribbon');
          for (const el of row.querySelectorAll('.tx span, canvas')) {
            const range = document.createRange(); range.selectNodeContents(el);
            const rects = el.tagName === 'CANVAS' ? [el.getBoundingClientRect()] : [...range.getClientRects()];
            if (rects.some((box) => box.left < mark.right && mark.left < box.right && box.top < mark.bottom && mark.top < box.bottom)) over.push(row.innerText.split('\n')[0] + ' <> ' + (el.innerText || 'trophy').slice(-24));
          }
        }
        return { marks: rows.length, rows: document.querySelectorAll('#menu button.go').length, over };
      });
      console.log(state[0], width, tag, JSON.stringify(said));
      const scroller = '#menu .pane';
      for (let shot = 0; shot < (tag === 'circuit' || tag === 'events' ? 5 : 2); shot++) {
        await page.evaluate(([sel, part]) => { const el = [...document.querySelectorAll(sel + ', ' + sel + ' *')].find((each) => each.scrollHeight > each.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(each).overflowY)); if (el) el.scrollTop = part * (el.clientHeight - 60); }, [scroller, shot]);
        await page.waitForTimeout(250);
        await page.screenshot({ path: OUT + 'rep-' + state[0] + '-' + width + '-' + tag + '-' + shot + '.png' });
      }
    };
    await look('events');
    for (const [name, tag] of [[/^CIRCUIT RACING/, 'circuit'], [/^GRASS TRACK/, 'grass'], [/^RALLIES/, 'rallies'], [/^STREET RACES/, 'street']]) {
      const open = await page.locator('#menu button.go:not(.is-locked):visible', { hasText: name }).count();
      if (!open) { console.log(state[0], tag, 'locked'); continue; }
      await press(page, name);
      await look(tag);
      await press(page, /BACK/);
    }
    await context.close();
  }
  console.log('page errors: ' + errors.length + ' ' + errors.join(' ; '));
} catch (err) {
  console.log('SCRIPT ERROR', err);
} finally {
  await browser.close();
  process.exit(0);
}
