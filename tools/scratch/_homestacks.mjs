// _homestacks.mjs - ?storymoney at home: the tyre rack stands outside your home as stacks of 4.
// Real-game pictures at both phone sizes, day and night, with 0, 1, 5 and 20 sets on the rack
// (and a full 100), the home's frame cost with 0 and 20 sets, and a check that the stacks follow
// the rack as sets are added and removed without a rebuild.
// node tools/scratch/_homestacks.mjs [part]   part: shots | rack | cost | live (default: all but
// rack, which needs OWN=1 to own the car; COUNTS sets the rack sizes)
// Pictures go to tools/scratch/homestacks-shots/. COUNTS=0,1,5,20 CAR=<id> CPU=4 EXTRA=&x=1
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./homestacks-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const part = process.argv[2] || 'all';
const want = (name) => (part === 'all' && name !== 'rack') || part === name;
const COUNTS = (process.env.COUNTS || '0,1,5,20,100').split(',').map(Number);
const CAR = process.env.CAR || 'hatch-rwd';
const CPU = Number(process.env.CPU || 4);
// the phone's pixel density (the owner's phone is about 3)
const DSF = Number(process.env.DSF || 3);
const EXTRA = process.env.EXTRA || '';
const SIZES = [[390, 844], [844, 390]];
const base = '&story=1&storyhub=1&storybank=1&storymoney=1&menu=1&loadscreen=0' + EXTRA;
const TYRE_IDS = ['pre-spun', 'all-season', 'mud-plugger', 'road-sport', 'semi-slick'];

/** A rack of count sets: the tyres in turn, their wear spread from new to nearly gone. */
const rackOf = (count) => Array.from({ length: count }, (unused, i) => ({
  tyre: TYRE_IDS[i % TYRE_IDS.length], wear: [0, 0.3, 0.7, 0.95, 0.1].map((w) => (w + i * 0.13) % 1)
    .slice(0, 4).map((w) => Math.min(0.98, w)) }));
const storeOf = (count) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 20000,
  rep: 4, licences: [], owned: [], done: ['tc1', 'tc2'], tried: true, started: true,
  rack: rackOf(count) } });

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Opens the game with a save holding count sets, taps STORY, waits for home. */
async function openHome(width, height, count, query) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    deviceScaleFactor: DSF,
    hasTouch: true });
  await context.addInitScript((store) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(store));
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.requestAnimationFrame = (cb) => raf((now) => {
      const began = performance.now();
      try { cb(now); } finally { window.__work.push(performance.now() - began); }
    });
  }, storeOf(count));
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height} ${count} ${query}: ${err}`));
  if (CPU > 1) {
    const client = await context.newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  }
  await page.goto(`${server.url}/?touch=1${base}${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 240000 });
  await page.waitForTimeout(2500);
  await page.evaluate(async () => {
    window.__game.menu.profile.name = 'RIDER';
    const store = await import('/src/story/store.ts'), saves = await import('/src/story/save.ts');
    const levels = await import('/src/carlevels.ts'), save = store.storyStore().save;
    if (!save.owned.length) saves.addOwnedCar(save, 'hatch-rwd', 'good', levels.stockLevels('hatch-rwd'));
  });
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 240000 });
  await page.waitForTimeout(3000);
  return { page, context };
}

/** The stacks standing at home: how many, and the first and last place. */
const stacksAt = (page) => page.evaluate(() => {
  const list = window.__game.cones.list.filter((obj) => obj.rack !== undefined);
  const first = list[0], last = list[list.length - 1];
  return { count: list.length, tall: list.filter((obj) => obj.tyres === 4).length,
    first: first && [first.x, first.y], last: last && [last.x, last.y] };
});

if (want('shots')) {
  for (const [width, height] of SIZES) for (const count of COUNTS) {
    for (const [name, query] of [['day', '&night=0'], ['night', '&night=0.9']]) {
      const { page, context } = await openHome(width, height, count, query + '&hubcar=' + CAR);
      const found = await stacksAt(page);
      await page.screenshot({ path: `${OUT}sets${count}-${name}-${width}x${height}.png` });
      console.log('shot', name, width, height, 'sets', count, JSON.stringify(found));
      await context.close();
    }
  }
}

