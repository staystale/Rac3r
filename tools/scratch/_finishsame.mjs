// _finishsame.mjs - the finish of each race type in the real page, audio on: the flag, the cheer
// (effective gain to the output: every gain node on its chain multiplied), the results table, the
// jingle (effective gain, delay after the table opens), the cheer's fade, the race bus, the YOU row's
// pulse. env: TYPES (comma list of the TYPES keys, default all), QUERY ('' or 'jingleclear=1').
// Prints one JSON line per type and a table. The finish is forced as _jingleclear.mjs does:
// a flag pushed, the flow ended (the highway pushes its own flag).
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const TYPES = {
  'rallycross-solo': ['knobhill', 'rally-4x4', { ai: 0, rx: true, laps: 1 }],
  'circuit-field': ['stock-car', 'hatch-rwd', { ai: 5, laps: 1 }],
  'circuit-nostands': ['castle-cum', 'hatch-rwd', { ai: 3, laps: 1 }],
  'autograss': ['grass-track', 'hatch-rwd', { ai: 3, laps: 1 }],
  'stadium-stands': ['naffcar', 'hatch-rwd', { ai: 3, laps: 1 }],
  'rallycross': ['knobhill', 'rally-4x4', { ai: 3, rx: true, laps: 1 }],
  'rally-stage': ['sweaty-lamb', 'rally-4x4', { ai: 3 }],
  'dakar-stage': ['dakar-1', 'rally-4x4', { ai: 3 }, 'dakar=1'],
  'hillclimb-spikes': ['spikes-peak', 'rally-4x4', { ai: 3 }],
  'hillclimb-shelsley': ['shelsley-squalls', 'rally-4x4', { ai: 3 }],
  'highway-race': ['highway', 'hatch-rwd', { ai: 3, traffic: 0, road: 'motorway' }],
  'highway-solo': ['highway', 'hatch-rwd', { ai: 0, traffic: 0, road: 'motorway', finish: 'km5' }],
};
const names = (process.env.TYPES ?? Object.keys(TYPES).join(',')).split(',');
const query = 'finishplace=1' + (process.env.QUERY ? '&' + process.env.QUERY : '');
// buffer length (s, 2 places) of the sounds to tell by
const wavSeconds = (name) => {
  const buf = readFileSync('assets/sound/sfx/' + name + '.wav');
  const rate = buf.readUInt32LE(24), blockAlign = buf.readUInt16LE(32);
  let at = 12;
  while (at < buf.length - 8) {
    const id = buf.toString('ascii', at, at + 4), size = buf.readUInt32LE(at + 4);
    if (id === 'data') return +(size / blockAlign / rate).toFixed(2);
    at += 8 + size + (size % 2);
  }
};
const kinds = {};
for (const name of ['flag', 'cheer-1', 'cheer-2', 'cheer-4', 'cheer-5', 'finish-1st', 'finish-2nd',
  'finish-3rd', 'finish-mid', 'finish-last']) (kinds[wavSeconds(name)] ??= []).push(name);
