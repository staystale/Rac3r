// aiengcheck.mjs - THE OTHER CARS' ENGINES AND THE DISTANCE LAW, MEASURED (?aiengines, ?sounddist;
// CLAUDE.md rules 10 and 11).
//  (1) the numbers, in node: gainAt's near / half / silent distance for each sound, the Doppler
//      factors of a pass at +50 and +150 km/h, rpmFromSpeed, isEngineDead; fails on a wrong one
//  (2) the cost, in the real game (a browser): for the voice cap N = 4, 6, 8, 10 on a 20-car grid
//      and a busy highway - the JS update ms a frame (audio.aiEngines), the voices / sources /
//      nodes alive, the frame time - and an OfflineAudioContext render's ms per second of audio
//      with that many voices, as the audio thread's proxy
//   CHECK_PORT=8091 node tools/aiengcheck.mjs [--no-browser]
import { gainAt, loudnessFor, crashDb, scrapeDb, SIREN_DB, CROWD_DB, CROWD_NEAR_M }
  from '../src/audiodistance.ts';
import { dopplerFactor, rpmFromSpeed, isEngineDead, AI_ENGINE_DB, AI_ENGINE_REACH_M }
  from '../src/audioaiengines.ts';
import { makeCar } from '../src/vehicle.ts';

let bad = 0;
const ok = (cond, text) => { if (!cond) bad++; console.log((cond ? 'ok   ' : 'FAIL ') + text); };

/** The distance where gain first falls to <= level (0.5 m steps). */
function whereGain(db, level, nearM) {
  for (let dist = 0; dist < 2000; dist += 0.5) if (gainAt(dist, db, nearM).gain <= level) return dist;
  return Infinity;
}

console.log('(1) the distance law (gainAt)');
const SOUNDS = [['light tap', crashDb(1.5)], ['medium crash', crashDb(8)], ['heavy crash', crashDb(16)],
  ['scrape 3 m/s', scrapeDb(3)], ['scrape 30 m/s', scrapeDb(30)], ['siren', SIREN_DB],
  ['AI engine (65 m)', AI_ENGINE_DB], ['rally crowd (near 20)', CROWD_DB, CROWD_NEAR_M]];
console.log('sound'.padEnd(24) + 'dB'.padStart(6) + ' reach m  full to  half at  10 %   silent');
for (const [name, db, nearM] of SOUNDS) {
  const reach = 20 * 10 ** (db / 20), near = nearM ?? reach / 10;
  console.log(name.padEnd(24) + db.toFixed(1).padStart(6) + reach.toFixed(0).padStart(8)
    + near.toFixed(1).padStart(9) + whereGain(db, 0.5, nearM).toFixed(1).padStart(9)
    + whereGain(db, 0.1, nearM).toFixed(0).padStart(7) + whereGain(db, 0, nearM).toFixed(0).padStart(8));
}
ok(gainAt(0, 12).gain === 1 && gainAt(1e9, 12).gain === 0 && gainAt(NaN, 12).gain === 0,
  'full at 0 m, zero far off and for a bad distance');
ok(Math.abs(AI_ENGINE_DB - loudnessFor(AI_ENGINE_REACH_M)) < 1e-9 && AI_ENGINE_REACH_M === 65,
  `the AI engines' loudness is the 65 m reach (${AI_ENGINE_DB.toFixed(2)} dB)`);
ok(Math.abs(gainAt(6.4, AI_ENGINE_DB).gain - 1) < 1e-9 && gainAt(65, AI_ENGINE_DB).gain === 0,
  'AI engines: full to 6.5 m, silent at 65 m');
let monotone = true, last = 1;
for (let dist = 0; dist < 100; dist += 0.25) {
  const gain = gainAt(dist, AI_ENGINE_DB).gain;
  if (gain > last + 1e-12) monotone = false;
  last = gain;
}
ok(monotone, 'the gain only falls with distance (no step up)');
ok(gainAt(20, 6, 20).gain === 1 && gainAt(45, 6, 20).gain === 0, 'a crowd: full to its near 20 m, none past 40 m');
ok(gainAt(100, 22).cutoffHz < gainAt(10, 22).cutoffHz && gainAt(0, 22).cutoffHz === 4200,
  'duller with distance: 4200 Hz beside you');

