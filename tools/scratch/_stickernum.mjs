// _stickernum.mjs - stickers and the race number: the same car in the same circuit race with
// ?stickers off and on, side by side at dpr 3 (and the AI cars beside it); an F1 car (nose number)
// and a truck (0.78 number) wearing every sticker, top and both sides; the F1 bonnet a number
// trims. node tools/scratch/_stickernum.mjs [part: race|sheet]
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./sticker-num/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const part = process.argv[2] || 'all';
const want = (name) => part === 'all' || part === name;
const CAR = 'hatch-rwd';
const WORN = { bonnet: 'castrait', boot: 'moanster', windscreen: 'spum', doorL: 'fjord',
  doorR: 'gulp' };
const PROFILE = { active: CAR, raceNum: 27, livery: { [CAR]: { paint: '#2f6fd0',
  trim: '#f0f0ea', stickers: WORN } } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Opens the game with the profile; the switch on or off. */
async function open(query) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await context.addInitScript(([key, value]) => localStorage.setItem(key, JSON.stringify(value)),
    ['carsim.profile.v1', PROFILE]);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${query}: ${err}`));
  await page.goto(`${server.url}/?touch=1&loadscreen=0&guide=0&menu=1${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  return { page, context };
}

if (want('race')) {
  for (const [name, query] of [['off', ''], ['on', '&stickers=1']]) {
    const { page, context } = await open(query);
    await page.evaluate(([carId, livery]) => {
      window.__game.launch('knobhill', carId, { livery, ai: 3 });
    }, [CAR, PROFILE.livery[CAR]]);
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'knobhill'",
      null, { timeout: 120000 });
    await page.waitForTimeout(4500);
    await page.screenshot({ path: `${OUT}race-${name}.png`,
      clip: { x: 322, y: 95, width: 200, height: 200 } });
    await page.screenshot({ path: `${OUT}race-${name}-wide.png` });
    console.log('race', name, 'player number', await page.evaluate(() => window.__game.car.spec.num),
      'looks', await page.evaluate(() => window.__game.car.spec.looks));
    await context.close();
  }
}

if (want('sheet')) {
  const { page, context } = await open('&stickers=1');
  const sheet = await page.evaluate(async () => {
    const { spec, applyLivery } = await import('/src/cars.ts');
    const { numberRange } = await import('/src/render/carsprite.ts');
    const all = { bonnet: 'castrait', boot: 'moanster', windscreen: 'spum', doorL: 'fjord',
      doorR: 'gulp' };
    const bonnetOnly = { bonnet: 'castrait' };
    const jobs = [['f1t-honder', all, 'F1 NOSE NUMBER'], ['fent-942', all, 'TRUCK 0.78 NUMBER'],
      ['fent-942', bonnetOnly, 'TRUCK BONNET ONLY: THE NUMBER TRIMS IT']];
    const canvas = document.createElement('canvas');
    canvas.width = 1800;
    canvas.height = jobs.length * 320;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#4a5058';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    const notes = [];
    jobs.forEach(([carId, stickers, label], row) => {
      const dressed = applyLivery(spec(carId), { num: 27, stickers });
      const views = [window.__game.renderer.pixelCarWithWheels(dressed),
        window.__game.renderer.sideView(dressed, 'left'),
        window.__game.renderer.sideView(dressed, 'right')];
      ctx.fillText(label + ' (' + carId + ')', 8, row * 320 + 18);
      views.forEach((view, col) => {
        const fit = Math.max(1, Math.floor(580 / view.c.width));
        ctx.drawImage(view.c, col * 600 + 8, row * 320 + 30, view.c.width * fit,
          view.c.height * fit);
      });
      notes.push(`${carId}: length ${Math.round(dressed.len * 17.3)} px, number covers `
        + numberRange(dressed.kind, Math.round(dressed.len * 17.3)).join('..'));
    });
    return { url: canvas.toDataURL(), notes };
  });
  writeFileSync(`${OUT}sheet.png`, Buffer.from(sheet.url.split(',')[1], 'base64'));
  console.log(sheet.notes.join('\n'));
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS\n' + errors.join('\n') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
