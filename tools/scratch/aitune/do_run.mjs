// do_run.mjs = ck_run.mjs + HAIRPIN SECTIONS (worker DO, ?aihandbrake): per tight bend (line corner, R<=HPR, turn>60 deg) the time from 60 m before to 60 m after the apex, the spins, off-road s and handbrake steps in it. env HPR (default 30).
// ck_run.mjs (worker CK, AI tuning step 1) - ONE level, ONE weather, in ONE process: the one AI
// (ai/circuit.ts) measured per difficulty 0-4 and per seed, solo and as a mixed 5-car field.
//   node tools/scratch/aitune/ck_run.mjs <level> <car> <wx dry|rain|snow> [seeds 1,2] [laps 3]
//   env CKDIFFS=0,1,2,3,4  CKMODES=solo,field  CKOUT=<dir for the dump json>
// Per car: lap/stage time, excursions (centre past the road edge: count, seconds, metres driven,
// worst distance, where, cause), spins (>70 deg slide above 5 m/s), crashes (damage.ts hits and
// bill), stuck / injured put-backs, rolls, air episodes (> 0.2 s: take-off km/h, seconds, bill
// after), AI-AI contacts. The step is the game's stepAICar (game/ai.ts): clampWorld + hit,
// applyGround, drive, step + tripCheck + stepTipping + applyBurst, stepDamage; the weather,
// puddles and cover field step as game/loop.ts does (weather itself frozen: a fixed sky).
// Each excursion's last 6 s are kept (10 Hz) and the worst one's dump goes to the json.
import { mkdirSync, writeFileSync } from 'node:fs';
process.env.ESTONIA = '1'; process.env.DRIFT = '1'; process.env.DAKAR456 = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../../src/vehicle.ts');
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
const { lapReadOf } = await import('../../lib/lapread.mjs');
const { carContact } = await import('../../../src/contact.ts');
const { clampWorld } = await import('../../../src/world/crossings.ts');
const { sameLevel } = await import('../../../src/world/crossinggeo.ts');
const { wakeStep } = await import('../../../src/physics/wake.ts');
const D = await import('../../../src/damage.ts');
const { tripCheck, rolling, stepRoll } = await import('../../../src/roll.ts');
const { stepTipping } = await import('../../../src/physics/tip.ts');
const { firstFree, lapStepBack } = await import('../../../src/game/resetspot.ts');
const { clearOfUnder } = await import('../../../src/world/trackunder.ts');
const { RESET_BACK, RESET_ANG } = await import('../../../src/game/session.ts');
const { createAIDriver } = await import('../../../src/ai/circuit.ts');
const { createAutoDriver } = await import('../../../src/ai/autodrive.ts');
const { carGrip } = await import('../../../src/ai/line.ts');
// CKREF: the scripted demo driver (autodrive.ts) in place of the AI; CKSTAG: s between starts (stage): single file 9 m apart, each released in turn
const TR = process.env.CKTR ? process.env.CKTR.split(',').map(Number) : null, TRN = +(process.env.CKTRN || 6);   // CKTR=s0,s1: a per-step trace (every CKTRN steps) of the cars inside that stage distance
const REF = !!process.env.CKREF, STAG = +(process.env.CKSTAG || 0);
const { aiTraits } = await import('../../../src/ai/traits.ts');
const Wx = await import('../../../src/world/weather.ts');
const { stepPuddles, resetPuddles } = await import('../../../src/world/puddles.ts');
const { stepCoverField, resetCoverField } = await import('../../../src/world/coverfield.ts');
addStageLevels();
const { jokerLane, laneSpot } = await import('../../../src/world/joker.ts');
const joker = jokerLane(L.LEVEL);
if (process.env.DOHB != null) globalThis.__HB = +process.env.DOHB;
for (const [k, v] of Object.entries(process.env)) if (k.startsWith("DOD_")) globalThis["__" + k.slice(4)] = +v;
if (process.env.CKK) globalThis.__AI_K = +process.env.CKK;
if (process.env.CKKB) globalThis.__AI_KB = +process.env.CKKB;

