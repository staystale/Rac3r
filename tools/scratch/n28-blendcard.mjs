// n28-blendcard.mjs - ?fieldblend IN THE GAME: the event card's FIELD row on a phone screen
// (390 px, MORE INFO), then START: the drivers that lined up, counted from the game's own field.
//   SAVE_CODE=... EVENT="CHEAP HATCH" GROUP="CIRCUIT RACING" node tools/scratch/n28-blendcard.mjs
//   ALL=1: ?allblend, the list and the card alone; no SAVE_CODE: a new career at REP (259) with a hatch
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { decodeSave, newSave, addOwnedCar } = await import('../../src/story/save.ts');
const save = process.env.SAVE_CODE ? decodeSave(process.env.SAVE_CODE.trim()).save : newSave('realish', ['driving', 'ards']);
if (!process.env.SAVE_CODE) { save.started = save.tried = true; save.rep = +(process.env.REP || 259); save.pick = 'coarsa-c'; addOwnedCar(save, 'coarsa-c', 'good', { engine: 4, body: 4, suspension: 4, drivetrain: 5, quality: 5 }); }
if (!save.licences.includes('ards')) save.licences.push('ards');
save.money = 9000;
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
const server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  localStorage.setItem('carsim.guideSeen', '1');
}, save);
const page = await context.newPage(), errors = [];
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 1500));
const pic = async (name) => console.log('PIC ' + name + ' ' + (await page.screenshot({ type: 'jpeg', quality: 55, timeout: 200000 })).toString('base64'));
const tap = async (words) => {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  try { await button.scrollIntoViewIfNeeded({ timeout: 60000 }); } catch (err) { console.log('STUCK', String(words), await text()); await pic('stuck'); throw err; }
  // (pressed once the menu has kept its place for 1 s)
  let box = await button.boundingBox();
  for (let kept = 0, looks = 0; kept < 4 && looks < 80; looks++) {
    await page.waitForTimeout(250);
    const now = await button.boundingBox();
    kept = now && box && Math.abs(now.y - box.y) < 1 ? kept + 1 : 0;
    box = now ?? box;
  }
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(1500);
};
await page.goto(`${server.url}/?touch=1${LINK_NAMES.map((name) => '&' + name + '=1').join('')}&fieldblend=1${process.env.ALL ? '&allblend=1&ranks=1&inclass=1' : ''}&menu=1&loadscreen=0${extraQuery()}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
await tap(/^STORY$/);
try { await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 60000 }); } catch { console.log('NO HOME', await text()); await pic('nohome'); throw new Error('no home'); }
await page.waitForTimeout(3500);
await tap(/^EVENTS/);
await tap(new RegExp(process.env.GROUP || 'CIRCUIT RACING'));
await pic('blend-list');
await tap(new RegExp(process.env.EVENT || 'CHEAP HATCH'));
await tap(/MORE INFO/);
console.log('CARD', await text());
await page.evaluate(() => { const row = [...document.querySelectorAll('#menu .picker *')].find((each) => each.textContent === 'FIELD'); row?.scrollIntoView({ block: 'center' }); });
await page.waitForTimeout(400);
await pic('blend-card');
console.log('FIELD ROW height', await page.evaluate(() => { const row = [...document.querySelectorAll('#menu .picker *')].find((each) => each.textContent === 'FIELD'), words = row?.nextElementSibling; return words ? [words.textContent, Math.round(words.getBoundingClientRect().height), getComputedStyle(words).lineHeight, getComputedStyle(words).fontSize].join(' | ') : 'none'; }));
if (process.env.ALL) { console.log('page errors:', errors.length); await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0); }
await tap(/START ROUND/);
await page.waitForFunction(() => window.__game.ai?.length > 2, null, { timeout: 300000 });
await page.waitForTimeout(3000);
console.log('LINED UP', JSON.stringify(await page.evaluate(async () => {
  const { shared } = await import('/src/game/state.ts'), { LEVEL_BANDS } = await import('/src/story/fieldblend.ts');
  const { DIFFICULTIES } = await import('/src/ai/traits.ts');
  const tune = shared.aiTune ?? shared.tune, fronts = shared.aiFront.slots, counts = { PROS: 0 }, top = DIFFICULTIES[shared.aiDiff].pace;
  (tune?.kinds ?? []).forEach((kind, place) => {
    const point = fronts.includes(place) ? 1 : (kind.own.row.pace - 0.7) / (top - 0.7);
    const level = Object.keys(LEVEL_BANDS).find((name) => point <= LEVEL_BANDS[name][1] + 1e-9);
    counts[level] = (counts[level] || 0) + 1;
  });
  return { counts, fronts, cars: window.__game.ai.map((one) => one.car.spec.id + ' ' + (one.car.mods.power).toFixed(2) + ' skill ' + one.drv.traits.skill.toFixed(2)) };
})));
await pic('blend-grid');
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
