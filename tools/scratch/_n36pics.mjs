// _n36pics.mjs - pictures for ?chaltalk: the FOLK RACE and GRASS TRACK lists at rep 5, 564 and 900, and the box at the start
// of a one-rival and a two-rival challenge race, at 440x746 and 844x390. MODE=lists|boxes (default both).
// PICS_DIR=dir node tools/scratch/_n36pics.mjs      (prints the folder it wrote to)
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = (process.env.PICS_DIR || 'tools/scratch/n36-pics') + '/', MODE = process.env.MODE || 'both';
mkdirSync(OUT, { recursive: true });
const QUERY = readFileSync(new URL('./_n36q10t.txt', import.meta.url), 'utf8').trim().split(/[&,]/).map((kv) => '&' + (kv.includes('=') ? kv : kv + '=1')).join('')
  + '&menu=1&loadscreen=0&noaudio=1';
const SIZES = [[440, 746], [844, 390]], LEVELS = { engine: 1, body: 1, suspension: 1, drivetrain: 1, quality: 3 };
const server = await startServer(), browser = await launchBrowser(), errors = [];
process.on('exit', server.stop);
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 840000);

async function open(size, rep) {
  const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 30000, rep, licences: ['driving', 'ards'],
    done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5', 'hw-first'], tried: true, started: true,
    owned: [{ id: 'c0', carId: 'coarsa-c', condition: 'good', levels: LEVELS }], pick: 'coarsa-c' } };
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await context.addInitScript((arg) => { localStorage.setItem('carsim.story.v1', JSON.stringify(arg)); localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600)); }, store);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => { window.__game.menu.profile.name = 'G'; });
  await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first().evaluate((el) => el.click());
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' && document.querySelector('.hmenu')", null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: 'EVENTS' }).first().evaluate((el) => el.click());
  await page.waitForFunction("(document.querySelector('#menu h2')?.innerText || '').toUpperCase() === 'EVENTS'", null, { timeout: 60000 }).catch(() => console.log('EVENTS not shown'));
  await page.waitForTimeout(800);
  return { page, context };
}
const title = (page) => page.evaluate(() => (document.querySelector('#menu h2')?.innerText ?? '').toUpperCase());
async function typeButton(page, type) {
  const words = type.split(' ')[0];
  for (let tryN = 0; tryN < 12; tryN++) {
    // (the tile whose first line is the type's name: no other tile's note may be hit)
    const now = await title(page);
    if (now.includes(words)) return;
    if (now === 'EVENTS') await page.evaluate((full) => { const hit = [...document.querySelectorAll('#menu button')].find((b) => b.innerText.trim().toUpperCase().startsWith(full)); hit?.scrollIntoView({ block: 'center' }); hit?.click(); }, type);
    else await page.evaluate(() => { [...document.querySelectorAll('#menu button')].find((b) => b.innerText.includes('BACK'))?.click(); });
    await page.waitForTimeout(1500);
  }
  console.log('could not open', type, 'now', await title(page));
}

const WANT = process.env.CASES ? process.env.CASES.split(',') : null;
// one page a size: the rep is set on the save and the type's list opened again for each case
if (MODE !== 'boxes') for (const size of SIZES) {
  const { page, context } = await open(size, 5);
  for (const type of ['FOLK RACE', 'GRASS TRACK']) for (const rep of [5, 564, 900]) {
    if (WANT && !WANT.includes(type.split(' ')[0] + '-' + rep + '-' + size[0])) continue;
    await page.evaluate(async (at) => { const { storyStore } = await import('/src/story/store.ts'); storyStore().save.rep = at; }, rep);
    // (the rep changed under the menus: back to the hub and EVENTS again, so every tile is drawn for it)
    for (let n = 0; n < 8; n++) {
      const opened = await page.evaluate(() => { const hub = [...document.querySelectorAll('#menu button')].find((b) => b.innerText.trim().toUpperCase().startsWith('EVENTS')); if (hub) { hub.click(); return true; } [...document.querySelectorAll('#menu button')].find((b) => b.innerText.includes('BACK'))?.click(); return false; });
      await page.waitForTimeout(1300);
      if (opened) break;
    }
    await typeButton(page, type); await page.waitForTimeout(700);
    const base = `${OUT}${type.split(' ')[0].toLowerCase()}-rep${rep}-${size.join('x')}`;
    for (let n = 0; n < 7; n++) {
      await page.screenshot({ path: `${base}-${n}.png` });
      // (the next tile below the picture is scrolled to the top: whatever pane scrolls)
      const moved = await page.evaluate(() => { const next = [...document.querySelectorAll('#menu button')].find((b) => b.getBoundingClientRect().top > innerHeight - 30 && b.getBoundingClientRect().height > 20); if (!next) return 0; next.scrollIntoView({ block: 'start' }); return 1; });
      if (!moved) break;
      await page.waitForTimeout(250);
    }
    console.log(base, 'rows', await page.evaluate(() => [...document.querySelectorAll('#menu button')].map((b) => b.innerText.replace(/\s+/g, ' ').slice(0, 34)).join(' | ')));
  }
  await context.close();
}

if (MODE !== 'lists') for (const [tag, nth] of [['one-rival', 0], ['two-rivals', 2]]) for (const size of SIZES) try {
  const { page, context } = await open(size, 564);
  await typeButton(page, 'GRASS TRACK'); await page.waitForTimeout(900);
  const rows = page.locator('#menu button', { hasText: 'CHALLENGE' });
  console.log(tag, size.join('x'), 'challenge rows', await rows.count());
  await rows.nth(nth).evaluate((el) => { el.scrollIntoView({ block: 'center' }); el.click(); });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}box-${tag}-card-${size.join('x')}.png` });
  await page.locator('#menu button', { hasText: /SHOW THEM|GO|START/ }).first().evaluate((el) => el.click()).catch((e) => console.log('NO GO', String(e).slice(0, 80)));
  await page.waitForFunction("window.__game && window.__game.start && window.__game.level && window.__game.level.id !== 'storyhub'", null, { timeout: 120000 }).catch(() => console.log('race did not load'));
  await page.waitForFunction('window.__game.start.green || !window.__game.start.on', null, { timeout: 60000 }).catch(() => console.log('lights never out'));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}box-${tag}-start-${size.join('x')}.png` });
  console.log(tag, size.join('x'), 'box shown', await page.evaluate(async () => { const { examinerRect } = await import('/src/guideexaminer.ts'); return JSON.stringify(examinerRect()); }));
  await context.close();
} catch (err) { console.log('CASE FAILED', tag, size.join('x'), String(err).slice(0, 120)); }
console.log('OUT', process.cwd() + '/' + OUT, 'errors', errors.length);
await browser.close();
process.exit(0);
