// _jingleclear.mjs - a stock-car oval race finished in the real page with audio on, the audio
// calls logged. QUERY ('' or 'jingleclear=1'), SHOTS (dir for screenshots; 844x390 and 390x844).
// Logs per source: buffer length, start, stop; every gain-param call; then presses RESTART.
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const query = 'finishplace=1' + (process.env.QUERY ? '&' + process.env.QUERY : ''), shots = process.env.SHOTS ?? '';
const server = await startServer();
const browser = await launchBrowser();
const init = () => {
  const log = (window.__alog = []);
  window.__glide = 0.15;
  const t0 = performance.now(), now = () => +((performance.now() - (window.__mark ?? t0)) / 1000).toFixed(3);
  const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
  P.start = function (...a) {
    this.__id = log.filter((e) => e.k === 'start').length;
    log.push({ k: 'start', id: this.__id, len: this.buffer ? +this.buffer.duration.toFixed(2) : 0, at: now(), when: a[0] ?? 0 });
    return start.apply(this, a);
  };
  P.stop = function (...a) { log.push({ k: 'stop', id: this.__id, len: this.buffer ? +this.buffer.duration.toFixed(2) : 0, at: now(), when: +(a[0] ?? 0).toFixed(3), ctx: +this.context.currentTime.toFixed(3) }); return stop.apply(this, a); };
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...r) {
    if (this instanceof AudioBufferSourceNode && dest instanceof GainNode) this.__gain = dest;
    return connect.call(this, dest, ...r);
  };
  const startAgain = P.start;
  P.start = function (...a) { const r = startAgain.apply(this, a); if (this.__gain) log[log.findIndex((e) => e.k === 'start' && e.id === this.__id)].gainDb = +(20 * Math.log10(this.__gain.gain.value)).toFixed(2); return r; };
  const A = AudioParam.prototype;
  for (const name of ['setTargetAtTime', 'linearRampToValueAtTime']) {
    const orig = A[name];
    A[name] = function (...a) {
      const isBus = name === 'setTargetAtTime' && a[2] === window.__glide && (a[0] === 1 || Math.abs(a[0] - 0.32) < 0.001);
      if (isBus || (name === 'linearRampToValueAtTime' && a[0] === 0)) log.push({ k: isBus ? 'RACE-BUS' : 'ramp-to-0', stack: isBus ? new Error().stack.split('\n').slice(2, 5).map((l) => l.trim().replace(/http:\/\/localhost:\d+/, '')).join(' < ') : undefined, args: a.map((x) => +x.toFixed(3)), at: now() });
      return orig.apply(this, a);
    };
  }
};
const run = async (width, height, shotTag) => {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
    isMobile: width < 500, hasTouch: true })).newPage();
  await page.addInitScript(init);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.text().startsWith('DBG')) console.log(m.text()); });
  await gotoGame(page, `${server.url}/?touch=1&menu=1&guide=0&rules=0&${query}`);
  await page.mouse.click(width / 2, height / 2);
  await page.waitForTimeout(1500);
  await page.evaluate(async (isNatural) => {
    const game = window.__game, wait = (ms) => new Promise((done) => setTimeout(done, ms));
    game.launch('stock-car', 'hatch-rwd', { ai: 5, laps: 1 });
    for (let i = 0; i < 80 && !(game.flow && game.mode === 'session'); i++) await wait(250);
    await wait(3000);
    for (let i = 0; i < 160 && game.raceHeld; i++) await wait(250);
    await wait(1500);
    window.__alog.length = 0;
    window.__mark = performance.now();
    if (isNatural) {
      // a real finish: the player drives (autopilot); the mark is the moment the line is crossed
      const before = game.flow.flags.length;
      for (let i = 0; i < 6000 && game.flow.flags.length === before; i++) await wait(50);
      // (the log keeps the frames before this poll: the flag's sounds start in the flag's own frame)
      window.__mark = performance.now() - 50;
      return;
    }
    game.flow.flags.push(game.flow.t);   // (the crossing the HUD's flag sweep sounds for)
    await wait(100);
    game.flow.end();
    game.flowDoneAt = performance.now();
  }, !!process.env.NATURAL);
  await page.waitForFunction(() => window.__game.flowShown, null, { timeout: 20000 });
  const tShown = await page.evaluate(() => +((performance.now() - window.__mark) / 1000).toFixed(3));
  if (shotTag && shots) {
    // the podium shows first: RESULTS opens the table with the jingle's notes still to come
    // the table opens behind the podium (a tap, or 2.5 s): wait for it, then play the pulse of a
    // long jingle on it at once, sampled in the page (the timing as the code gives it)
    await page.waitForSelector('#menu .res .me', { timeout: 6000 });
    const beats = await page.evaluate(async () => {
      const wait = (ms) => new Promise((done) => setTimeout(done, ms));
      const pulse = await import('/src/menu/resultspulse.ts');
      const started = performance.now(), out = [];
      pulse.pulsePlayerRow([...document.querySelectorAll('#menu .res .me')], { event: 'finish-last', startedMs: started });
      let was = false;
      for (let i = 0; i < 330; i++) { const on = !!document.querySelector('#menu .res .me.beat'); if (on !== was) out.push((on ? 'on@' : 'off@') + ((performance.now() - started) / 1000).toFixed(2)); was = on; await wait(10); }
      return out;
    });
    console.log(shotTag, 'pulse on/off s from jingle start (finish-last)', JSON.stringify(beats));
    await page.evaluate(async () => {
      const pulse = await import('/src/menu/resultspulse.ts');
      pulse.pulsePlayerRow([...document.querySelectorAll('#menu .res .me')], { event: 'finish-last', startedMs: performance.now() });
    });
    const seen = await page.waitForSelector('#menu .res .me.beat', { timeout: 3000 }).then(() => true, () => false);
    if (seen) await page.screenshot({ path: `${shots}/${shotTag}-bright.png` });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${shots}/${shotTag}-after.png` });
    const classes = await page.evaluate(() => [...document.querySelectorAll('#menu .res .me')].map((e) => e.className));
    console.log(shotTag, 'sawBeat', seen, 'meClassesAfter', JSON.stringify(classes));
    await page.evaluate(() => { for (const c of document.querySelectorAll('#menu .res .me')) c.classList.add('beat'); });
    await page.screenshot({ path: `${shots}/${shotTag}-bright-forced.png` });
    await page.evaluate(() => { for (const c of document.querySelectorAll('#menu .res .me')) c.classList.remove('beat'); });
    await page.screenshot({ path: `${shots}/${shotTag}-normal.png` });
  }
  await page.waitForTimeout(5500);
  const before = await page.evaluate(() => window.__alog.slice());
  await page.evaluate(() => { window.__alog.length = 0; });
  await page.evaluate(() => { for (const b of document.querySelectorAll('#menu *')) if (/RESTART/.test(b.textContent) && b.children.length === 0) { b.click(); break; } });
  await page.waitForTimeout(2500);
  const after = await page.evaluate(() => ({ log: window.__alog.slice(), mode: window.__game.mode, shown: window.__game.flowShown }));
  console.log(`--- ${width}x${height} QUERY="${process.env.QUERY ?? ''}" results shown at +${tShown}s; errors: ${errors.join('|') || 'none'}`);
  const show = (log) => log.filter((e) => (e.k === 'start' || e.k === 'stop' ? e.len > 0.4 : true)).map((e) => JSON.stringify(e)).join('\n  ');
  console.log('BEFORE RESTART (from flag):\n  ' + show(before));
  console.log('AFTER RESTART:\n  ' + show(after.log), '\n  mode', after.mode, 'flowShown', after.shown);
  await page.context().close();
};
try {
  await run(844, 390, 'r844');
  if (process.env.BOTH) await run(390, 844, 'r390');
} finally { await browser.close(); server.stop(); }
