// _driftai.mjs - the AI on the drift track (?drift, node only): one AI car alone, a drift event asking.
// DRIFT=1 DIFF=4 LAPS=3 CAR=drift-s13 SEAT=0 TSEED=3 node tools/scratch/_driftai.mjs [level]
// One JSON line: laps, lap times, mean angle (while sliding), % of the time in a drift, spins, offs,
// score per lap (ai/driftScore.ts).
process.env.DRIFT = '1';
if (process.env.OF) globalThis.__OF = Number(process.env.OF);
for (const [key, name] of [['FL', '__FL']]) if (process.env[key]) globalThis[name] = Number(process.env[key]);
const LEVEL_ID = process.argv[2] || 'ebisoo';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { racingLine } = await import('../../src/ai/line.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
const { newDriftScore, scoreStep } = await import('../../src/ai/driftScore.ts');
const { GAINS } = await import('../../src/ai/driftControl.ts');
const { clampWorld } = await import('../../src/world/crossings.ts');   // the world's barriers (FENCE=0: none, the old fitting)
const { hit: damageHit } = await import('../../src/damage.ts');
const FENCE = process.env.FENCE !== '0'; let wallHits = 0, wallFirst = null;
Object.assign(GAINS, JSON.parse(process.env.G || '{}'));
L.setLevel(LEVEL_ID); L.clearWear();
const level = L.LEVEL, sub = level.subtrack, line = racingLine(level);
const car = makeCar(process.env.CAR || 'drift-s13');
const startIdx = Number(process.env.START ?? 0);
reset(car, line.pts[startIdx].x, line.pts[startIdx].y, line.pts[startIdx].h);
const diff = Number(process.env.DIFF ?? 4);
const traits = aiTraits(diff, Number(process.env.SEAT ?? 0), 1, Number(process.env.TSEED ?? 3));
const drv = createAIDriver(level, traits);
const LAPS = Number(process.env.LAPS ?? 3), event = process.env.NODRIFT ? undefined : { ...level.drift, angle: Number(process.env.ANGLE ?? level.drift.angle) };
const score = newDriftScore(), lapScores = [], lapTimes = [];
const STILL_S = 5; let stillT = 0, resets = 0;
let time = 0, lastLap = drv.state.lap, lapStart = 0, spins = 0, spun = false, offs = 0, wasOff = false;
const zs = (level.drift?.zones || []).map(() => 0); const zoneOf = (a) => (level.drift?.zones || []).findIndex((z) => { let r = a - z.at; r -= Math.round(r / sub.totalDist) * sub.totalDist; return Math.abs(r) <= z.len / 2; });
let slowD = 0;
let slideT = 0, angSum = 0, n = 0, inD = 0, lapPts0 = 0, vsum = 0;
const { EBISOO_CLIP_M } = await import('../../src/world/levels/drifttrack.ts');
const apexLat = () => EBISOO_CLIP_M;
while (time < 600 && lapTimes.length < LAPS + 1) {
  const vx0 = car.vx, vy0 = car.vy;
  if (FENCE) { clampWorld(car, dt); if (Math.hypot(car.vx - vx0, car.vy - vy0) > 0.5) { wallHits++; wallFirst ??= { t: +time.toFixed(1), d: Math.round(querySubtrack(sub, car.x, car.y).trackDist), v: +Math.hypot(vx0, vy0).toFixed(1) }; } damageHit(car, vx0, vy0); }
  L.applyGround(car, dt);
  const input = drv.drive(car, dt, { cars: [], lap: Math.max(2, drv.state.lap), laps: 9, drift: event });
  step(car, input, dt); time += dt;
  // the game's put-back: a car nearly still for STILL_S s is set on the line again
  stillT = Math.hypot(car.vx, car.vy) < 0.6 && time > 3 ? stillT + dt : 0;
  if (stillT > STILL_S) { const at = line.pts[drv.state.i ?? 0]; reset(car, at.x, at.y, at.h); drv.relocate(); resets++; stillT = 0; }
  if (drv.state.lap !== lastLap) { lastLap = drv.state.lap; lapTimes.push(+(time - lapStart).toFixed(1)); lapStart = time; lapScores.push(+(score.points - lapPts0).toFixed(0)); lapPts0 = score.points; }
  if (lapTimes.length < 1 && !process.env.LAP1) continue;   // lap 1 is the standing start: not counted
  const speed = Math.hypot(car.vx, car.vy), hit = querySubtrack(sub, car.x, car.y);
  const co = Math.cos(car.heading), si = Math.sin(car.heading);
  const beta = Math.atan2(-car.vx * si + car.vy * co, Math.max(1, car.vx * co + car.vy * si));
  // + into the bend: the sign of the yaw
  const side = Math.sign(car.yawRate) || 1, angle = -side * beta;
  const diffAng = Math.abs(Math.atan2(Math.sin(car.heading - Math.atan2(car.vy, car.vx)), Math.cos(car.heading - Math.atan2(car.vy, car.vx))));
  const isSpun = diffAng > 1.22 && speed > 3;
  if (isSpun && !spun) spins++; spun = isSpun;
  const off = Math.abs(hit.lateral ?? hit.off ?? 0) > sub.width / 2; if (off && !wasOff) offs++; wasOff = off;
  scoreStep(score, event || { angle: 0.35, zones: level.drift?.zones }, { angle, speedMs: speed, along: hit.trackDist ?? hit.dist, lateral: side * (hit.side === 'left' ? hit.dist : -hit.dist), lap: sub.totalDist, spun: isSpun }, dt, apexLat());
  if (process.env.TRACE && lapTimes.length >= 1 && (hit.trackDist ?? hit.dist) >= Number(process.env.D0 ?? 0) && (hit.trackDist ?? hit.dist) <= Number(process.env.D1 ?? 1e9) && Math.abs(time % Number(process.env.TR ?? 0.5)) < dt) { const dd = drv.state.drift; console.log(time.toFixed(1), "d@", Math.round(hit.trackDist ?? hit.dist), dd?.phase, "d", dd ? (dd.angle * 57.3).toFixed(0) : "-", "aim", dd ? (dd.aim * 57.3).toFixed(0) : "-", "v", speed.toFixed(1), "vW", dd ? dd.vWant.toFixed(1) : "-", "R", dd ? Math.round(1 / (dd.kappa || 1e-9)) : "-", "x", dd ? dd.cross.toFixed(1) : "-", "str", input.steer.toFixed(2), "thr", input.throttle.toFixed(2), "br", input.brake.toFixed(2), "hb", input.handbrake, "yaw", car.yawRate.toFixed(2), "sR", (car.t.slipR || 0).toFixed(2), "dl", car.delta.toFixed(2)); }
  if (angle > 0.26 && speed * 3.6 > 50) { const zi = zoneOf(hit.trackDist ?? hit.dist); if (zi >= 0) zs[zi] += dt; }
  if (process.env.PH) { const dd = drv.state.drift; if (dd && dd.phase !== globalThis.__lp) { console.log(time.toFixed(1), "d@", Math.round(hit.trackDist ?? hit.dist), globalThis.__lp, "->", dd.phase, "d", (dd.angle * 57.3).toFixed(0), "aim", (dd.aim * 57.3).toFixed(0), "v", speed.toFixed(1), "vW", dd.vWant.toFixed(1), "R", Math.round(1 / (dd.kappa || 1e-9))); globalThis.__lp = dd.phase; } }
  if (angle > 0.26 && speed > 8) slowD++;
  n++; vsum += speed; if (angle > 0.26 && speed * 3.6 > 50) { inD++; angSum += angle; }
}
console.log(JSON.stringify({ level: LEVEL_ID, diff, skill: +traits.skill.toFixed(2), laps: lapTimes.length - 1, lapTimes, meanAngDeg: +(inD ? angSum / inD * 57.3 : 0).toFixed(1), driftPct: +(100 * inD / Math.max(1, n)).toFixed(0), slidePct: +(100 * slowD / Math.max(1, n)).toFixed(0), spins, offs, scorePerLap: lapScores, speedKmh: +(3.6 * vsum / Math.max(1, n)).toFixed(0), zoneHits: score.zoneHits, resets, zoneSlideS: zs.map((v) => +v.toFixed(1)), fence: FENCE, wallHits, wallFirst }));
if (process.env.WHERE) {
  const hit = querySubtrack(sub, car.x, car.y);
  console.log('END at', car.x.toFixed(1), car.y.toFixed(1), 'lat', JSON.stringify({ d: hit.dist, td: hit.trackDist }), 'v', Math.hypot(car.vx, car.vy).toFixed(2), 'hdg', car.heading.toFixed(2));
  for (const p of level.props || []) if (Math.hypot(p.x - car.x, p.y - car.y) < 14) console.log('prop', p.kind, p.x.toFixed(1), p.y.toFixed(1));
  for (const c of level.cones || []) if (Math.hypot(c.x - car.x, c.y - car.y) < 8) console.log('cone', c.x.toFixed(1), c.y.toFixed(1));
  for (const b of level.barriers || []) for (const q of b.pts) if (Math.hypot(q[0] - car.x, q[1] - car.y) < 10) console.log('barrier', b.kind, q);
}
