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
  await page.waitForTimeout(6000);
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
    const figures = measure(row.points), step = Math.ceil(figures.line.length / 120);
    return { key: row.key, name: row.name.slice(2).replace(/^LONG/, 'THE LONG'),
      start: row.start, line: figures.line.filter((unused, i) => i % step === 0),
      length: Math.round(figures.lengthM / 10) * 10, corners: figures.corners,
      lap: Math.floor(figures.lapS / 60) + ':' + String(Math.round(figures.lapS % 60)).padStart(2, '0') };
  });
  const LINES = { A: 'FAST AND FLOWING', B: 'ROUND THE KEEP', C: 'TIGHT, TWO HAIRPINS' };
  const mock = async (mode, pickKey) => page.evaluate(([rows, lines, mode, key]) => {
    const box = document.querySelector('.hmenu');
    box.innerHTML = '';
    for (const node of document.querySelectorAll('#menu .hcap')) {
      if (node.parentElement !== box) node.style.display = 'none';
    }
    // (nothing of the old scene behind the cards: it is none of the three)
    document.getElementById('pickback')?.remove();
    const back = document.createElement('div');
    back.id = 'pickback';
    back.style.cssText = 'position:fixed;left:0;right:0;top:96px;bottom:0;background:#14161b';
    box.parentElement.insertBefore(back, box);
    const el = (parent, tag, text, cls) => {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      if (cls) node.className = cls;
      parent.appendChild(node);
      return node;
    };
    const small = (node, px) => node.style.setProperty('font-size', px + 'px', 'important');
    const row = (info, left, right) => {
      const line = el(info, 'div', '', 'hrow');
      small(el(line, 'span', left), 9);
      const value = el(line, 'span', right);
      small(value, 9);
      value.style.color = '#ffc83c';
    };
    // the outline: cropped to the track with the castle in it, thick, the start marked
    const thumb = (parent, one, wide, high) => {
      const canvas = el(parent, 'canvas');
      canvas.width = wide * 2;
      canvas.height = high * 2;
      for (const [name, value] of [['width', wide + 'px'], ['height', high + 'px'],
        ['image-rendering', 'auto'], ['flex', 'none']]) {
        canvas.style.setProperty(name, value, 'important');
      }
      const g = canvas.getContext('2d');
      g.fillStyle = '#4d7a3c';
      g.fillRect(0, 0, canvas.width, canvas.height);
      const xs = one.line.map((point) => point[0]), ys = one.line.map((point) => point[1]);
      const x0 = Math.min(-50, ...xs) - 12, x1 = Math.max(50, ...xs) + 12;
      const y0 = Math.min(-68, ...ys) - 12, y1 = Math.max(60, ...ys) + 12;
      const scale = Math.min(canvas.width / (x1 - x0), canvas.height / (y1 - y0));
      const at = (x, y) => [(x - x0) * scale + (canvas.width - (x1 - x0) * scale) / 2,
        (y - y0) * scale + (canvas.height - (y1 - y0) * scale) / 2];
      const box2 = (x, y, w, h, colour) => {
        g.fillStyle = colour;
        g.fillRect(...at(x - w / 2, y - h / 2), w * scale, h * scale);
      };
      box2(0, -30.5, 100, 75, '#4a7a9e');
      box2(0, -27, 70, 54, '#a8a69e');
      box2(0, 31.5, 69.6, 35, '#b4a078');
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.strokeStyle = '#14161b';
      g.lineWidth = 11;
      g.beginPath();
      one.line.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](...at(x, y)));
      g.closePath();
      g.stroke();
      g.strokeStyle = '#ffc83c';
      g.lineWidth = 6;
      g.stroke();
      let nearest = 0, best = 1e9;
      one.line.forEach(([x, y], i) => {
        const gap = Math.hypot(x - one.start[0], y - one.start[1]);
        if (gap < best) { best = gap; nearest = i; }
      });
      const [ax, ay] = one.line[nearest], [bx, by] = one.line[(nearest + 3) % one.line.length];
      const turn = Math.atan2(by - ay, bx - ax) + Math.PI / 2, [px, py] = at(ax, ay);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(px - Math.cos(turn) * 12, py - Math.sin(turn) * 12);
      g.lineTo(px + Math.cos(turn) * 12, py + Math.sin(turn) * 12);
      g.stroke();
    };
    const headline = (text) => {
      const head = el(box, 'div', '', 'hcap hnext hview big');
      el(head, 'div', text);
    };
    if (mode === 'pick') {
      headline('PICK YOUR TRACK');
      for (const one of rows) {
        const info = el(box, 'div', '', 'hcap hnext hview big');
        for (const [name, value] of [['display', 'flex'], ['gap', '10px'], ['align-items', 'center'],
          ['padding', '6px'], ['flex-direction', 'row']]) {
          info.style.setProperty(name, value, 'important');
        }
        thumb(info, one, 200, 118);
        const side = el(info, 'div');
        side.style.cssText = 'flex:1;min-width:0';
        const name = el(side, 'div', one.name);
        small(name, 11);
        name.style.setProperty('letter-spacing', '0', 'important');
        name.style.setProperty('text-align', 'left', 'important');
        row(side, 'LENGTH', one.length + ' M');
        row(side, 'CORNERS', String(one.corners));
        row(side, 'LAP', one.lap);
        const note = el(side, 'div', lines[one.key]);
        small(note, 8);
        note.style.setProperty('text-align', 'left', 'important');
      }
      el(box, 'button', '◀ BACK', 'big');
    } else {
      const one = rows.find((each) => each.key === key);
      headline(one.name);
      const info = el(box, 'div', '', 'hcap hnext hview big');
      info.style.cssText += ';padding:6px';
      thumb(info, one, 396, 230);
      const warn = el(box, 'div', '', 'hcap hnext hview big');
      el(warn, 'div', "THIS CAN'T BE CHANGED");
      el(box, 'button', 'LOCK IT IN', 'go big');
      el(box, 'button', '◀ BACK', 'big');
    }
  }, [data, LINES, mode, pickKey]);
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
