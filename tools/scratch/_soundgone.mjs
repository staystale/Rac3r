// _soundgone.mjs - ?soundgone node logs: each scenario, nodes with their effective gain over time.
//   CHECK_PORT=8093 timeout 600 node tools/scratch/_soundgone.mjs "" | "&soundgone=1"
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const extra = process.argv[2] || '', only = process.argv[3] || '1236542';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push('pageerror ' + err.message));
  await page.addInitScript(() => {
    window.__nodes = [];
    const conn = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest) {
      if (dest instanceof AudioNode && !this.__dst) this.__dst = dest;
      return conn.apply(this, arguments);
    };
    const proto = AudioBufferSourceNode.prototype, start = proto.start, stop = proto.stop;
    proto.start = function (when) {
      const ctx = this.context;
      const frames = (new Error().stack || '').split('\n').slice(2, 4)
        .map((line) => line.replace(/.*\/src\//, '').replace(/\)$/, '').trim()).join(' < ');
      const rec = { id: window.__nodes.length, a0: ctx.currentTime, when: when || 0, src: this,
        dur: this.buffer ? this.buffer.duration : 0, loop: this.loop, at: frames, stops: [] };
      window.__nodes.push(rec);
      this.__rec = rec;
      return start.apply(this, arguments);
    };
    proto.stop = function (when) {
      if (this.__rec) this.__rec.stops.push(+(this.context.currentTime).toFixed(3));
      return stop.apply(this, arguments);
    };
  });
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=${only === "7" ? 1 : 0}&rules=0&pitstops=1${extra}`);
  await page.mouse.click(400, 200);
  const log = await page.evaluate(async (only) => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const game = window.__game, audio = game.audio, log = [];
    const crashq = await import('/src/crashqueue.ts');
    const sfxmod = await import('/src/audiosfx.ts');
    const eff = (rec) => {
      let gain = rec.src.__dst, prod = 1;
      while (gain instanceof GainNode) { prod *= gain.gain.value; gain = gain.__dst; }
      return prod;
    };
    const launch = async (level, car, opts) => {
      game.launch(level, car, opts);
      await wait(8000);
      crashq.noteCrash({ car: game.car, size: 2, kind: null, isWheelHit: false });
      await wait(2500);
    };
    // samples the effective gain of the nodes from `from` on, over ms, every 25 ms
    const watch = async (title, from, filter, offsetsMs, ms, act) => {
      const t0 = audio.ctx.currentTime, samples = [];
      let acted = false;
      for (let t = 0; t <= ms; t += 25) {
        if (!acted && t >= offsetsMs) { acted = true; act(); log.push(`-- ${title}: action at +${t} ms`); }
        samples.push({ t, v: window.__nodes.slice(from).filter(filter).map((rec) => +eff(rec).toFixed(4)) });
        await wait(25);
      }
      const recs = window.__nodes.slice(from).filter(filter);
      for (const [index, rec] of recs.entries()) {
        const pick = [0, 100, 150, 175, 200, 250, 300, 400, 600].filter((tt) => tt <= ms)
          .map((tt) => { const row = samples.find((one) => one.t === tt); return row ? `${tt}:${row.v[index]}` : ''; }).join(' ');
        log.push(`   #${rec.id} ${rec.at.split(' < ')[0]} dur=${rec.dur.toFixed(2)}${rec.loop ? ' LOOP' : ''} stops=[${rec.stops.map((one) => +(one - t0).toFixed(2))}] eff ${pick}`);
      }
    };
    const heard = (rec) => /audiocrash|audioliquid|audiosfx/.test(rec.at);
    const crashSet = (car, striker) => {
      crashq.noteCrash({ car, size: 20, kind: null, isWheelHit: false, striker });
      crashq.noteLayer({ material: 'glass', size: 12, at: car, striker: striker || car });
      crashq.noteLayer({ material: 'roll', size: 12, at: car, striker: striker || car });
    };
    let from = 0;
    if (only.includes('1')) {
      await launch('thruston', 'hatch-rwd', { ai: 3 });
      log.push('== 1 own heavy crash, RESET + teleport 60 m away at +200 ms');
      from = window.__nodes.length;
      crashSet(game.car);
      await watch('reset', from, heard, 200, 800, () => { game.reset(); game.car.x += 60; });
      await wait(3000);
    }
    if (only.includes('6')) {
    if (!game.car) await launch('thruston', 'hatch-rwd', { ai: 3 });
    // 6. a train and a cow, then the player drives away 100 m
    log.push('== 6 train + cow at 20 m, the player moves 100 m away at +200 ms (no reset)');
    from = window.__nodes.length;
    const spot = { x: game.car.x + 20, y: game.car.y };
    sfxmod.sfx('train', { variant: 0, distM: 20, place: spot });
    sfxmod.sfx('cow', { variant: 0, distM: 20, place: spot });
    await watch('away', from, heard, 200, 800, () => { game.car.x += 100; });
    await wait(1000);
    }
    if (only.includes('3')) {
    await launch('thruston', 'hatch-rwd', { ai: 3 });
    log.push('== 3 AI car crash 15 m off, field replaced at +200 ms');
    const ai = game.ai[0];
    ai.car.x = game.car.x + 15; ai.car.y = game.car.y;
    from = window.__nodes.length;
    crashSet(ai.car);
    await watch('field', from, heard, 200, 800, () => { game.ai = []; });
    }
    if (only.includes('5')) {
      await launch('thruston', 'hatch-rwd', { ai: 3 });
      log.push('== 5 crash player+AI car 3 m apart (AI car noted), the AI removed at +200 ms');
      const ai2 = game.ai[0];
      ai2.car.x = game.car.x + 3; ai2.car.y = game.car.y;
      from = window.__nodes.length;
      crashSet(ai2.car);
      await watch('partner', from, heard, 200, 800, () => { game.ai = []; });
    }
    if (only.includes('2')) {
      await wait(3000);
      log.push('== 2 own heavy crash + thunder, RESTART at +200 ms');
      from = window.__nodes.length;
      crashSet(game.car);
      sfxmod.sfx('thunder', {});
      await watch('restart', from, heard, 200, 800, () => { game.restart(); });
    }
    if (only.includes('4')) {
      await launch('highway', 'hatch-rwd', { ai: 0, traffic: 1.5 });
      const sample = (label) => {
        const voices = audio.aiEngineLevels.voices;
        return `${label}: engines=${voices.length} leaving=${voices.filter((one) => one.leaving).length}`
          + ` idling(parked, not leaving)=${voices.filter((one) => one.parked && !one.leaving).length}`;
      };
      log.push('== 4 highway traffic, clearAround 120 m parks the cars');
      log.push(sample('before'));
      const gone = game.traffic.clearAround(game.car.x, game.car.y, 120, false);
      log.push('clearAround parked ' + gone);
      for (const ms of [100, 200, 300, 1500]) { await wait(ms === 100 ? 100 : ms - (ms === 200 ? 100 : ms === 300 ? 200 : 300)); log.push(sample('+' + ms + ' ms')); }
    }
    if (only.includes('8')) {
      await launch('highway', 'hatch-rwd', { ai: 0, traffic: 1.5 });
      const car = game.car, dist = (one) => Math.hypot(one.car.x - car.x, one.car.y - car.y);
      const near = game.traffic.list.filter((slot) => !slot.parked && dist(slot) < 30)
        .sort((one, two) => dist(one) - dist(two))[0];
      const mine = near.car;
      log.push('== 8 one traffic car 4..30 m away parked (slot.parked = true, car kept), at +0');
      near.parked = true;
      game.traffic.clearAround(1e9, 1e9, 1);
      for (let k = 0; k < 8; k++) {
        await wait(150);
        const voices = audio.aiEngineLevels.voices;
        log.push(`+${(k + 1) * 150} ms engines=${voices.length} leaving=${voices.filter((one) => one.leaving).length}`
          + ` idling-parked=${voices.filter((one) => one.parked && !one.leaving).length}`);
      }
    }
    if (only.includes('7')) {
      await launch('brands-snatch', 'track-rwd', { ai: 3, laps: 5, pits: true });
      while (game.raceHeld) await wait(200);
      await wait(7000);
      log.push('raceHeld ' + game.raceHeld + ' phase fuel ' + game.car.fuelL);
      const pits = await import('/src/game/pitstop.ts');
      const geo = await import('/src/world/venuegeo.ts');
      const lane = game.level.pits;
      const mid = geo.pointAlong(lane.pts, geo.lineLength(lane.pts) * 0.15);
      const ahead = geo.pointAlong(lane.pts, geo.lineLength(lane.pts) * 0.15 + 1);
      Object.assign(game.car, { x: mid.x, y: mid.y, heading: Math.atan2(ahead.y - mid.y, ahead.x - mid.x),
        vx: 0, vy: 0, yawRate: 0 });
      game.car._p = null;
      await wait(2000);
      const box = pits.myBox();
      log.push('pits level ' + !!game.level.pits + ' pitsOn ' + pits.pitsOn() + ' box ' + !!box);
      if (!box) { log.push('no pit box: scenario 7 skipped'); return log; }
      Object.assign(game.car, { x: box.x, y: box.y, heading: box.heading, vx: 0, vy: 0, yawRate: 0 });
      game.car._p = null;
      game.car.fuelL = 5;
      await wait(1500);
      from = window.__nodes.length;
      log.push('pitParked ' + game.pitParked + ' box ' + JSON.stringify({ x: game.car.x - box.x, y: game.car.y - box.y }));
      pits.pitChosen({ tyre: null, repair: false, fuel: 'full' });
      await wait(2500);
      log.push('== 7 refuel running, RESTART at +200 ms; nodes since pitChosen: ' + (window.__nodes.length - from));
      await watch('fuel', from, (rec) => /audiosfx/.test(rec.at), 200, 800, () => { game.restart(); });
    }
    return log;
  }, only);
  console.log(log.join('\n'));
  if (errs.length) console.log('ERRORS', errs.join('\n'));
} finally { await browser.close(); srv.stop(); }