if (part === 'rack') {
  // GARAGE > TYRE RACK on a phone, both ways up: the view frames the car and the stacks
  for (const [width, height] of SIZES) for (const count of COUNTS) {
    const { page, context } = await openHome(width, height, count, '&night=0');
    await page.locator('.hmenu button', { hasText: /GARAGE/ }).first().click();
    await page.waitForTimeout(2500);
    await page.locator('button', { hasText: /^TYRE RACK$/ }).first().click();
    await page.waitForTimeout(2500);
    const found = await stacksAt(page);
    await page.screenshot({ path: `${OUT}rack${count}-${width}x${height}.png` });
    console.log('rack panel', count, JSON.stringify(found));
    // a set selected near each end of the rows (the list is newest first): the view goes to its stack
    for (const [name, which] of count >= 20 ? [['first', 0], ['last', count - 1]] : []) {
      await page.evaluate((at) => {
        const rows = [...document.querySelectorAll('#menu .pane div')].filter((div) =>
          div.style.display === 'flex' && div.querySelector('button'));
        rows[at].scrollIntoView();
        rows[at].click();
      }, which);
      await page.waitForTimeout(2000);
      const picked = await page.evaluate(() => window.__game.cones.list.filter((obj) => obj.picked)
        .map((obj) => obj.rack));
      await page.screenshot({ path: `${OUT}rack${count}-sel-${name}-${width}x${height}.png` });
      console.log('selected row', name, 'stack marked', JSON.stringify(picked));
    }
    await context.close();
  }
}

if (part === 'compare') {
  // the rack beside a trackside stack (a loose stack with no rack place) at the same zoom
  const { page, context } = await openHome(844, 390, 5, '&night=0&hubcar=' + CAR);
  await page.evaluate(() => {
    const first = window.__game.cones.list.find((obj) => obj.rack !== undefined);
    // beside the row by world coordinates: one plain and one with the first stack's brand
    window.__game.cones.spawn([
      { kind: 'tyrestack', x: first.x + 4.5, y: first.y, rot: 0, tyres: 4 },
      { kind: 'tyrestack', x: first.x + 6, y: first.y, rot: 0, tyres: 4, brand: first.brand }]);
  });
  await page.waitForTimeout(1500);
  const [cx, cy, cw, ch] = (process.env.CLIP || '0,0,844,390').split(',').map(Number);
  await page.screenshot({ path: `${OUT}compare${EXTRA.replace(/\W/g, '')}.png`,
    clip: { x: cx, y: cy, width: cw, height: ch } });
  console.log('compare', JSON.stringify(await stacksAt(page)));
  await context.close();
}

if (want('cost')) {
  // the rAF callbacks' own time (ms a frame), 0 sets then 20 sets, alternating, CPU x CPU
  const rows = {};
  for (let round = 0; round < 2; round++) for (const count of [0, 20]) {
    const { page, context } = await openHome(844, 390, count, '&night=0&hubcar=' + CAR);
    await page.evaluate(() => { window.__work.length = 0; });
    await page.waitForTimeout(8000);
    const work = await page.evaluate(() => [...window.__work].sort((a, b) => a - b));
    const at = (share) => work[Math.min(work.length - 1, Math.floor(work.length * share))];
    (rows[count] ||= []).push({ frames: work.length, median: +at(0.5).toFixed(2),
      p95: +at(0.95).toFixed(2), worst: +work[work.length - 1].toFixed(2) });
    await context.close();
  }
  console.log('cost (CPU x' + CPU + ', ms of the game work a frame):', JSON.stringify(rows));
}

if (want('live')) {
  const { page, context } = await openHome(844, 390, 5, '&night=0&hubcar=' + CAR);
  const steps = [];
  const change = async (label, run) => {
    await page.evaluate(run);
    await page.waitForTimeout(300);
    steps.push([label, await stacksAt(page)]);
  };
  steps.push(['start (5 sets)', await stacksAt(page)]);
  const level = await page.evaluate(() => window.__game.level.id);
  await change('a set added (6)', async () => {
    const S = await import('/src/story/store.ts');
    S.storyStore().save.rack.push({ tyre: 'semi-slick', wear: [0, 0, 0, 0] });
    S.autoSave();
  });
  await change('oldest set sold (5)', async () => {
    const S = await import('/src/story/store.ts'), B = await import('/src/story/tyrebuy.ts');
    B.sellFromRack(S.storyStore().save, 0);
    S.autoSave();
  });
  await change('rack to 3 sets', async () => {
    const S = await import('/src/story/store.ts');
    S.storyStore().save.rack.length = 3;
    S.autoSave();
  });
  await change('rack to 0 sets', async () => {
    const S = await import('/src/story/store.ts');
    S.storyStore().save.rack.length = 0;
    S.autoSave();
  });
  steps.push(['level still', level, await page.evaluate(() => window.__game.level.id)]);
  console.log('live:', JSON.stringify(steps));
  await context.close();
}

console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
console.log('pictures in', OUT);
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
