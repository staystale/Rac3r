// _ovaldodge.mjs - a real field (game/grid.ts spawnAI, game/ai.ts stepAI, contacts, cones) in node:
// what the obstacle rule steers each car round, by where on the lap and where the object really is.
// node tools/scratch/_ovaldodge.mjs [level] [cars] [diff] [seed] [laps] ; COLD=1 night -2 C ice
// NOLAMP=1 no lamp posts, NOCONE=1 no loose objects given to the drivers; EV=1 list the events
import { SWITCHES } from './_ovalswitches.mjs';
if (process.env.LINK) for (const name of SWITCHES.split(' ')) if (name !== 'tracks') process.env[name.toUpperCase()] = '1';
const L = await import('../../src/lab.ts'); 
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const { createCones } = await import('../../src/cones.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
const { obstacleStep } = await import('../../src/ai/driverObstacle.ts');
const { lapReadOf } = await import('../lib/lapread.mjs');
const { startWeather, stepWeather, WEATHER } = await import('../../src/world/weather.ts');
const { setDarkness } = await import('../../src/world/daylight.ts');
const [lv = 'stock-car', nArg = '11', dArg = '2', seedArg = '1', lapArg = '6'] = process.argv.slice(2);
globalThis.performance ??= { now: () => 0 };
let rs = Math.imul(+seedArg, 2654435761) >>> 0; Math.random = () => (rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0) / 4294967296;
const { game, shared } = await import('../../src/game/state.ts');
const { spawnAI, gridPos } = await import('../../src/game/grid.ts');
const { stepAI } = await import('../../src/game/ai.ts');
const { stepTrafficContacts, stepLooseCones } = await import('../../src/game/sim.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts'), { aiTraits } = await import('../../src/ai/traits.ts');
addStageLevels(); L.setLevel(lv); L.clearWear();
if (process.env.COLD) { setDarkness(1); startWeather({ mode: 'dry', season: 0, seed: +seedArg }); WEATHER.tempC = WEATHER.trackC = -2; }
const { FIELD } = await import('../../src/world/coverfield.ts');
// ICE=, SNOW= the weather's levels lying (tyres and track at -2 C); KEPT=1: the line is made with them, then it is a dry race
Object.assign(FIELD, { ice: +(process.env.ICE || 0), snow: +(process.env.SNOW || 0) });
if (process.env.KEPT) { const { racingLine, looseBandOf } = await import('../../src/ai/line.ts'); for (let skill = 0; skill <= 1.001; skill += 0.01) racingLine(L.LEVEL, looseBandOf(L.LEVEL, skill)); racingLine(L.LEVEL); FIELD.ice = FIELD.snow = 0; }
const sub = L.LEVEL.subtrack, total = sub.totalDist, hw = sub.width / 2, LAPS = +lapArg;
Object.assign(game, { car: makeCar(process.env.CAR || 'fiester-mk7'), ai: [], cones: createCones(), start: { on: false, t: 0, tGreen: 0, green: true }, flow: null });
game.traffic ??= { cars: [], parked: [], want: 0, step() {}, ourSide: [] }; game.cones.reset();
shared.race = { on: true, laps: 9 }; Object.assign(shared, { aiCarMode: 'class', aiDiff: +dArg, aiCount: +nArg });
spawnAI(+nArg);
{ const p = gridPos(shared.gridSlot); reset(game.car, p.x, p.y, p.h); }
const myDrv = createAIDriver(L.LEVEL, aiTraits(+dArg, 3, 12, +seedArg + 77));
const rows = game.ai.map((e) => ({ e, prog: null, last: 0, laps: [], tl: 0, off: 0, was: 0, ev: null }));
const zone = (d) => { const h = total / 2; return lv !== 'stock-car' ? Math.floor(d / total * 10) : d >= 410 && d < 535 ? 'BL' : d >= 410 - h && d < 535 - h ? 'TR' : d >= 316 && d < 410 ? 'TL' : d >= 41 && d < 316 - h + 94 && d < 135 ? 'BR' : 'straight'; };
const Z = {}, evs = []; let t = 0;
const offOf = (o) => { const q = L.querySubtrack(sub, o.x, o.y); return { d: q.trackDist, out: q.dist, s: q.side === 'left' ? 1 : -1 }; };
const inc = { hits: 0, offs: 0, spins: 0 }; let falseT = 0, trueT = 0, carT = 0;
while (t < 60 + LAPS * 200) {
  const all = game.ai.map((e) => e.car);
  L.barrierClamp(game.car); L.solidClamp(game.car); L.applyGround(game.car, DT);
  step(game.car, myDrv.drive(game.car, DT, { cars: all, lap: 2, laps: 9 }), DT);
  if (process.env.NOLAMP || process.env.NOCONE) for (const e of game.ai) if (e.obs) { const n = e.obs.filter((o) => (o.fixed ? !process.env.NOLAMP : !process.env.NOCONE)); e.obs = n; }
  stepAI(DT); stepTrafficContacts([]); stepLooseCones([]); if (process.env.COLD) stepWeather(DT);
  t += DT;
  for (const r of rows) {
    const c = r.e.car, s = r.e.drv.state, q = lapReadOf(L.LEVEL, sub, c); if (!q || !isFinite(q.dist)) continue;
    if (r.prog === null) r.prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist;
    else { let dq = q.trackDist - r.last; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; const b = Math.floor(r.prog / total); r.prog += dq; c._prog = r.prog; if (Math.floor(r.prog / total) > b && r.prog > 0) { if (b >= 0) r.laps.push(t - r.tl); r.tl = t; } }
    r.last = q.trackDist; if (q.dist > hw + 0.5) r.off += DT; carT += DT;
    // a hit: over 3 m/s of speed changed in one step; an off: 0.3 s or more past the edge; a spin: going backwards or sideways past 80 degrees
    if (t > 15) { const jolt = Math.hypot(c.vx - (r.vx ?? c.vx), c.vy - (r.vy ?? c.vy)); if (jolt > 3 && t - (r.hitT ?? -9) > 1) { r.hitT = t; inc.hits++; }
      r.outT = q.dist > hw + 0.5 ? (r.outT || 0) + DT : 0; if (r.outT > 0.3 && r.outT - DT <= 0.3) inc.offs++;
      const v0 = Math.hypot(c.vx, c.vy), slide = v0 > 4 && (c.vx * Math.cos(c.heading) + c.vy * Math.sin(c.heading)) / v0 < 0.17; if (slide && !r.spun) inc.spins++; r.spun = slide; } r.vx = c.vx; r.vy = c.vy;
    const z = Z[zone(q.trackDist)] ??= { T: 0, F: 0, evF: 0, evT: 0, steerF: 0, cone: 0, lamp: 0, atk: 0, follow: 0, conf: 0, edge: 0 };
    if (t < 15 || r.prog < 0) { r.was = s.obst || 0; continue; } z.T += DT; { const v = Math.hypot(c.vx, c.vy); z.v = (z.v || 0) + v * DT; const lt = s.steerHold ? Math.abs(s.steerHold.latT) : 0; z.lat = (z.lat || 0) + lt * DT; z.dod = (z.dod || 0) + Math.abs(s.dodge) * DT; if (c.brakeLight > 0.05) z.brk = (z.brk || 0) + DT; if (s.follow) { const k = 'W-' + (s.followWhy || '?'); z[k] = (z[k] || 0) + DT; } if (s.mist) z.mist = (z.mist || 0) + DT; if (s.cover) z.cover = (z.cover || 0) + DT; if (s.lookHeld) z.look = (z.look || 0) + DT; const so = c.surface?.id || c.surface?.name; z['S-' + so] = (z['S-' + so] || 0) + DT; } if (s.atk) z.atk += DT; if (s.follow) z.follow += DT; if (s.edgeReturn) z.edge += DT;
    const now = s.obst || 0, fired = now > r.was; r.was = now;
    { const lt = s.steerHold ? s.steerHold.latT : 0; (r.hist ??= []).push(lt); if (r.hist.length > 90) r.hist.shift();
      const w = r.why ??= {}; const mark = (k, on) => { if (on) w[k] = t; };
      mark('obst', fired); mark('hold', s.follow); mark('atk', s.atk); mark('cover', s.cover); mark('mist', s.mist); mark('look', s.lookHeld); mark('edge', s.edgeReturn);
      mark('car', all.concat(game.car).some((o) => o !== c && Math.hypot(o.x - c.x, o.y - c.y) < 12));
      const sw = lt - r.hist[0]; if (Math.abs(sw) > 1.5 && t - (r.sw ?? -9) > 2) { r.sw = t; const k = ['obst', 'mist', 'atk', 'cover', 'hold', 'look', 'edge', 'car'].find((n) => t - (w[n] ?? -9) < 0.75) || 'none'; z['evSW-' + k] = (z['evSW-' + k] || 0) + 1; z.evSW = (z.evSW || 0) + 1; } }
    if (!fired) { if (r.miss !== undefined && t - r.miss > 0.4) { r.ev = null; } continue; }
    r.miss = t; const h = s.steerHold; if (!h) continue;
    // which object: the rule asked with the drivers' own list, one at a time; the nearest that answers
    const line = r.e.drv.state.path, idx = (p) => ((p % line.n) + line.n) % line.n, main = line;
    const speed = Math.hypot(c.vx, c.vy); let best = null, bf = 1e9;
    for (const o of r.e.obs || []) { const f = (o.x - c.x) * Math.cos(c.heading) + (o.y - c.y) * Math.sin(c.heading); if (f >= bf) continue;
      const a = obstacleStep({ line: { hw }, main, state: {}, traits: {} }, c, { obstacles: [o] }, line, h.nearIdx, idx, speed, r.e.drv.traits.prec ?? 0.5, h.lineOff, h.latT, hw - 1.1, h.latT, DT);
      if (a !== null) { best = o; bf = f; } }
    if (!best) { z.unk = (z.unk || 0) + DT; continue; }
    const p = offOf(best), isF = p.out > hw + 0.5 && q.dist < hw + 0.5; if (isF) { z.F += DT; falseT += DT; best.fixed ? z.lamp += DT : z.cone += DT; } else { z.Tr = (z.Tr || 0) + DT; trueT += DT; }
    const slot = isF ? 'evF' : 'evT'; r.ev = r[slot] && t - r[slot].end < 0.5 ? r[slot] : null; if (!r.ev) { r.ev = { f: isF, car: c.num, t, d: q.trackDist, off: (q.side === 'left' ? 1 : -1) * q.dist, v: speed, fixed: !!best.fixed, od: p.d, oo: p.s * p.out, dodge0: s.dodge, dodge1: s.dodge, dur: 0, fwd: bf }; evs.push(r.ev); r[slot] = r.ev; isF ? z.evF++ : z.evT++; } r.ev.end = t;
    r.ev.dur += DT; if (Math.abs(s.dodge) > Math.abs(r.ev.dodge1)) r.ev.dodge1 = s.dodge;
  }
  if (rows.every((r) => r.laps.length >= LAPS) || (L.LEVEL.stage && t > 170)) break;
}
const carLaps = rows.reduce((a, r) => a + Math.max(0, r.prog) / total, 0), ls = rows.flatMap((r) => r.laps.slice(1));
console.log(`${lv} x${+nArg + 1} diff ${dArg} seed ${seedArg}${process.env.COLD ? ' COLD' : ''}: ${t.toFixed(0)} s, ${carLaps.toFixed(1)} car laps (${(carLaps * total / carT).toFixed(3)} m/s) | mean lap ${(ls.reduce((a, b) => a + b, 0) / ls.length).toFixed(3)} best ${Math.min(...ls).toFixed(2)} | a car lap: hits ${(inc.hits / carLaps).toFixed(2)} offs ${(inc.offs / carLaps).toFixed(2)} spins ${(inc.spins / carLaps).toFixed(2)} | off ${rows.reduce((a, r) => a + r.off, 0).toFixed(1)} s | false ${(falseT / carLaps).toFixed(3)} s/lap, ${(evs.filter((e) => e.f).length / carLaps).toFixed(3)} ev/lap | true ${(trueT / carLaps).toFixed(3)} s/lap`);
if (process.env.SHORT) console.log('   false per car lap by corner:', ['BR', 'TR', 'TL', 'BL', 'straight'].filter((k) => Z[k]).map((k) => `${k} ${(Z[k].evF / carLaps).toFixed(3)} (${(Z[k].F / carLaps).toFixed(3)} s)`).join('  '), '| real ones on the road:', ['BR', 'TR', 'TL', 'BL', 'straight'].filter((k) => Z[k]).map((k) => `${k} ${(Z[k].evT / carLaps).toFixed(3)}`).join('  '), '\n   mean m/s, swerves a car lap:', ['BR', 'TR', 'TL', 'BL', 'straight'].filter((k) => Z[k]).map((k) => `${k} ${(Z[k].v / Z[k].T).toFixed(2)}, ${((Z[k].evSW || 0) / carLaps).toFixed(2)}`).join('  ')); else for (const [k, z] of Object.entries(Z)) console.log('  ' + k.padEnd(9), Object.entries(z).map(([a, b]) => a + ' ' + (['v', 'lat', 'dod'].includes(a) ? 'mean ' + (b / z.T).toFixed(2) : a === 'T' ? b.toFixed(0) : a.startsWith('ev') ? b : (100 * b / z.T).toFixed(1) + '%')).join(' '));
if (process.env.EV) for (const e of evs.filter((e) => e.f || process.env.EV === '2').slice(0, 40)) console.log('   ', Object.entries(e).map(([a, b]) => a + ' ' + (typeof b === 'number' ? +b.toFixed(1) : b)).join(' '));