console.log('\n(2) Doppler (c = 343 m/s), you at 100 km/h');
const kmh = 1 / 3.6;
for (const [name, ai, wantApproach, wantRecede] of [['AI +50 km/h', 150, 1.046, 0.964],
  ['AI +150 km/h', 250, 1.152, 0.899]]) {
  const you = 100 * kmh, source = ai * kmh;
  const approach = dopplerFactor(source, -you), recede = dopplerFactor(-source, you);
  console.log(`${name}: approaching x${approach.toFixed(3)}, receding x${recede.toFixed(3)}`);
  ok(Math.abs(approach - wantApproach) < 0.002 && Math.abs(recede - wantRecede) < 0.002, `${name} as planned`);
}
ok(dopplerFactor(300, 0) === 1.25 && dopplerFactor(-300, 0) >= 0.8, 'clamped to 0.8 .. 1.25');

console.log('\n(3) revs from speed for a carried traffic car, and a dead engine');
for (const id of ['hatch-fwd', 'muscle-rwd']) {
  const { spec } = makeCar(id);
  let prevGear = 1, steady = true, inRange = true;
  for (let speed = 0; speed <= 45; speed += 0.5) {
    const { rpm, gear } = rpmFromSpeed(spec, speed);
    if (gear < prevGear) steady = false;
    if (rpm < spec.idleRpm - 1 || rpm > spec.redline + 1) inRange = false;
    prevGear = gear;
  }
  const at30 = rpmFromSpeed(spec, 30);
  ok(steady && inRange, `${id}: gear never drops as speed rises, rpm idle..redline (30 m/s: gear ${at30.gear}, ${Math.round(at30.rpm)} rpm)`);
}
const stub = { partLost: '', wreck: null };
ok(!isEngineDead(stub) && isEngineDead({ partLost: 'bonnet:0,engine:0' }) && isEngineDead({ wreck: { power: 0 } })
  && !isEngineDead({ wreck: { power: 0.6 } }), 'dead engine: thrown engine or power gone');

if (process.argv.includes('--no-browser')) process.exit(bad ? 1 : 0);

