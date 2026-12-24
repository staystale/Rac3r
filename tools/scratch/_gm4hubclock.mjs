// _gm4hubclock.mjs - the Story home's second strip row: the pause menu's alarm clock (live, with
// the season and day) and the NAME tile, day and night, a short and a 12-character name, both
// sizes; the EVENTS row's sub-text in the dark ink. node tools/scratch/_gm4hubclock.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./gm4-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&menu=1&loadscreen=0&noaudio=1';
const DAY_S = 86400, SPRING_DAY = 7;   // the clock's year starts in winter, 7 days a season
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++; };
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 1000, rep: 4,
  licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } }], done: ['tc5'],
  tried: true, started: true } };
const errors = [];
try {
  for (const [width, height] of [[390, 844], [844, 390]]) {
    for (const [label, hour] of [['day', 12.5], ['night', 23.25]]) {
      for (const name of ['G', 'Roadrunner12']) {
        const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
          hasTouch: true });
        await context.addInitScript((arg) => {
          localStorage.setItem('carsim.story.v1', JSON.stringify(arg.store));
          localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: arg.name }));
          localStorage.setItem('carsim.clock.v1', String(arg.seconds));
        }, { store, name, seconds: (SPRING_DAY + 2) * DAY_S + hour * 3600 });
        const page = await context.newPage();
        page.on('pageerror', (err) => errors.push(`${width}x${height} ${label} ${name}: ${err}`));
        await page.goto(`${server.url}/?touch=1${QUERY}`);
        await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 300000 });
        await page.waitForTimeout(2500);
        await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
        await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
          + "&& document.querySelector('.hmenu')", null, { timeout: 300000 });
        await page.waitForTimeout(3500);
        const tag = `${width}x${height} ${label} ${name}`;
        const first = await page.locator('.hclock .pclock').getAttribute('aria-label');
        await page.screenshot({ path: `${OUT}hub-${label}-${name.length > 1 ? 'long' : 'short'}-${width}x${height}.png` });
        const info = await page.evaluate(() => {
          const tiles = [...document.querySelectorAll('#menu .hstrip .hcell')].map((el) => {
            const box = el.getBoundingClientRect();
            return { text: el.innerText.replace(/\s+/g, ' '), height: Math.round(box.height), left: box.left, right: box.right,
              top: box.top, bottom: box.bottom, clip: el.scrollWidth > el.clientWidth + 1 };
          });
          const name = document.querySelector('#menu .hname .hv');
          const events = [...document.querySelectorAll('#menu .hmenu button')].find((el) =>
            el.textContent.includes('EVENTS'));
          return { tiles, nameClipped: name ? name.scrollWidth > name.clientWidth + 1 : null,
            strip: document.querySelector('#menu .hstrip').getBoundingClientRect().bottom,
            eventsInk: getComputedStyle(events.querySelector('.k')).color,
            night: !!document.querySelector('.hclock .pclock.night') };
        });
        console.log(`${tag}: strip bottom ${Math.round(info.strip)} px; tiles ${info.tiles.map((t) => t.text + ' (' + t.height + ')').join(' | ')}`);
        const overlap = info.tiles.some((one, at) => info.tiles.some((two, other) => other > at
          && Math.min(one.right, two.right) - Math.max(one.left, two.left) > 1
          && Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top) > 1));
        check(`${tag}: tiles do not overlap or clip`, !overlap && info.tiles.every((t) => !t.clip));
        check(`${tag}: the whole name shows`, info.tiles.some((t) => t.text.includes(name.toUpperCase()))
          && info.nameClipped === false);
        check(`${tag}: the strip is no taller than its room (${Math.round(info.strip)} px)`,
          info.strip <= (width > height ? 63 : 106) + 1);
        check(`${tag}: night glow follows the clock`, info.night === (label === 'night'));
        check(`${tag}: EVENTS sub-text in the dark ink (${info.eventsInk})`,
          info.eventsInk === 'rgb(26, 6, 4)');
        if (name === 'G' && label === 'day') {
          // (the clock stands still at home: it runs while you drive; so move it by hand)
          await page.evaluate(async () => {
            (await import('/src/world/clock.ts')).CLOCK.eventS += 1800;
          });
          await page.waitForTimeout(2500);
          const later = await page.locator('.hclock .pclock').getAttribute('aria-label');
          console.log(`${tag}: clock ${first}, then ${later} after the game clock moved 30 min`);
          check(`${tag}: the tile follows the game clock live`, later !== first);
        }
        await context.close();
      }
    }
  }
} catch (err) {
  console.log('FAIL script error: ' + err);
  bad++;
}
console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
await browser.close();
process.exit(bad ? 1 : 0);
