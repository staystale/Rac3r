// ga-fair.mjs - a staggered stage run to the END with nobody ending it (the player's entry is
// marked not-a-player, its car on the demo driver), the field as the game deals it (class field,
// the owner's car), the weather asked for. Per car: the tyre, the plan, how it was placed
// (home / on the road), its result, and what happened on the way: put-backs with their cause
// (injury, stuck, roll), seconds off the road, seconds nearly still, damage. Every frame is
// sampled inside the page. Nothing is changed in the game.
//   node tools/scratch/ga-fair.mjs <level> <slot> [car] [diff] [ai]
//   env: WX SEASON HOUR BURN WANTC (as ga-probe), MAXT (s of race time, default 700), AITYRE
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver, SETTLE_MS } from '../lib/determinism.mjs';
const [level = 'stage-ikeaflatpack', slot = '10', car = 'pugoat-206', diff = '2', ai = '20'] =
  process.argv.slice(2);
const MAXT = Number(process.env.MAXT || 700);
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser();
  const errors = [];
  const page = await openPage(browser, srv.url, level, errors, '&skip=world,ground,car' + (process.env.QUERY || ''));
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  const opts = { ai: Number(ai), diff: Number(diff), car, aiCars: 'class',
    time: process.env.HOUR ? Number(process.env.HOUR) : undefined,
    weather: { mode: process.env.WX || 'season', season: Number(process.env.SEASON || 0) } };
  // the launch is repeated (each draws its own weather seed) until the track is at least as cold as
  // WANTC (default: any); the player's grid slot is forced on each
  let tries = 0, cold = 99;
  for (; tries < 40 && (tries === 0 || cold > Number(process.env.WANTC || 99)); tries++) {
    cold = await page.evaluate(async ([want, burn, launchOpts, id, carId]) => {
      const orig = Math.random;
      for (let i = 0; i < burn; i++) orig();
      Math.random = () => {
        if (new Error().stack.includes('drawGridSlot')) return (want + 0.5) / 21;
        return orig();
      };
      window.__game.launch(id, carId, launchOpts);
      return (await import('/src/world/weather.ts')).WEATHER.trackC;
    }, [Number(slot), Number(process.env.BURN || 0) + tries, opts, level, car]);
    await page.waitForTimeout(SETTLE_MS);
  }
  const cls = await page.evaluate(async () => {
    const tc = await import('/src/ai/tyrechoice.ts'), st = await import('/src/ai/stagetiming.ts');
    const conditions = tc.tyreConditions();
    return conditions ? st.timingClassOf(conditions) : null;
  });
  console.log('launches', tries, 'track C', cold.toFixed(1), 'timing class', cls);
  // AITYRE=<tyre id>: every AI car on the road is fitted that tyre (a what-if: no game rule does it)
  if (process.env.AITYRE) {
    await page.evaluate(async (tyreId) => {
      const cars = await import('/src/cars.ts');
      for (const entry of window.__game.ai) cars.applyTyre(entry.car.spec, tyreId);
    }, process.env.AITYRE);
  }
  await page.evaluate(installDriver);
  await page.evaluate(() => { for (const e of window.__game.flow.entries) e.player = false; });
  const result = await page.evaluate(async (maxT) => {
    const g = window.__game, f = g.flow, sub = g.level.subtrack, W = (await import('/src/world/weather.ts')).WEATHER;
    const tw = await import('/src/world/tyrewall.ts');
    const cars = await import('/src/cars.ts');
    const shared = (await import('/src/game/state.ts')).shared;
    const weather = { kind: W.kind, trackC: +W.trackC.toFixed(1), snow: W.snow, wet: W.wetness };
    const stat = new Map();
    const note = (entry) => {
      const c = entry.car;
      if (!stat.has(c)) stat.set(c, { resets: [], off: 0, still: 0, roll: 0, dmgMax: 0, prev: null, spd: 0 });
      return stat.get(c);
    };
    const hasRoad = (c) => !!c._predRaw;
    const FIN = g.level.stage.finish, dt = 1 / 60;
    let frames = 0;
    while (frames < maxT * 60) {
      window.__rt.step(1); frames++;
      for (const e of f.entries) {
        if (e.finish != null) continue;
        const c = e.car;
        if (c._stageTime != null) continue;      // home before the green: not simulated
        const s = note(e);
        const started = e.start != null;
        const speed = Math.hypot(c.vx, c.vy), prog = c._prog === undefined ? -1 : c._prog;
        if (s.prev) {
          const jump = Math.hypot(c.x - s.prev.x, c.y - s.prev.y);
          if (jump > 3) {
            const dm = c.dmg ? c.dmg.reduce((a, b) => a + b, 0) / 4 : 0;
            s.resets.push({ t: +(f.t).toFixed(1), prog: Math.round(s.prev.prog), jump: +jump.toFixed(1), v: +s.prev.v.toFixed(1),
              dmg: +s.prev.dmg.toFixed(2), maxd: +s.prev.maxd.toFixed(2), roll: s.prev.roll, off: s.prev.off, still: +s.prev.stillFor.toFixed(1),
              flat: s.prev.flat, wheel: s.prev.wheel, seized: s.prev.seized, tp: s.prev.tp, dmgResets: c._dmgResets || 0 });
            s.prev.stillFor = 0;
          }
        }
        const q = prog >= 0 ? tw.querySubtrack(sub, c.x, c.y) : null;
        const isOff = !!q && q.dist > sub.width / 2;
        const rolling = !!(c.roll && c.roll.phase);
        if (started) {
          if (isOff) s.off += dt;
          if (speed < 1.5) s.still += dt;
          if (rolling) s.roll += dt;
        }
        const dmgs = c.dmg || [0, 0, 0, 0];
        s.dmgMax = Math.max(s.dmgMax, ...dmgs);
        const was = s.prev;
        s.prev = { x: c.x, y: c.y, prog, v: speed, dmg: dmgs.reduce((a, b) => a + b, 0) / 4, maxd: Math.max(...dmgs),
          roll: rolling, off: isOff, flat: (c.onRim || []).some(Boolean) ? 1 : 0, wheel: (c.wheelOff || []).some(Boolean) ? 1 : 0,
          seized: !!c.engSeized, tp: (c.tyreP || []).map((x) => +x.toFixed(2)), stillFor: speed < 1.5 ? (was ? was.stillFor : 0) + dt : 0 };
      }
      if (f.entries.every((e) => e.finish != null)) break;
    }
    const rows = f.entries.map((e, idx) => {
      const c = e.car, row = cars.ROSTER.find((r) => r.id === String(c.spec.id).split('#')[0]) || {};
      const s = stat.get(c), t = c.spec.tyre;
      return {
        idx, id: c.spec.id, rel: c._slot ?? 0, home: c._stageTime != null, tyre: t ? t.id : 'pre-spun',
        snow: t ? t.grip.snow : 1, ice: t ? t.grip.ice : 1, plan: c._predRaw ? +c._predRaw.toFixed(1) : null,
        k: c._projK ? +c._projK.toFixed(3) : null, skill: c._traits ? +c._traits.skill.toFixed(2) : null,
        start: e.start, time: e.finish != null ? +e.time.toFixed(1) : null, prog: Math.round(c._prog ?? -1),
        ratio: e.finish != null && c._predRaw ? +(e.time / c._predRaw).toFixed(3) : null,
        // the unfinished car's pace so far: its time on the stage / its plan's time to where it is
        rnow: e.finish == null && c._predAt && e.start != null && c._prog > 50
          ? +((f.t - e.start) / c._predAt(Math.min(c._prog, FIN))).toFixed(2) : null,
        off: s ? +s.off.toFixed(1) : 0, still: s ? +s.still.toFixed(1) : 0, roll: s ? +s.roll.toFixed(1) : 0,
        dmgMax: s ? +s.dmgMax.toFixed(2) : 0, bill: Math.round(c.dmgBill || 0), resets: s ? s.resets : [],
      };
    });
    return { weather, fin: FIN, t: f.t, gridSlot: shared.gridSlot, rows };
  }, MAXT);
  console.log('level', level, 'slot', result.gridSlot, 'finish', result.fin, 'weather', JSON.stringify(result.weather), 'race t', result.t.toFixed(0), 'errors', errors.length, errors[0] || '');
  for (const r of result.rows) {
    const { resets, ...rest } = r;
    console.log(JSON.stringify({ ...rest, nResets: resets.length }));
    for (const x of resets) console.log('   RESET', JSON.stringify(x));
  }
  await page.context().close();
} finally { await browser?.close(); srv.stop(); }
process.exit(0);
