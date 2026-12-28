// _homepages.mjs - the HOMES page, a home's VIEW card and the BUY sheet (?homebuy), as the phone
// shows them: STORY, MORE, HOMES, the flat's row, BUY. Pictures at 440x746 and 844x390.
// node tools/scratch/_homepages.mjs <out dir> [home id flat] [rep 534] [money 15000]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

import { LAYOUTS, measure } from './_carstlelayouts.mjs';
const OUT = (process.argv[2] || 'carstlepick') + '/', HOME = 'carstle';
const REP = Number(process.argv[4] || 534), MONEY = Number(process.argv[5] || 15000);
mkdirSync(OUT, { recursive: true });
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: MONEY, rep: REP,
  licences: ['driving'], done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5'], tried: true, started: true,
  owned: Array.from({ length: 5 }, (unused, i) => ({ id: 'c' + (i + 1), carId: POOL[(i * 5) % POOL.length],
    condition: 'fair', levels: stockLevels(POOL[(i * 5) % POOL.length]), uses: i })),
  rack: Array.from({ length: 8 }, () => ({ tyre: 'all-season', wear: [0.2, 0.2, 0.3, 0.3] })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [width, height] of (process.env.SIZES || '440x746,844x390').split(',')
  .map((size) => size.split('x').map(Number))) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  // (the start save goes in once: a reload must find the save the game wrote)
  await context.addInitScript((number) => {
    if (number && !localStorage.getItem('carsim.profile.v1')) {
      localStorage.setItem('carsim.profile.v1', JSON.stringify({ raceNum: number, name: 'RACER' }));
    }
  }, Number(process.env.RACENUM || 0));
  await context.addInitScript((data) => {
    if (!localStorage.getItem('carsim.story.v1')) {
      localStorage.setItem('carsim.story.v1', JSON.stringify(data));
    }
  }, store);
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${width}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1&storyhub=1`
    + '&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&repladder=1&trophyhome=1'
    + '&trophyset=1&homebuy=1' + (process.env.EXTRA || ''));
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY/ }).first().click({ timeout: 30000 }).catch(async (err) => {
    console.log('buttons', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#menu button')].map((b) => b.textContent.slice(0, 30)))), String(errors));
    throw err;
  });
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(4000);
  const shot = async (name) => {
    await page.waitForTimeout(Number(process.env.SHOTWAIT || 2500));
    await page.screenshot({ path: `${OUT}${name}-${width}x${height}.png` });
    console.log('shot', name, width);
  };
  await page.locator('#menu button', { hasText: /^MORE/ }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#menu button', { hasText: /^HOMES/ }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: /^(THE )?CARSTLE/i }).first().click();
  await page.waitForFunction("window.__game.level.id === 'storyhub-carstle' && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  await page.waitForTimeout(9000);
  const data = LAYOUTS.map((row) => {
    const figures = measure(row.points), step = Math.ceil(figures.line.length / 90);
    return { key: row.key, name: row.name.slice(2), line: figures.line.filter((u, i) => i % step === 0),
      length: Math.round(figures.lengthM / 10) * 10, corners: figures.corners,
      lap: Math.floor(figures.lapS / 60) + ':' + String(Math.round(figures.lapS % 60)).padStart(2, '0') };
  });
  const LINES = { A: 'FAST AND FLOWING', B: 'OVER A BRIDGE, ROUND THE KEEP',
    C: 'SHORT AND TIGHT' };
  const mock = async (step, pickKey) => page.evaluate(([rows, lines, mode, key]) => {
    const box = document.querySelector('.hmenu');
    box.innerHTML = '';
    for (const node of document.querySelectorAll('#menu .hcap')) {
      if (node.parentElement !== box) node.style.display = 'none';
    }
    const el = (parent, tag, text, cls) => {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      if (cls) node.className = cls;
      parent.appendChild(node);
      return node;
    };
    const gold = (node) => { node.style.color = '#ffc83c'; };
    const row = (info, left, right) => {
      const line = el(info, 'div', '', 'hrow');
      el(line, 'span', left);
      gold(el(line, 'span', right));
    };
    const thumb = (parent, one) => {
      const canvas = el(parent, 'canvas');
      canvas.width = 120;
      canvas.height = 80;
      canvas.style.setProperty('cssText', '');
      for (const [name, value] of [['float', 'left'], ['width', '84px'], ['height', '56px'],
        ['margin', '2px 8px 2px 0'], ['image-rendering', 'pixelated']]) {
        canvas.style.setProperty(name, value, 'important');
      }
      const g = canvas.getContext('2d');
      g.fillStyle = '#4d7a3c';
      g.fillRect(0, 0, 120, 80);
      const at = (x, y) => [(x + 230) / 460 * 120, (y + 200) / 360 * 80];
      g.fillStyle = '#4a7a9e';
      g.fillRect(...at(-50, -65), 100 / 460 * 120, 76 / 360 * 80);
      g.fillStyle = '#a8a69e';
      g.fillRect(...at(-35, -54), 70 / 460 * 120, 54 / 360 * 80);
      g.strokeStyle = '#ffc83c';
      g.lineWidth = 2;
      g.beginPath();
      one.line.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](...at(x, y)));
      g.closePath();
      g.stroke();
    };
    if (mode === 'pick') {
      for (const one of rows) {
        const info = el(box, 'div', '', 'hcap hnext hview big');
        thumb(info, one);
        el(info, 'div', one.key + ' ' + one.name);
        row(info, one.length + ' M', one.corners + ' CORNERS');
        row(info, lines[one.key], one.lap);
      }
      el(box, 'button', '◀ BACK', 'big');
    } else {
      const one = rows.find((each) => each.key === key);
      const info = el(box, 'div', '', 'hcap hnext hview big');
      thumb(info, one);
      el(info, 'div', 'YOUR TRACK: ' + one.name);
      row(info, one.length + ' M', one.corners + ' CORNERS');
      const warn = el(box, 'div', '', 'hcap hnext hview big');
      el(warn, 'div', "THIS CAN'T BE CHANGED");
      row(warn, 'THE TRACK STAYS FOR THIS CAREER', '');
      el(box, 'button', 'LOCK IT IN', 'go big');
      el(box, 'button', '◀ BACK', 'big');
    }
  }, [data, LINES, step, pickKey]);
  await mock('pick', null);
  await shot('pick-1');
  await mock('confirm', 'C');
  await shot('pick-2');
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
