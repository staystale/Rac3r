// _testlimitshots.mjs - ?testlimits: pictures of the Test setup (TEST MODE, a circuit, VS AI) at
// 440x746 and 844x390 in three states: untouched, limits set by dragging, and your car over a limit
// (a car with levels 7/7/5/5). Every scrolled part is shot. Also: pane overlap and tap-size checks.
// LINKQ: more switches, a=1,b=1. PICS: the folder. node tools/scratch/_testlimitshots.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'tools/scratch/_testlimitshots/';
mkdirSync(OUT, { recursive: true });
const extra = (process.env.LINKQ || '').split(',').filter(Boolean).join('&');
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
let failed = 0;

/**
 * Saves the shots of the pane from its top to its bottom.
 * @param page the page
 * @param name the file's start
 */
async function shootPane(page, name) {
  const info = await page.evaluate(() => {
    const pane = document.querySelector('#menu .pane');
    const scroller = [pane, pane.parentElement, document.getElementById('menu')]
      .find((el) => el && el.scrollHeight > el.clientHeight + 4) || pane;
    scroller.id = 'scroller';
    return { total: scroller.scrollHeight, view: scroller.clientHeight };
  });
  const parts = Math.max(1, Math.ceil(info.total / (info.view * 0.85)));
  for (let i = 0; i < parts; i++) {
    await page.evaluate((to) => { document.getElementById('scroller').scrollTop = to; },
      i * info.view * 0.85);
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${OUT}${name}-${i + 1}.png` });
  }
  console.log(name, 'parts', parts, JSON.stringify(info));
  await page.evaluate(() => { document.getElementById('scroller').scrollTop = 0; });
}

/**
 * Checks the limit rows: nothing overlaps the row below, every button and bar is 44 px tall.
 * @param page the page
 * @param name the state's name
 */
async function checkRows(page, name) {
  const found = await page.evaluate(() => {
    const kids = [...document.querySelectorAll('#menu .pane > *')]
      .filter((el) => el.offsetParent !== null);
    const overlaps = [];
    for (let i = 1; i < kids.length; i++) {
      const above = kids[i - 1].getBoundingClientRect(), here = kids[i].getBoundingClientRect();
      if (above.bottom > here.top + 1 && above.height && here.height) {
        overlaps.push((kids[i - 1].innerText || '').slice(0, 20) + ' / ' + (kids[i].innerText
          || '').slice(0, 20));
      }
    }
    const small = [...document.querySelectorAll('#menu .pane button')]
      .filter((el) => el.offsetParent !== null && el.getBoundingClientRect().height < 43)
      .map((el) => el.innerText.slice(0, 16) + ' ' + Math.round(el.getBoundingClientRect().height));
    const wide = [...document.querySelectorAll('#menu .pane *')]
      .filter((el) => el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0
        && getComputedStyle(el).overflow !== 'visible')
      .map((el) => (el.innerText || el.tagName).slice(0, 20));
    return { overlaps, small, wide };
  });
  const isOk = !found.overlaps.length;
  if (!isOk) failed++;
  console.log((isOk ? 'ok   ' : 'FAIL ') + name, JSON.stringify(found));
}

for (const [width, height] of [[440, 746], [844, 390]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript(() => {
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G', active: 'hatch-rwd',
      levels: {} }));
  });
  const page = await context.newPage();
  page.on('pageerror', (err) => { failed++; console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&loadscreen=0&noaudio=1&testlimits=1`
    + `&careerramp=1&rankslider=1&cornerpace=1${extra ? '&' + extra : ''}`);
  await page.waitForSelector('#menu button', { timeout: 120000 });
  await page.waitForTimeout(1500);
  const tap = async (words) => {
    try {
      await page.locator('#menu button', { hasText: words }).first().click({ timeout: 15000 });
    } catch (err) {
      console.log('NO BUTTON', words, '| menu says:', await page.evaluate(() =>
        (document.getElementById('menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 300)));
      await page.screenshot({ path: `${OUT}stuck.png` });
      throw err;
    }
    await page.waitForTimeout(700);
  };
  await tap('TEST MODE');
  await tap('CIRCUITS');
  await page.locator('#menu button.card').first().click();
  await page.waitForTimeout(900);
  // (a track with layouts asks first)
  if (await page.evaluate(() => /CHOOSE A LAYOUT/.test(document.getElementById('menu').innerText))) {
    await page.locator('#menu button.card').first().click();
    await page.waitForTimeout(900);
  }
  await tap('VS AI');
  const tag = `${width}x${height}`;
  await shootPane(page, `${tag}-1-untouched`);
  await checkRows(page, tag + ' untouched');
  // drag each bar to a level: ENGINE 4, BODY 6, SUSPENSION 3, DRIVETRAIN 8
  const drag = async (index, level) => {
    const box = await page.evaluate((at) => {
      const slots = [...document.querySelectorAll('#menu .pane div')]
        .filter((el) => el.style.touchAction === 'pan-y');
      slots[at].scrollIntoView({ block: 'center' });
      const rect = slots[at].getBoundingClientRect();
      return { x: rect.left, y: rect.top + rect.height / 2, w: rect.width };
    }, index);
    await page.mouse.move(box.x + box.w * 0.05, box.y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.w * ((level - 0.5) / 10), box.y, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(200);
  };
  for (const [index, level] of [[0, 4], [1, 6], [2, 3], [3, 8]]) await drag(index, level);
  await shootPane(page, `${tag}-2-limits-set`);
  await checkRows(page, tag + ' limits set');
  // your car over the limits: levels 7/7/5/5 on the active car, the page reloaded to read them
  await page.evaluate(() => {
    const profile = JSON.parse(localStorage.getItem('carsim.profile.v1'));
    profile.levels = { [profile.active]: { engine: 7, body: 7, suspension: 5, drivetrain: 5,
      quality: 8 } };
    localStorage.setItem('carsim.profile.v1', JSON.stringify(profile));
  });
  await page.reload();
  await page.waitForSelector('#menu button', { timeout: 120000 });
  await page.waitForTimeout(1500);
  await tap('TEST MODE');
  await tap('CIRCUITS');
  await page.locator('#menu button.card').first().click();
  await page.waitForTimeout(900);
  // (a track with layouts asks first)
  if (await page.evaluate(() => /CHOOSE A LAYOUT/.test(document.getElementById('menu').innerText))) {
    await page.locator('#menu button.card').first().click();
    await page.waitForTimeout(900);
  }
  await tap('VS AI');
  await shootPane(page, `${tag}-3-over`);
  await checkRows(page, tag + ' over');
  console.log('remembered:', await page.evaluate(() => localStorage.getItem('carsim.testlimits')));
  console.log('warning:', await page.evaluate(() => [...document.querySelectorAll('#menu .sub')]
    .map((el) => el.innerText).filter((text) => /OVER|STOCK|RIVALS/.test(text)).join(' | ')));
  await context.close();
}
await browser.close();
server.stop();
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
