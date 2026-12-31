// _n70open.mjs - THE FIRST SECONDS AFTER THE CASTLE OPENS with many cars (?homegarage): from the tap on STORY, every frame over
// 25 ms (when, gap, our work), and the CPU profile of those seconds (the top functions by their own time and by total).
// node tools/scratch/_n70open.mjs [cars 250] [seconds 14]   (CPU=4 for a phone-like processor)
import os from 'node:os';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const COUNT = Number(process.argv[2] || 250), SECONDS = Number(process.argv[3] || 14);
const [WIDTH, HEIGHT] = [440, 746];
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id));
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000, rep: 1700, licences: [], done: ['tc1', 'tc2'],
  tried: true, started: true, home: 'carstle', carstleTrack: 'c', cards: { homes: ['carstle'], offers: [], guides: ['garage'] },
  owned: Array.from({ length: Math.max(1, COUNT) }, (unused, i) => ({ id: 'c' + (i + 1), carId: POOL[(i * 7) % POOL.length].id,
    condition: 'fair', levels: stockLevels(POOL[(i * 7) % POOL.length].id), uses: i })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((value) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(value));
    const raf = window.requestAnimationFrame.bind(window); window.__rows = [];
    window.requestAnimationFrame = (cb) => raf((time) => { const began = performance.now(); try { cb(time); } finally { window.__rows.push([time, performance.now() - began]); } });
  }, store);
  const page = await context.newPage(), errs = [];
  page.setDefaultTimeout(180000);
  page.on('pageerror', (error) => errs.push(String(error)));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPU || 1) });
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&storybank=1&storymoney=1&homecars=1&homebuy=1&carstle=1&owncards=1`
    + '&homegarage=1&storyevents=1&newevents=1&menu=1&loadscreen=0&flylive=1&flyfields=1&noaudio=1&guide=0&night=0');
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  await page.evaluate(() => { window.__rows.length = 0; window.__t0 = performance.now(); });
  await cdp.send('Profiler.start');
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForTimeout(SECONDS * 1000);
  const { profile } = await cdp.send('Profiler.stop');
  const rows = await page.evaluate(() => ({ rows: window.__rows.slice(), t0: window.__t0 }));
  const frames = rows.rows.map((row, i) => ({ at: (row[0] - rows.t0) / 1000, work: row[1], gap: i ? row[0] - rows.rows[i - 1][0] : 0 }));
  const slow = frames.filter((frame) => frame.gap > 25);
  console.log(`${COUNT} cars: ${frames.length} frames in ${SECONDS} s (CPU x${process.env.CPU || 1}); over 25 ms: ${slow.length}; over 50 ms: ${frames.filter((f) => f.gap > 50).length}; longest ${Math.max(...frames.map((f) => f.gap)).toFixed(0)} ms; sum of the slow frames' extra ${slow.reduce((s, f) => s + f.gap - 16.7, 0).toFixed(0)} ms`);
  console.log('slow frames (s after the tap: gap / our work): ' + slow.slice(0, 30).map((f) => `${f.at.toFixed(1)}:${f.gap.toFixed(0)}/${f.work.toFixed(0)}`).join(' '));
  const byId = new Map(profile.nodes.map((node) => [node.id, node])), self = new Map(), total = new Map(), parent = new Map();
  for (const node of profile.nodes) for (const child of node.children || []) parent.set(child, node.id);
  const nameOf = (node) => `${node.callFrame.functionName || '(anon)'} ${node.callFrame.url.split('/').slice(-2).join('/')}:${node.callFrame.lineNumber + 1}`;
  profile.samples.forEach((id, i) => { const micros = profile.timeDeltas[i] || 0, seen = new Set(); self.set(nameOf(byId.get(id)), (self.get(nameOf(byId.get(id))) || 0) + micros);
    for (let at = id; at != null; at = parent.get(at)) { const name = nameOf(byId.get(at)); if (!seen.has(name)) { seen.add(name); total.set(name, (total.get(name) || 0) + micros); } } });
  const show = (title, table, skipIdle) => { console.log('== ' + title); [...table].filter(([name]) => !/^\((root|program|idle)\)/.test(name)).sort((a, b) => b[1] - a[1]).slice(0, 16).forEach(([name, micros]) => console.log('  ' + (micros / 1000).toFixed(0).padStart(6) + ' ms  ' + name)); };
  show('by own time', self); show('by total time', total);
  console.log(errs.length ? 'PAGE ERRORS ' + errs.slice(0, 2).join(' | ') : 'page errors: none');
} finally { await browser.close(); server.stop?.(); }
process.exit(0);