const [lv, carId, wx = 'dry', seedArg = '1,2', lapsArg = '3'] = process.argv.slice(2);
const SEEDS = seedArg.split(',').map(Number), LAPS = +lapsArg;
const DIFFS = (process.env.CKDIFFS || '0,1,2,3,4').split(',').map(Number);
const MODES = (process.env.CKMODES || 'solo,field').split(',');
const OUTDIR = process.env.CKOUT || new URL('./results/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
mkdirSync(OUTDIR, { recursive: true });
L.setLevel(lv);
const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn, hw = sub.width / 2;
const stage = L.LEVEL.stage && sub.ghost ? L.LEVEL.stage : null;
const offLap = L.querySubtrack(sub, sp.x, sp.y).dist > hw;
const { racingLine } = await import('../../../src/ai/line.ts');
const HPR = +(process.env.HPR || 30), HPM = 60;
const HP = (() => { const ln = racingLine(L.LEVEL), out = [];
  ln.corners.forEach((c, id) => { let sum = 0; for (let i = c.start; ln.cid[i] === id; i = (i + 1) % ln.n) { const d = ln.pts[(i + 1) % ln.n].h - ln.pts[i].h; sum += Math.atan2(Math.sin(d), Math.cos(d)); }
    const R = ln.pts[c.apex].R; if (R <= HPR && Math.abs(sum) > 1.05) out.push({ q: Math.round(L.querySubtrack(sub, ln.pts[c.apex].x, ln.pts[c.apex].y).trackDist), R: +R.toFixed(1), turn: Math.round(Math.abs(sum) * 57.3) }); });
  return out.sort((a, b) => a.q - b.q); })();
const TIME_CAP = stage ? 600 : 60 + LAPS * 150;

function setWeather(seed) {
  Wx.startWeather(null);
  if (wx === 'rain') Wx.startWeather({ mode: 'rain', season: 1, seed: 100 + seed });
  else if (wx === 'snow') Wx.startWeather({ mode: 'snow', season: 0, seed: 100 + seed, snowy: !!L.LEVEL.snowy });
  else Wx.startWeather({ mode: 'dry', season: 2, seed: 100 + seed });
  if (wx === 'dry') Wx.setWetness(0);
  resetPuddles(); resetCoverField();
}

// mulberry32: the damage and put-back dice, seeded per run so a before and an after differ by the
// change alone
function seededRandom(seedValue) {
  let state = seedValue >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// where the plan stood when the car left the road: the line's radius and grip, the plan's speed, the speed the tyre can hold there
// (steady corner speed sqrt(mu g gripG R)) and the car's speed over it
function planAt(f, c, speed) {
  const st = f.drv.state, pt = st.path && st.i != null ? st.path.pts[st.i] : null;
  if (!pt) return {};
  const g = carGrip(c.spec), vLim = Math.sqrt(Math.max(0, (pt.mu || 1) * g.gripG * 9.81 * Math.min(pt.R || 1e4, 1e4)));
  return { R: Math.round(Math.min(pt.R || 1e4, 9999)), mu: +(pt.mu || 0).toFixed(2), vPlan: +((st.vT || 0) * 3.6).toFixed(0), vLim: +(vLim * 3.6).toFixed(0), ratio: +(speed / Math.max(1, vLim)).toFixed(2), slipF: +(c.t?.slipF || 0).toFixed(2) };
}
function runRace(diffs, seed) {
  Math.random = seededRandom(seed * 1000 + diffs.length * 100 + diffs[0]);
  L.clearWear(); setWeather(seed);
  const N = diffs.length, field = [];
  for (let i = 0; i < N; i++) {
    const car = makeCar(carId); car.spec = { ...car.spec, id: carId + '#' + (i + 1) };
    const row = Math.floor(i / 2), side = i % 2 ? 3 : -3, back = row * 9 + (i % 2 ? 4.5 : 0);
    if (STAG && stage) { const p = L.onTrack(sub, (((L.querySubtrack(sub, sp.x, sp.y).trackDist - i * 9) % total) + total) % total, 0, {}); reset(car, p.x, p.y, p.rot); }
    else if (offLap) { const ch = Math.cos(sp.heading), sh = Math.sin(sp.heading); reset(car, sp.x - ch * back - sh * side, sp.y - sh * back + ch * side, sp.heading); }
    else { const p = L.onTrack(sub, (((total - 15) - back) % total + total) % total, side, {}); reset(car, p.x, p.y, p.rot); }
    const drv = REF ? Object.assign(createAutoDriver(sub), { traits: { power: 1, persona: 'ref', skill: 1 }, relocate() { this.state.d = null; } }) : createAIDriver(L.LEVEL, aiTraits(diffs[i], i, N, seed));
    car.mods.power *= drv.traits.power ?? 1;
    field.push({ i, d: diffs[i], car, drv, prog: null, lastQ: null, laps: [], tl: 0, t: null, stuck: 0,
      puts: 0, injPuts: 0, spins: 0, spinT: -99, off: 0, offM: 0, exc: [], cur: null, ring: [], worstDump: null,
      air: [], airCur: null, rolls: 0, wasRoll: false, contacts: 0, bigHits: 0, offSteps: 0, lastTouchT: -99,
      lastAirT: -99, hits0: 0, hp: HP.map(() => []) });
  }
  const putBack = (f, why = "?") => {
    (f.putAt ||= []).push(Math.round(L.querySubtrack(sub, f.car.x, f.car.y).trackDist) + why);
    const c = f.car, rec = f.lastOn || { dist: L.querySubtrack(sub, c.x, c.y).trackDist, off: 0 };
    const side = Math.sign(rec.off) || 1, ang = (RESET_ANG[0] + RESET_ANG[1]) / 2 * Math.PI / 180;
    let dist = clearOfUnder(sub, (rec.dist - RESET_BACK + total) % total);
    const others = field.filter((o) => o !== f).map((o) => o.car);
    dist = firstFree(dist, (at) => { const p = L.onTrack(sub, at, side * hw, {}); return { x: p.x, y: p.y, heading: p.rot - side * ang }; }, lapStepBack(sub), 0, { spec: c.spec, others });
    const p = L.onTrack(sub, dist, side * hw, {});
    reset(c, p.x, p.y, p.rot - side * ang);
    f.lastOn = { dist, off: side * (hw - 0.5) };
    f.drv.relocate(); D.repair(c);
  };
  let t = 0, wasTouch = new Set(), touchT = 0, step10 = 0;
  const prefixSteps = Math.round(0.1 / DT);
  while (t < TIME_CAP + (STAG ? N * STAG : 0)) {
    for (const f of field) {
      if (f.t != null) continue;
      if (STAG && stage && t < f.i * STAG) continue;   // queued: released f.i x STAG s after the first
      const c = f.car, st = f.drv.state;
      const lap = f.prog == null ? 1 : Math.max(1, Math.floor(f.prog / total) + 1);
      const v0x = c.vx, v0y = c.vy;
      if (L.LEVEL.crossings?.length) clampWorld(c, DT); else { L.barrierClamp(c); L.solidClamp(c); }
      D.hit(c, v0x, v0y, DT);
      if (D.tooInjured(c)) { putBack(f, "inj"); f.injPuts++; f.puts++; }
      L.applyGround(c, DT);
      const want = f.drv.drive(c, DT, { cars: field.filter((o) => o !== f).map((o) => o.car), lap, laps: stage ? 1 : LAPS });
      f.u = want;
      if (rolling(c)) {
        stepRoll(c, DT, (kind, side, weight) => D.hitRoll(c, kind, side, weight));
        if (c.roll && c.roll.phase !== 'rolling' && c.roll.still > 1.5) { putBack(f, "roll"); f.puts++; }
      } else { step(c, want, DT); tripCheck(c, DT); stepTipping(c, DT); D.applyBurst(c); }
      D.stepDamage(c, DT);
      const isRoll = rolling(c);
      if (isRoll && !f.wasRoll) { f.rolls++; if (f.cur) f.cur.rolled = true; }
      f.wasRoll = isRoll;
      const speed = Math.hypot(c.vx, c.vy);
      if (process.env.CKTRACE && Math.abs(f.lastQ - +process.env.CKTRACE) < 60 && step10 % 12 === 0) console.log("TR", t.toFixed(1), Math.round(f.lastQ), c.x.toFixed(1), c.y.toFixed(1), "hd", c.heading.toFixed(2), "v", speed.toFixed(1), JSON.stringify({ thr: +(want.throttle||0).toFixed(2), brk: +(want.brake||0).toFixed(2), str: +(want.steer||0).toFixed(2), rev: want.reverse, vT: +(st.vT||0).toFixed(1), surf: c.surface.id, mu: c.surface.mu, whl: (c.wheelSurf||[]).map((w) => w && w.id).join(","), air: c.air, dmg: c.dmgHits, edge: st.edgeReturn, off: st.offT }));
      if (TR && f.lastQ >= TR[0] && f.lastQ <= TR[1] && step10 % TRN === 0) console.log('TRS', f.d, t.toFixed(2), Math.round(f.lastQ), 'v', (speed * 3.6).toFixed(0), 'vT', ((st.vT || 0) * 3.6).toFixed(0), 'ax', (c.t.ax / 9.81).toFixed(2), 'ay', (c.t.ay / 9.81).toFixed(2), 'thr', (want.throttle || 0).toFixed(2), 'brk', (want.brake || 0).toFixed(2), 'str', (want.steer || 0).toFixed(2), 'dlt', c.delta.toFixed(3), 'yaw', c.yawRate.toFixed(2), 'slF', c.t.slipF.toFixed(2), 'slR', c.t.slipR.toFixed(2), 'pkF', (c.t.aPeakF || 0).toFixed(2), 'pkR', (c.t.aPeakR || 0).toFixed(2), 'felt', (st.feltGrip ?? 1).toFixed(2), 'zFF', (st.zoneFF || 0).toFixed(2));
      f.stuck = speed < 1 && t > 6 ? f.stuck + DT : 0;
      if (f.stuck > 3 || st.giveUp) { if (process.env.CKDBG) console.log("STK", t.toFixed(1), Math.round(f.lastQ), c.x.toFixed(1), c.y.toFixed(1), c.heading.toFixed(2), speed.toFixed(2), JSON.stringify({ thr: want.throttle, brk: want.brake, str: want.steer, rev: want.reverse, vT: st.vT, surf: c.surface.id, give: st.giveUp, off: st.offRoad })); putBack(f, "stk"); f.stuck = 0; f.puts++; f.stuckPuts = (f.stuckPuts || 0) + 1; }
      if (speed > 5 && t > 2) { let a = Math.atan2(c.vy, c.vx) - c.heading; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > 1.22 && t - f.spinT > 3) { f.spinT = t; f.spins++; } }
      // air episodes
      if (c.air > 0.2 && !f.airCur) f.airCur = { at: t, v: speed * 3.6, bill0: c.dmgBill || 0, hits0: c.dmgHits || 0, dist: null, air: 0 };
      if (f.airCur) { f.airCur.air = Math.max(f.airCur.air, c.air); if (c.air === 0) { f.airCur.endT = t; f.airCur.pending = true; { const rd = L.onTrack(sub, Math.max(0, f.lastQ ?? 0), 0, {}).rot; const wrap = (a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); f.airCur.err = wrap(c.heading - rd) * 57.3; f.airCur.slip = wrap(Math.atan2(c.vy, c.vx) - c.heading) * 57.3; } f.air.push(f.airCur); f.lastAir = f.airCur; f.airCur = null; } }
      if (f.lastAir && f.lastAir.pending && t - f.lastAir.endT > 1) { f.lastAir.bill = (c.dmgBill || 0) - f.lastAir.bill0; f.lastAir.hits = (c.dmgHits || 0) - f.lastAir.hits0; f.lastAir.pending = false; }
      const q = lapReadOf(L.LEVEL, sub, c) || { trackDist: NaN, dist: NaN };
      if (isFinite(q.dist) && q.dist <= hw) f.lastOn = { dist: q.trackDist, off: (q.side === 'left' ? 1 : -1) * q.dist };
      if (isFinite(q.dist)) {
        if (f.prog == null) f.prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist;
        else { let dq = q.trackDist - f.lastQ; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; const b = Math.floor(f.prog / total); f.prog += dq; if (!stage && Math.floor(f.prog / total) > b && f.prog > 0) { if (b >= 0) f.laps.push(t - f.tl); f.tl = t; } }
        f.lastQ = q.trackDist;
        HP.forEach((h, k) => { for (let lp = 0; lp < (stage ? 1 : LAPS); lp++) { const pr = f.prog - lp * total, rec = (f.hp[k][lp] ||= {});
          if (rec.t0 == null && pr >= h.q - HPM && pr < h.q) Object.assign(rec, { t0: t, sp0: f.spins, of0: f.off, hb0: st.hbN || 0, put0: f.puts, v0: speed * 3.6 });
          else if (rec.t0 != null && rec.t1 == null && pr >= h.q + HPM) Object.assign(rec, { t1: t, sp1: f.spins, of1: f.off, hb1: st.hbN || 0, put1: f.puts, v1: speed * 3.6 }); } });
        const spot = joker && laneSpot(joker, c.x, c.y);
        // (the rallycross joker lane counts as road, as aidrivecheck JOKERROAD)
        const over = spot && Math.abs(spot.off) <= joker.width / 2 ? -1 : q.dist - hw;
        if (f.lastAir && t - f.lastAir.endT < 3) f.lastAir.postMax = Math.max(f.lastAir.postMax || 0, over);
        // ring buffer at 10 Hz
        if (step10 % prefixSteps === 0) {
          f.ring.push({ t: +t.toFixed(2), s: Math.round(q.trackDist), over: +over.toFixed(2), v: +(speed * 3.6).toFixed(1), vT: +((st.vT || 0) * 3.6).toFixed(1),
            thr: +(want.throttle || 0).toFixed(2), brk: +(want.brake || 0).toFixed(2), str: +(want.steer || 0).toFixed(2),
            slipF: +(c.t?.slipF || 0).toFixed(2), slipR: +(c.t?.slipR || 0).toFixed(2), mu: +(c.surface?.mu || 0).toFixed(2), surf: c.surface?.id, felt: +(st.feltGrip ?? -1).toFixed(2),
            mist: st.mist ? st.mist.kind : null, edge: !!st.edgeReturn, air: +(c.air || 0).toFixed(2), z: c.z != null ? +c.z.toFixed(2) : undefined });
          if (f.ring.length > 60 && !f.cur) f.ring.shift();
        }
        if (over > 0) {
          if (!f.cur) {
            const mistNow = !!(st.mist) || f.ring.slice(-30).some((r) => r.mist);
            const contactNow = t - f.lastTouchT < 1.5;
            const airNow = t - f.lastAirT < 2 || c.air > 0;
            f.cur = { t0: +t.toFixed(1), s0: Math.round(q.trackDist), max: 0, sMax: 0, sec: 0, m: 0, cause: mistNow ? 'mistake' : contactNow ? 'contact' : airNow ? 'air' : 'unforced',
              vIn: +(speed * 3.6).toFixed(0), hits0: c.dmgHits || 0, pre: f.ring.slice(-40), ...planAt(f, c, speed) };
          }
          f.cur.sec += DT; f.cur.m += speed * DT; f.off += DT; f.offM += speed * DT;
          if (over > f.cur.max) { f.cur.max = over; f.cur.sMax = Math.round(q.trackDist); f.cur.vMax = +(speed * 3.6).toFixed(0); }
          if (step10 % prefixSteps === 0 && f.cur.post !== undefined) {} // (ring continues)
        } else if (f.cur) {
          const e = f.cur; f.cur = null; e.hits = (c.dmgHits || 0) - e.hits0; e.t1 = +t.toFixed(1);
          const keep = { R: e.R, mu: e.mu, vPlan: e.vPlan, vLim: e.vLim, ratio: e.ratio, slipF: e.slipF, t0: e.t0, s0: e.s0, max: +e.max.toFixed(1), sMax: e.sMax, sec: +e.sec.toFixed(1), m: Math.round(e.m), cause: e.cause, vIn: e.vIn, vMax: e.vMax, hits: e.hits, rolled: !!e.rolled };
          f.exc.push(keep);
          if (!f.worstDump || e.max > f.worstDump.max) f.worstDump = { ...keep, ring: e.pre.concat(f.ring.slice(-30)) };
        }
        if (stage) { if (f.t == null && q.trackDist >= stage.finish && f.prog > stage.finish - 30) f.t = t; }
        else if (f.prog >= total * LAPS) f.t = t;
      }
      if (c.air > 0) f.lastAirT = t;
    }
    step10++;
    wakeStep(field.map((f) => f.car));
    let any = false; const nowTouch = new Set();
    for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
      const A = field[a].car, B = field[b].car; if (Math.hypot(A.x - B.x, A.y - B.y) > 7) continue;
      if (!sameLevel(A, B) || !carContact(A, B)) continue;
      any = true; const key = a + ':' + b; nowTouch.add(key);
      field[a].lastTouchT = field[b].lastTouchT = t;
      if (!wasTouch.has(key)) { field[a].contacts++; field[b].contacts++; if (process.env.CKCONT) { const fa = field[a], fb = field[b], ua = fa.u || {}, ub = fb.u || {}, rel = Math.hypot(A.vx - B.vx, A.vy - B.vy) * 3.6, qa = fa.lastQ, qb = fb.lastQ, ahead = qa > qb ? fa : fb, behind = qa > qb ? fb : fa; console.log('CONT t=' + t.toFixed(1), 'd' + fa.d + '/d' + fb.d, 's', Math.round(qa), Math.round(qb), 'v', Math.round(Math.hypot(A.vx, A.vy) * 3.6), Math.round(Math.hypot(B.vx, B.vy) * 3.6), 'rel km/h', rel.toFixed(0), 'behind d' + behind.d, 'brk', (behind.u?.brake || 0).toFixed(2), 'thr', (behind.u?.throttle || 0).toFixed(2), 'str', (behind.u?.steer || 0).toFixed(2), 'vT', ((behind.drv.state.vT || 0) * 3.6).toFixed(0), 'dodge', (behind.drv.state.dodge || 0).toFixed(1), 'capBinds', !!behind.drv.state.capBinds); } if (Math.hypot(A.vx - B.vx, A.vy - B.vy) > 6) { field[a].bigHits++; field[b].bigHits++; } }
    }
    if (any) touchT += DT; wasTouch = nowTouch;
    t += DT;
    Wx.WEATHER.rain = Wx.WEATHER.rain; stepPuddles(DT); stepCoverField(DT);
    if (field.every((f) => f.t != null)) break;
  }
  return { field, t, touchT };
}

