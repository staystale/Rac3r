// _carstlelist.mjs - TEST MODE's LIST WITH THE CARSTLE (?carstle): the CIRCUITS list at 440x746 for
// a save that owns the Carstle with track b (the card THE CARSTLE, YOUR CIRCUIT), one that lives in
// the caravan (none), one that sold it for the flat (none), one with a broken Carstle save (none:
// the save loader drops it) and no save at all (none). Prints the cards' names for each.
// node tools/scratch/_carstlelist.mjs <out dir>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = (process.argv[2] || 'carstlelist') + '/';
mkdirSync(OUT, { recursive: true });
const base = { v: 1, diff: 'game', money: 15000, rep: 800, licences: ['driving'],
  done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5'], tried: true, started: true, owned: [], rack: [] };
const STATES = {
  owned: { ...base, home: 'carstle', carstleTrack: 'b' },
  caravan: { ...base },
  sold: { ...base, home: 'flat' },
  broken: { ...base, home: 'carstle', carstleTrack: 'zzz' },
  nosave: null,
};
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [name, save] of Object.entries(STATES).filter(([name]) => !process.env.ONLY
  || process.env.ONLY.split(',').includes(name))) {
  const context = await browser.newContext({ viewport: { width: 440, height: 746 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  if (save) await context.addInitScript((data) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(data)), { v: 1, backedOut: true, save });
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${name}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1${save ? '&story=1' : ''}`
    + '&storyhub=1&homebuy=1&carstle=1&flylive=1&flyfields=1&repladder=1');
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  const buttons = () => page.evaluate(() => [...document.querySelectorAll('#menu button')].map((b) => b.textContent.trim().slice(0, 40)));
  console.log(name, 'main', JSON.stringify(await buttons()));
  await page.locator('#menu button', { hasText: /TEST MODE|TEST/i }).first().click().catch(() => {});
  await page.waitForTimeout(1500);
  console.log(name, 'test', JSON.stringify(await buttons()));
  await page.locator('#menu button, #menu .card', { hasText: /^(UK )?CIRCUITS?|ALL TRACKS/i }).first().click().catch(() => {});
  await page.waitForTimeout(2500);
  const names = await page.evaluate(() => [...document.querySelectorAll('#menu button, #menu .card, #menu .track')]
    .map((el) => el.textContent.trim().replace(/\s+/g, ' ').slice(0, 50)).filter((text) => /CARSTLE/i.test(text)));
  console.log(name, 'carstle cards', JSON.stringify(names));
  await page.locator('#menu', { hasText: /THE CARSTLE/ }).locator('text=/THE CARSTLE/').first()
    .scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}${name}-list.png` });
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