const server = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
const init = () => {
  window.__nodes = []; window.__log = [];
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    if (dest instanceof AudioNode && !this.__dst) this.__dst = dest;
    return connect.call(this, dest, ...rest);
  };
  const eff = (node) => {
    let at = node.__dst, prod = 1;
    while (at) { if (at instanceof GainNode) prod *= at.gain.value; at = at.__dst; }
    return +(20 * Math.log10(prod + 1e-9)).toFixed(2);
  };
  // the file's whole RMS and its loudest 3 s window's RMS (hop 0.1 s), dBFS, of the mono mix
  const levelsOf = (buffer) => {
    const rate = buffer.sampleRate, size = buffer.length, sums = new Float64Array(size + 1);
    const chans = Array.from({ length: buffer.numberOfChannels }, (_, ch) => buffer.getChannelData(ch));
    for (let i = 0; i < size; i++) {
      let mix = 0;
      for (const chan of chans) mix += chan[i];
      mix /= chans.length;
      sums[i + 1] = sums[i] + mix * mix;
    }
    const win = Math.round(3 * rate), hop = Math.round(0.1 * rate);
    let top = 0;
    for (let at = 0; at + win <= size; at += hop) top = Math.max(top, (sums[at + win] - sums[at]) / win);
    const db = (power) => +(10 * Math.log10(power + 1e-12)).toFixed(2);
    return { wholeDb: db(sums[size] / size), bodyDb: db(top) };
  };
  const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
  P.start = function (...a) {
    const dur = this.buffer ? +this.buffer.duration.toFixed(2) : 0;
    if (!this.loop && dur > 0.4) {
      const entry = { k: 'start', dur, at: performance.now(), db: eff(this) };
      if (dur > 7.9 && dur < 10.1) Object.assign(entry, levelsOf(this.buffer));
      window.__log.push(entry);
    }
    return start.apply(this, a);
  };
  P.stop = function (...a) {
    const dur = this.buffer ? +this.buffer.duration.toFixed(2) : 0;
    if (!this.loop && dur > 0.4) window.__log.push({ k: 'stop', dur, at: performance.now() });
    return stop.apply(this, a);
  };
  const A = AudioParam.prototype, target = A.setTargetAtTime;
  A.setTargetAtTime = function (...a) {
    if (Math.abs(a[0] - 0.32) < 0.001) window.__log.push({ k: 'bus', to: a[0], at: performance.now() });
    return target.apply(this, a);
  };
};
const results = [];
for (const name of names) {
  const [level, car, opts, extra] = TYPES[name];
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true,
    hasTouch: true })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(init);
  await gotoGame(page, `${server.url}/?touch=1&menu=1&guide=0&rules=0&${query}${extra ? '&' + extra : ''}`);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(1500);
  const out = await page.evaluate(async ([levelId, carId, launchOpts]) => {
    const game = window.__game, wait = (ms) => new Promise((done) => setTimeout(done, ms));
    game.launch(levelId, carId, launchOpts);
    for (let i = 0; i < 240 && !(game.flow && game.mode === 'session'); i++) await wait(250);
    await wait(3000);
    for (let i = 0; i < 160 && game.raceHeld; i++) await wait(250);
    await wait(2000);
    const beats = [];
    new MutationObserver((list) => {
      for (const rec of list) if (rec.target.classList?.contains('beat')
        && !(rec.oldValue ?? '').includes('beat')) beats.push(performance.now());
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'],
      attributeOldValue: true });
    let tableAt = null;
    new MutationObserver(() => {
      if (tableAt === null && document.querySelector('#menu .res .me')) tableAt = performance.now();
    }).observe(document.body, { subtree: true, childList: true });
    window.__log.length = 0;
    const tForce = performance.now();
    if (!game.flow.highway) game.flow.flags.push(game.flow.t);
    await wait(100);
    game.flow.end();
    game.flowDoneAt = performance.now();
    for (let i = 0; i < 200 && !game.flowShown; i++) await wait(100);
    for (let i = 0; i < 100 && tableAt === null; i++) await wait(100);
    await wait(4500);
    return { tForce, tableAt, beats, log: window.__log.slice(), place: game.flow.myPlace,
      stage: !!game.flow.stage, highway: !!game.flow.highway, rows: game.flow.results?.length };
  }, [level, car, opts]);
  const kind = (dur) => (kinds[dur] ?? ['?' + dur]).join('|');
  // (cheer-1 and cheer-2 are both 10 s: told by their whole-file RMS, -21.5 and -23.0 dBFS)
  const nameOf = (e) => (e.wholeDb !== undefined && e.dur === 10 ? (Math.abs(e.wholeDb + 21.5) < Math.abs(e.wholeDb + 23)
    ? 'cheer-1' : 'cheer-2') : kind(e.dur));
  const starts = out.log.filter((e) => e.k === 'start').map((e) => ({ ...e, name: nameOf(e) }));
  const flags = starts.filter((e) => e.name === 'flag'), cheer = starts.find((e) => /^cheer/.test(e.name)),
    jingle = starts.find((e) => /^finish/.test(e.name));
  const cheerStop = out.log.find((e) => e.k === 'stop' && /^cheer/.test(kind(e.dur)));
  const bus = out.log.find((e) => e.k === 'bus' && jingle && e.at >= jingle.at - 50);
  const rel = (at) => (at == null ? null : +((at - out.tForce) / 1000).toFixed(2));
  const row = { type: name, level, isStage: out.stage, place: out.place, rows: out.rows, flagDb: flags.length ? Math.max(...flags.map((e) => e.db)) : null,
    flagAtS: flags.length ? rel(flags[0].at) : null, cheer: cheer?.name ?? null, cheerDb: cheer?.db ?? null, cheerBodyDb: cheer ? +(cheer.db + cheer.bodyDb).toFixed(1) : null, cheerAtS: rel(cheer?.at),
    tableAtS: rel(out.tableAt), jingle: jingle?.name ?? null, jingleDb: jingle?.db ?? null, jingleAtS: rel(jingle?.at),
    jingleLagAfterTableS: jingle && out.tableAt ? +((jingle.at - out.tableAt) / 1000).toFixed(2) : null,
    cheerStopAtS: rel(cheerStop?.at), busAtS: rel(bus?.at), pulses: out.beats.length,
    firstPulseAfterJingleS: jingle && out.beats.length ? +((out.beats[0] - jingle.at) / 1000).toFixed(2) : null,
    errors: errors.length ? errors.join('|') : 'none' };
  results.push(row);
  console.log(JSON.stringify(row));
  await page.context().close();
}
console.log('type | flag dB | cheer file | cheer dB | cheer body+eff dB | jingle | jingle dB | table s | jingle lag s | cheer stop s | bus | pulses');
for (const r of results) console.log([r.type, r.flagDb, r.cheer, r.cheerDb, r.cheerBodyDb, r.jingle, r.jingleDb, r.tableAtS,
  r.jingleLagAfterTableS, r.cheerStopAtS, r.busAtS, r.pulses].join(' | '));
await browser.close(); server.stop();