const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
function summarise(f, seed, mode) {
  const c = f.car; const laps = f.laps.slice(1);
  const time = stage ? (f.t == null ? null : f.t - (STAG ? f.i * STAG : 0)) : (laps.length ? mean(laps) : (f.laps[0] ?? null));
  const worst = f.exc.reduce((m, e) => Math.max(m, e.max), 0);
  const causes = {}; for (const e of f.exc) causes[e.cause] = (causes[e.cause] || 0) + 1;
  const bigExc = f.exc.filter((e) => e.max > 2).length;
  return { lv, car: carId, wx, mode, seed, d: f.d, persona: f.drv.traits.persona, skill: +f.drv.traits.skill.toFixed(2),
    time: time == null ? null : +time.toFixed(1), fin: f.t != null, laps: f.laps.map((x) => +x.toFixed(1)),
    exc: f.exc.length, bigExc, offS: +f.off.toFixed(1), offM: Math.round(f.offM), worst: +worst.toFixed(1), worstAt: (f.exc.find((e) => e.max === worst) || {}).sMax ?? null,
    causes, spins: f.spins, hits: c.dmgHits || 0, bill: Math.round(c.dmgBill || 0), puts: f.puts, injPuts: f.injPuts, stuckPuts: f.stuckPuts || 0, rolls: f.rolls,
    air: f.air.filter((a) => a.air > 0.2).map((a) => ({ s: +a.air.toFixed(2), kmh: Math.round(a.v), bill: Math.round(a.bill || 0), hits: a.hits || 0, err: Math.round(a.err || 0), slip: Math.round(a.slip || 0), post: +(a.postMax || 0).toFixed(1) })),
    wide: f.exc.filter((e) => e.max > 2).map((e) => ({ s: e.sMax, m: e.max, R: e.R, mu: e.mu, vIn: e.vIn, vPlan: e.vPlan, vLim: e.vLim, ratio: e.ratio, cause: e.cause })),
    putAt: f.putAt || [], hairpins: HP.map((h, k) => { const rs = f.hp[k].filter((r, lp) => r && r.t1 != null && (stage || lp >= 1)); if (!rs.length) return null; const m = (key) => rs.reduce((a, r) => a + key(r), 0) / rs.length; return { q: h.q, R: h.R, n: rs.length, sec: +m((r) => r.t1 - r.t0).toFixed(2), spins: +m((r) => r.sp1 - r.sp0).toFixed(2), off: +m((r) => r.of1 - r.of0).toFixed(2), hb: +m((r) => r.hb1 - r.hb0).toFixed(0), puts: +m((r) => r.put1 - r.put0).toFixed(2), v0: Math.round(m((r) => r.v0)), v1: Math.round(m((r) => r.v1)) }; }), contacts: f.contacts, bigHits: f.bigHits, prog: stage ? +(f.prog / stage.finish).toFixed(2) : +(f.prog / total).toFixed(2) };
}

const out = [], dumps = [];
const t0 = performance.now();
for (const seed of SEEDS) {
  if (MODES.includes('solo')) for (const d of DIFFS) {
    const r = runRace([d], seed);
    const s = summarise(r.field[0], seed, 'solo'); out.push(s);
    if (r.field[0].worstDump) dumps.push({ ...s, dump: r.field[0].worstDump });
    console.log(JSON.stringify(s));
  }
  if (MODES.includes('field')) {
    const r = runRace(DIFFS, seed);
    for (const f of r.field) { const s = summarise(f, seed, 'field'); s.touchT = +r.touchT.toFixed(1); out.push(s); if (f.worstDump) dumps.push({ ...s, dump: f.worstDump }); console.log(JSON.stringify(s)); }
  }
}
const tag = `${lv}_${wx}`;
writeFileSync(OUTDIR + `/${tag}.json`, JSON.stringify(out));
writeFileSync(OUTDIR + `/${tag}.dumps.json`, JSON.stringify(dumps));
console.log(`done ${tag} in ${((performance.now() - t0) / 1000).toFixed(0)} s`);