console.log('\n(4) the cost in the game and offline');
const { startServer, launchBrowser, gotoGame } = await import('./lib/browser.mjs');
const CAPS = [4, 6, 8, 10];
const SCENES = [
  { name: 'grid, 20 cars (a fresh launch for each N)', level: 'thruston', opts: { ai: 19 }, query: '',
    settleMs: 1200, fresh: true, windowMs: 4000 },
  { name: 'race, 20 cars, autopilot', level: 'thruston', opts: { ai: 19 }, query: '&autopilot=1', settleMs: 14000 },
  { name: 'busy highway', level: 'highway', opts: { ai: 3, traffic: 1.5 }, query: '&autopilot=1', settleMs: 6000 },
];
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  for (const scene of SCENES) {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&aiengines=1&sounddist=1${scene.query}`);
    await page.mouse.click(400, 200);
    const launch = () => page.evaluate(async ([level, opts, wait]) => {
      window.__game.launch(level, 'hatch-rwd', opts);
      await new Promise((done) => setTimeout(done, wait));
    }, [scene.level, scene.opts, scene.settleMs]);
    if (!scene.fresh) await launch();
    console.log(`\n${scene.name}`);
    console.log('N    voices(max) sources(max) nodes(max)  update ms mean / p95 / max   frame ms p95  frames>33ms');
    for (const cap of CAPS) {
      if (scene.fresh) await launch();
      const row = await page.evaluate(async ([count, windowMs]) => {
        const engines = await import('/src/audioaiengines.ts');
        engines.setAiEngineVoices(count);
        const audio = window.__game.audio, orig = audio.aiEngines.bind(audio);
        const took = [], frames = [];
        let voices = 0, sources = 0, nodes = 0, last = performance.now();
        audio.aiEngines = (frame) => {
          const t0 = performance.now();
          orig(frame);
          took.push(performance.now() - t0);
          const dbg = audio.aiEngineLevels;
          voices = Math.max(voices, dbg.voices.length); sources = Math.max(sources, dbg.sources);
          nodes = Math.max(nodes, dbg.nodes);
        };
        const tick = () => { const now = performance.now(); frames.push(now - last); last = now; if (window.__rafOn) requestAnimationFrame(tick); };
        window.__rafOn = true; requestAnimationFrame(tick);
        await new Promise((done) => setTimeout(done, windowMs));
        window.__rafOn = false; audio.aiEngines = orig;
        const sorted = (list) => list.slice().sort((one, two) => one - two);
        const pct = (list, share) => sorted(list)[Math.floor(list.length * share)] ?? 0;
        return { voices, sources, nodes, n: took.length,
          mean: took.reduce((sum, val) => sum + val, 0) / Math.max(1, took.length), p95: pct(took, 0.95),
          max: Math.max(0, ...took), frameP95: pct(frames.slice(5), 0.95),
          long: frames.filter((val) => val > 33).length };
      }, [cap, scene.windowMs || 7000]);
      console.log(String(cap).padEnd(5) + `${row.voices}`.padStart(9) + `${row.sources}`.padStart(12) + `${row.nodes}`.padStart(12)
        + `${row.mean.toFixed(3)} / ${row.p95.toFixed(3)} / ${row.max.toFixed(2)}`.padStart(30)
        + row.frameP95.toFixed(1).padStart(14) + String(row.long).padStart(12));
    }
    if (errs.length) { bad++; console.log('PAGE ERRORS', errs.join(' | ')); }
    await page.context().close();
  }
  // the audio thread's proxy: an offline render of K engine voices for 10 s
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&aiengines=1`);
  const render = await page.evaluate(async () => {
    const samples = await import('/src/audiosamples.ts');
    const man = await (await fetch('assets/sound/manifest.json')).json();
    const result = {};
    for (const count of [0, 4, 6, 8, 10]) {
      let best = Infinity;
      for (let rep = 0; rep < 3; rep++) {
        const RATE = 48000, SECONDS = 10;
        const ctx = new OfflineAudioContext(1, RATE * SECONDS, RATE);
        const bank = await samples.loadBank(ctx, man, 'i4', 'M', 'assets/sound/');
        const voices = [];
        for (let i = 0; i < count; i++) {
          const tone = ctx.createBiquadFilter(), fade = ctx.createGain();
          tone.type = 'lowpass'; tone.frequency.value = 3000; fade.gain.value = 0.3;
          tone.connect(fade); fade.connect(ctx.destination);
          voices.push(samples.createSampleVoice(ctx, tone, bank, { rate: 1, shelfDb: 0 }));
        }
        for (let frame = 0; frame < 60 * SECONDS; frame++) {
          const now = frame / 60;
          voices.forEach((voice, i) => voice.update({ rpm: 1500 + 3500 * (0.5 + 0.5 * Math.sin(now * 0.9 + i)),
            throttle: 0.5 + 0.5 * Math.sin(now * 1.3 + i), boost: 0, gear: 2, pitch: 1 + 0.1 * Math.sin(now + i) }, now));
        }
        const t0 = performance.now();
        await ctx.startRendering();
        best = Math.min(best, performance.now() - t0);
      }
      result[count] = best / 10;
    }
    return result;
  });
  console.log('\noffline render (48 kHz mono, i4 voices, 3 runs, the best): ms of render per second of audio');
  for (const [count, ms] of Object.entries(render)) {
    console.log(`${count} voices: ${ms.toFixed(2)} ms/s` + (count === '0' ? '' : `  (+${(ms - render[0]).toFixed(2)} over none)`));
  }
  await page.context().close();
} finally { await browser.close(); srv.stop(); }
process.exit(bad ? 1 : 0);
