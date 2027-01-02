// _n81hang.mjs - the hang coming home from a track day (owner 2 Jan: the game hung and crashed coming
// back from a track day at malarkey-oval). The real game, the normal link's switches, a mansion
// home, his car: START a track day, drive, PAUSE > HOME > costs > ACCEPT > home (or MAIN MENU), over
// and over in one page, as his session did. A watchdog: a page that does not answer in 5 s is
// paused by the debugger and its stack printed. Heap and canvases are printed at each home.
//   CYCLES=20 TRACK=MALARKEY EXITWAY=HOME|MAIN MENU|MIX BUNDLE=0|1 CPU=1 DRIVE=25 CHECK_PORT=8191
//   node tools/scratch/_n81hang.mjs
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const sets = JSON.parse(readFileSync(new URL('../lib/linkflags.json', import.meta.url), 'utf8'));
const LINK = sets.normal.map((name) => '&' + name + '=1').join('') + '&menu=1&noaudio=1&guide=0'
  + (process.env.BUNDLE === '1' ? '' : '&bundle=0');
const CYCLES = Number(process.env.CYCLES || 20), TRACK = new RegExp(process.env.TRACK || 'MALARKEY.*OVAL');
const EXITWAY = process.env.EXITWAY || 'HOME', DRIVE = Number(process.env.DRIVE || 25);
const HOME = process.env.HOMEID || 'mansion', CAR = process.env.CAR || 'nissun-gtarr';
const server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
const context = await browser.newContext({ viewport: { width: 440, height: 746 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 2 });
const save = { v: 1, diff: 'realish', money: 90000, rep: 700, licences: ['driving', 'advanced'],
  home: HOME, pick: CAR, owned: [{ id: 'c1', carId: CAR, condition: 'good',
    levels: { engine: 5, body: 4, suspension: 5, drivetrain: 5, quality: 8 } }],
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err).slice(0, 300)));
const cdp = await context.newCDPSession(page);
await cdp.send('Debugger.enable');
await cdp.send('Performance.enable');
let isHung = false, step = 'start';
cdp.on('Debugger.paused', (event) => {
  console.log('HUNG at step "' + step + '". STACK:\n  ' + event.callFrames.slice(0, 14).map((frame) =>
    (frame.functionName || '(anon)') + ' ' + frame.url.split('/').pop() + ':'
    + frame.location.lineNumber).join('\n  '));
  isHung = true;
});
const alive = (ms = 5000) => Promise.race([page.evaluate(() => 1).then(() => true),
  new Promise((done) => setTimeout(() => done(false), ms))]);
const watchdog = setInterval(async () => {
  if (isHung || (await alive())) return;
  console.log('NO ANSWER in 5 s at step "' + step + '": pausing the page');
  await cdp.send('Debugger.pause').catch(() => undefined);
  setTimeout(() => { if (isHung) { console.log('exit: hung'); process.exit(2); } }, 3000);
}, 2000);
const press = (pattern) => page.locator('button:visible', { hasText: pattern }).first()
  .evaluate((el) => el.click(), null, { timeout: 20000 }).catch(async (error) => {
    console.log('CANNOT PRESS', String(pattern), 'at step', step, '| screen:', await page.evaluate(() =>
      document.body.innerText.replace(/\\s+/g, ' ').slice(0, 260)));
    throw error;
  });
const has = (pattern) => page.locator('button:visible', { hasText: pattern }).count();
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText ?? '')
  .replace(/\s+/g, ' ').slice(0, 110));
const heap = async () => {
  const { metrics } = await cdp.send('Performance.getMetrics');
  const used = metrics.find((one) => one.name === 'JSHeapUsedSize')?.value ?? 0;
  const canvases = await page.evaluate(async () => {
    try { return (await import('/src/core/memorybudget.ts')).canvasCount(); } catch { return -1; }
  });
  return `heap ${(used / 1048576).toFixed(0)} MB, canvases ${canvases}`;
};

await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(2500);
await press(/^STORY$/);
for (let cycle = 1; cycle <= CYCLES; cycle++) {
  step = 'home ' + cycle;
  await page.waitForFunction(() => document.querySelector('.hmenu')?.checkVisibility(), null,
    { timeout: 240000, polling: 200 });
  await page.waitForTimeout(3000);
  console.log('cycle', cycle, 'at home:', await heap());
  step = 'menus ' + cycle;
  await press(/^EVENTS/);
  await page.waitForTimeout(800);
  await press(/^TRACK DAY/);
  await page.waitForTimeout(800);
  for (let depth = 0; depth < 4 && !(await has(/^START/)); depth++) {
    if (depth === 0 && (await has(/SHORT CIRCUITS/))) {
      await press(/SHORT CIRCUITS/);
      await page.waitForTimeout(800);
      continue;
    }
    const hit = (await has(TRACK)) ? TRACK : (await has(/OVAL/)) ? /OVAL/ : /^(?!.*BACK)/;
    await press(hit);
    await page.waitForTimeout(800);
  }
  step = 'start ' + cycle;
  await press(/^START/);
  await page.waitForFunction(() => window.__game?.level?.id && window.__game.level.id !== 'highway'
    && document.querySelector('#hud, canvas') && !document.querySelector('.hmenu'), null,
  { timeout: 300000 });
  await page.waitForTimeout(8000);
  step = 'drive ' + cycle;
  await page.keyboard.down('ArrowUp');
  const began = Date.now();
  while (Date.now() - began < DRIVE * 1000) {
    await page.keyboard.down(Math.random() < 0.5 ? 'ArrowLeft' : 'ArrowRight');
    await page.waitForTimeout(350 + Math.random() * 500);
    await page.keyboard.up('ArrowLeft');
    await page.keyboard.up('ArrowRight');
    await page.waitForTimeout(400);
  }
  await page.keyboard.up('ArrowUp');
  console.log('cycle', cycle, 'racing:', await heap());
  step = 'pause ' + cycle;
  await page.keyboard.press('p');
  await page.waitForTimeout(1200);
  const way = EXITWAY === 'MIX' ? (cycle % 2 ? 'HOME' : 'MAIN MENU') : EXITWAY;
  step = 'leave ' + way + ' ' + cycle;
  await press(new RegExp('^' + way));
  await page.waitForTimeout(1500);
  console.log('cycle', cycle, way, '->', await text());
  const settled = Date.now();
  await press(/^ACCEPT/).catch(() => undefined);
  step = 'home coming ' + cycle;
  // (a track day's costs go home whichever way was picked, as they always did)
  console.log('cycle', cycle, 'ACCEPT pressed; after', Date.now() - settled, 'ms');
}
clearInterval(watchdog);
console.log('ALL', CYCLES, 'CYCLES DONE', await heap());
await browser.close();
server.stop();
process.exit(0);
