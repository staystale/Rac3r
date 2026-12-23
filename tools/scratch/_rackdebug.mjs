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
    window.__work = []; window.__seen = {}; const draw = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) { if (img.width > 4 && img.width < 45 && a.length === 4) { const m = this.getTransform(); const k = img.width + '>' + a[2].toFixed(2) + ' tf ' + m.a.toFixed(2) + ' cv ' + this.canvas.width; window.__seen[k] = (window.__seen[k] || 0) + 1; } return draw.call(this, img, ...a); };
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


const { page } = await openHome(844, 390, 5, '&realtyres=1');
const info = await page.evaluate(() => {
  const list = window.__game.cones.list.filter((obj) => obj.rack !== undefined);
  const first = list[0];
  const { _g, ...plain } = first;
  return JSON.stringify(window.__seen);
});
console.log(info);
await browser.close(); server.stop();
process.exit(0);
