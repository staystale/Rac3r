// newsoundcheck.mjs - ?newsound and ?soundtest=1: (1) the game, the game with ?newsound=1 and the
// test page load at 844x390 and 390x844 with no page errors (photos of the test page into argv[2]);
// (2) 20 s of driving with ?newsound=1: the voice's playbackRate against rpm, no NaN into any
// AudioParam, the AudioBufferSourceNodes alive stay flat; (3) the test page's one-shots spammed:
// the sources return to the loops; (4) the frame time with and without, back to back.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const OUT = process.argv[2];
if (OUT) mkdirSync(OUT, { recursive: true });
const DRIVE_S = Number(process.env.DRIVE_S || 20);
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) bad++; };

// every AudioParam call is checked for a NaN / Infinity
const NAN_TRAP = () => {
  const trap = { calls: 0, bad: 0, last: '' };
  for (const name of ['setValueAtTime', 'setTargetAtTime', 'linearRampToValueAtTime',
    'exponentialRampToValueAtTime']) {
    const orig = AudioParam.prototype[name];
    AudioParam.prototype[name] = function (...args) {
      trap.calls++;
      if (args.some((arg) => typeof arg === 'number' && !Number.isFinite(arg))) {
        trap.bad++; trap.last = name + '(' + args.join(',') + ')';
      }
      return orig.apply(this, args);
    };
  }
  window.__trap = trap;
};

/** @returns {Promise<import('playwright').Page>} a phone page */
async function phone(width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.errs = [];
  page.on('pageerror', (err) => page.errs.push(err.message));
  page.on('console', (msg) => { if (msg.type() === 'error') page.errs.push(msg.text()); });
  await page.addInitScript(NAN_TRAP);
  return page;
}

// (1) loads
for (const [width, height] of [[844, 390], [390, 844]]) {
  for (const query of ['?touch=1&menu=1&guide=0', '?touch=1&menu=1&guide=0&newsound=1',
    '?touch=1&menu=1&guide=0&soundtest=1']) {
    const page = await phone(width, height);
    await gotoGame(page, srv.url + '/' + query);
    await page.waitForTimeout(1500);
    if (query.includes('soundtest')) {
      await page.locator('button', { hasText: 'SOUND ON' }).tap();
      await page.waitForFunction(() => /ready/.test(window.__soundPage.status.textContent), null,
        { timeout: 20000 });
      const small = await page.evaluate(() => [...document.querySelectorAll('div[style*="99999"] button')]
        .filter((btn) => btn.getBoundingClientRect().height < 44).length);
      ok(small === 0, `${width}x${height} test page: every button >= 44 px high`);
      if (OUT) await page.screenshot({ path: `${OUT}/soundtest-${width}x${height}.png` });
    }
    ok(page.errs.length === 0, `${width}x${height} ${query}: no page errors ${page.errs.join(' | ')}`);
    await page.context().close();
  }
}

// (3) the test page's one-shots spammed
{
  const page = await phone(844, 390);
  await gotoGame(page, srv.url + '/?touch=1&menu=1&guide=0&soundtest=1');
  await page.locator('button', { hasText: 'SOUND ON' }).tap();
  await page.waitForFunction(() => /ready/.test(window.__soundPage.status.textContent), null,
    { timeout: 20000 });
  await page.evaluate(() => {
    const test = window.__soundPage;
    test.rpm = 3000; test.throttleTarget = 1;
    for (let n = 0; n < 60; n++) {
      test.voice.oneShot(['gear', 'blowoff', 'pops'][n % 3], test.ctx.currentTime + n * 0.02);
    }
  });
  const peak = await page.evaluate(() => window.__soundPage.voice.sources());
  await page.waitForTimeout(4000);
  const after = await page.evaluate(() => window.__soundPage.voice.sources());
  console.log(`test page sources: ${peak} just after 60 one-shots, ${after} 4 s later`);
  ok(after <= 5, 'the one-shots end and are freed (<= 5 sources = 4 loops + 1)');
  const trap = await page.evaluate(() => window.__trap);
  ok(trap.bad === 0, `test page: ${trap.calls} AudioParam calls, ${trap.bad} not finite`);
  await page.context().close();
}

// (2) and (4): the driving, with and without
/**
 * Drives 20 s on autopilot and samples.
 * @param {string} extra the switches
 * @returns {Promise<object>} the numbers
 */
