// fj-laid.mjs - THE LAID PASSES' SPREAD WITH ?gateblind (worker FJ; from es-laid.mjs: the same measure, the laid lean now the
// driver's linevary lean plus its run from gate to gate, ai/gateBlind.ts gateLeanOf, as game/stagetracks.ts lays it)
// (es-laid.mjs, ?linevary, worker ES): the field of a stage at a difficulty, each car's laid line
// (ai/laidline.ts laidLeanOf + incidentsOf, as game/stagetracks.ts lays it), per 20 m bin of the racing line: the across-car
// std and the mean pair gap (the live run's own measure, tools/scratch/es-linevary.mjs), median and p90; and the excursions
// over 3.5 m a km. Prints one 'ESL <json>' line a seed.   LEVEL=dakar-1 AI=15 DIFF=0 SEEDS=1,2,3 node tools/scratch/es-laid.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';

const LEVEL = process.env.LEVEL || 'dakar-1', AI = +(process.env.AI || 15), DIFF = +(process.env.DIFF || 0);
const SEEDS = (process.env.SEEDS || '1').split(',').map(Number), NOINC = process.env.NOINC === '1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const seed of SEEDS) {
    const errors = [];
    let page = null;
    for (let tryN = 0; tryN < 4 && !page; tryN++) {
      // (the PC is shared: a page that did not load in time is opened again)
      try { page = await openPage(browser, server.url, LEVEL, errors, `${LEVEL.startsWith('dakar') ? '&dakar=1' : ''}&tracks=1&linevary=1&gateblind=1&noaudio=1&skip=world,ground,car`); } catch { await new Promise((done) => setTimeout(done, 15000)); }
    }
    if (!page) throw new Error('page did not load');
    await page.evaluate((value) => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(value); window.__rt.step(10); }, seed);
    await page.evaluate(([id, ai, diff]) => window.__game.launch(id, 'rally-4x4', { ai, diff }), [LEVEL, AI, DIFF]);
    await page.waitForTimeout(500);
    const out = await page.evaluate(async (noInc) => {
      const { racingLine } = await import('/src/ai/line.ts');
      const { laidLeanOf, incidentsOf } = await import('/src/ai/laidline.ts');
      const { gateLeanOf } = await import('/src/ai/gateBlind.ts');
      const game = window.__game, level = game.level, plain = racingLine(level), finish = level.stage.finish;
      const cars = [...game.ai.map((entry) => entry.car), ...(game.aiDone || [])].filter((car) => car._traits);
      let last = plain.n - 1;
      while (last > 0 && plain.pts[last].dist > finish + 30) last--;
      const bins = new Map(), events = [];
      for (const car of cars) {
        const lean0 = laidLeanOf(level, plain, car._traits, car), gates = gateLeanOf(level, plain, car._traits), lean = (i) => lean0(i) + gates(i), inc = noInc ? () => 0 : incidentsOf(car._traits, finish);
        let inEv = null;
        for (let i = 0; i <= last; i++) {
          const dist = plain.pts[i].dist, lat = lean(i) + inc(dist), bin = Math.floor(dist / 20);
          const slot = bins.get(bin) || bins.set(bin, new Map()).get(bin), acc = slot.get(car) || slot.set(car, { s: 0, n: 0 }).get(car);
          acc.s += lat; acc.n++;
          if (Math.abs(lat) > 3.5) { if (!inEv) inEv = { peak: 0, from: dist }; inEv.peak = Math.max(inEv.peak, Math.abs(lat)); inEv.to = dist; }
          else if (inEv) { events.push([inEv.peak, inEv.to - inEv.from]); inEv = null; }
        }
      }
      const stds = [], gaps = [];
      for (const [, slot] of bins) {
        const lats = [...slot.values()].map((acc) => acc.s / acc.n);
        if (lats.length < 5) continue;
        const mean = lats.reduce((s, v) => s + v, 0) / lats.length;
        stds.push(Math.sqrt(lats.reduce((s, v) => s + (v - mean) ** 2, 0) / lats.length));
        let sum = 0, pairs = 0;
        for (let a = 0; a < lats.length; a++) for (let b = a + 1; b < lats.length; b++) { sum += Math.abs(lats[a] - lats[b]); pairs++; }
        gaps.push(sum / pairs);
      }
      const q = (arr, f) => { const s = [...arr].sort((a, b) => a - b); return s.length ? +s[Math.min(s.length - 1, Math.floor(f * s.length))].toFixed(2) : null; };
      const km = cars.length * Math.min(finish, plain.pts[last].dist) / 1000;
      return { cars: cars.length, bins: stds.length, stdMed: q(stds, 0.5), stdP90: q(stds, 0.9), gapMed: q(gaps, 0.5), gapP90: q(gaps, 0.9),
        excPerKm: +(events.length / km).toFixed(2), excPeakMed: q(events.map((e) => e[0]), 0.5), excPeakP90: q(events.map((e) => e[0]), 0.9),
        excLenMed: q(events.map((e) => e[1]), 0.5), excLenP90: q(events.map((e) => e[1]), 0.9) };
    }, NOINC);
    console.log('ESL ' + JSON.stringify({ level: LEVEL, diff: DIFF, noInc: NOINC, seed, errors: errors.slice(0, 2), ...out }));
    await page.context().close();
  }
} finally { await browser.close(); server.stop(); }
process.exit(0);