async function drive(extra) {
  const page = await phone(844, 390);
  await gotoGame(page, srv.url + '/?touch=1&menu=0&guide=0&autopilot=1&level=thruston&car=hatch-fwd'
    + extra);
  // (the no-menu start waits for a tap)
  await page.touchscreen.tap(422, 195);
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const audio = window.__game.audio, orig = audio.update.bind(audio);
    window.__upd = { n: 0, ms: 0, max: 0 };
    audio.update = (car) => {
      const t0 = performance.now();
      orig(car);
      const took = performance.now() - t0;
      window.__upd.n++; window.__upd.ms += took; window.__upd.max = Math.max(window.__upd.max, took);
    };
    window.__frames = [];
    let last = performance.now();
    const tick = () => { const now = performance.now(); window.__frames.push(now - last); last = now; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  const samples = [];
  for (let n = 0; n < DRIVE_S * 2; n++) {
    await page.waitForTimeout(500);
    samples.push(await page.evaluate(() => {
      const car = window.__game.car, ns = window.__game.audio.newSound;
      return { rpm: car.rpm, gear: car.gear, speed: Math.hypot(car.vx, car.vy), boost: car.boost,
        thr: car.throttleUsed, backfires: car.backfires || 0, ns };
    }));
  }
  const result = await page.evaluate(() => {
    const frames = window.__frames.slice(30).sort((one, two) => one - two);
    return { trap: window.__trap, upd: window.__upd, ctx: window.__game.audio.state,
      frame: { n: frames.length, median: frames[Math.floor(frames.length / 2)],
        p95: frames[Math.floor(frames.length * 0.95)],
        mean: frames.reduce((sum, val) => sum + val, 0) / frames.length } };
  });
  const errs = page.errs;
  await page.context().close();
  return { samples, errs, ...result };
}
const off1 = await drive('');
const on1 = await drive('&newsound=1');
const off2 = await drive('');
const on2 = await drive('&newsound=1');

console.log('\n20 s drive with ?newsound=1 (every 0.5 s: rpm, gear, speed m/s, thr, family, sources, loops [load,point,rate]):');
let maxSources = 0, minSources = 99, tracked = 0, withVoice = 0;
for (const sample of on1.samples) {
  const ns = sample.ns;
  if (ns) {
    withVoice++;
    maxSources = Math.max(maxSources, ns.sources); minSources = Math.min(minSources, ns.sources);
    for (const [, point, rate] of ns.rates) {
      if (Math.abs(rate - sample.rpm / ns.points[point]) < 0.15 * rate + 0.05) tracked++;
    }
  }
}
for (const sample of on1.samples.filter((_, idx) => idx % 2 === 0)) {
  const ns = sample.ns;
  console.log(String(Math.round(sample.rpm)).padStart(6), String(sample.gear).padStart(3),
    sample.speed.toFixed(1).padStart(6), (sample.thr ?? 0).toFixed(2), ns ? ns.family : '-',
    ns ? String(ns.sources).padStart(3) : '', ns ? ns.rates.map(([l, p, r]) =>
      `${l}${p}:${r.toFixed(2)}`).join(' ') : '');
}
ok(withVoice > on1.samples.length * 0.8, `the baked voice played in ${withVoice} of ${on1.samples.length} samples`);
const totalRates = on1.samples.reduce((sum, smp) => sum + (smp.ns ? smp.ns.rates.length : 0), 0);
ok(tracked >= totalRates * 0.9, `playbackRate tracks rpm / pointRpm in ${tracked} of ${totalRates} loop readings (15% for the smoothing)`);
console.log(`sources alive: min ${minSources}, max ${maxSources}`);
ok(maxSources <= 8, 'sources stay flat (<= 8: 4 loops + whistle + a few fading one-shots)');
ok(on1.trap.bad === 0 && on2.trap.bad === 0, `no NaN into any AudioParam (${on1.trap.calls} calls this run)`);
ok(on1.errs.length === 0 && off1.errs.length === 0, 'no page errors in the drives ' + on1.errs.join('|'));
console.log(`audio.update calls: off ${(off1.upd.ms / off1.upd.n).toFixed(3)} ms avg (max ${off1.upd.max.toFixed(2)}), on ${(on1.upd.ms / on1.upd.n).toFixed(3)} ms avg (max ${on1.upd.max.toFixed(2)})`);
const show = (name, run) => console.log(`${name}: frames ${run.frame.n}, median ${run.frame.median.toFixed(2)} ms, p95 ${run.frame.p95.toFixed(2)}, mean ${run.frame.mean.toFixed(2)}`);
show('frame OFF run1', off1); show('frame ON  run1', on1); show('frame OFF run2', off2); show('frame ON  run2', on2);
await browser.close();
srv.stop();
console.log(bad ? bad + ' FAILED' : 'all ok');
process.exitCode = bad ? 1 : 0;
