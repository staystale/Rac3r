// _loosemassrow.mjs (scratch): a hatch at 60 km/h through a cone row, a cone lane, a pallet-stack
// block and a log pile, headless. node tools/scratch/_loosemassrow.mjs  (LOOSEMASS=1 for the switch)
const ROOT = new URL('../../src/', import.meta.url).href;
const L = await import(ROOT + 'lab.ts');
const { createCones } = await import(ROOT + 'cones.ts');
const { DEBRIS, TOPPLES } = await import(ROOT + 'cones/coneConsts.ts');
L.setLevel('naffcar');
const DT = 1 / 120;
const mk = (kind, x, y, mass, r) => ({ kind, mode: TOPPLES.has(kind) ? 'cone' : kind, x, y, hx: x, hy: y, vx: 0, vy: 0, ang: 0, spin: 0, down: 0, moved: false, mass, r, hitCount: 0, rollDist: 0, flipPhase: 0, flipSpeed: 0, wobblePhase: 0, wobbleAmp: 0 });
const cone = (x, y) => mk('cone', x, y, 2, 0.27);
const stack = (x, y) => mk('palletstack', x, y, DEBRIS.palletstack.mass, DEBRIS.palletstack.r);
const log = (x, y) => mk('log', x, y, DEBRIS.log.mass, DEBRIS.log.r);
const pallet = (x, y) => mk('pallet', x, y, DEBRIS.pallet.mass, DEBRIS.pallet.r);
const SCEN = {
  'cone row x20 across (0.7 m)': () => Array.from({ length: 20 }, (_, i) => cone(0, (i - 9.5) * 0.7)),
  'cone lane x20 along (2 m)': () => Array.from({ length: 20 }, (_, i) => cone(i * 2, (i % 2 ? 0.5 : -0.5))),
  'pallet-stack block 3x3': () => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(stack(i * 1.4, (j - 1) * 1.4)); return o; },
  'pallet pile 4x4': () => { const o = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o.push(pallet(i * 1.3, (j - 1.5) * 1.3)); return o; },
  'log pile 6 (3 + 2 + 1)': () => [log(0, -0.9), log(0, 0), log(0, 0.9), log(1.0, -0.45), log(1.0, 0.45), log(2.0, 0)],
};
const out = [];
for (const [name, build] of Object.entries(SCEN)) for (const kmh of [60]) {
  const c = createCones(); c.list.length = 0; c.list.push(...build()); c.rebuildGrid();
  const spec = { mass: 1100, len: 4.0, wid: 1.7, lf: 1.1, lr: 1.4 };
  const v0 = kmh / 3.6, car = { x: -10, y: 0, vx: v0, vy: 0, heading: 0, yawRate: 0, spec };
  const homes = c.list.map((o) => [o.x, o.y]);
  let nan = false, inside = 0, maxV = 0, steps = 0, lastMove = 0, minCarV = v0, yawMax = 0;
  const T = 8 * 120;
  for (; steps < T; steps++) {
    car.x += car.vx * DT; car.y += car.vy * DT;
    c.step(car, DT);
    yawMax = Math.max(yawMax, Math.abs(car.yawRate));
    for (const o of c.list) {
      if (![o.x, o.y, o.vx, o.vy].every(Number.isFinite)) nan = true;
      const lx = o.x - car.x, ly = o.y - car.y;
      if (Math.abs(lx) < 1.7 && Math.abs(ly) < 0.75 && !o.flat && !['splinters', 'straw'].includes(o.kind)) inside++;
      maxV = Math.max(maxV, Math.hypot(o.vx, o.vy));
      if (o.vx || o.vy) lastMove = steps;
    }
    minCarV = Math.min(minCarV, Math.hypot(car.vx, car.vy));
    if (!Number.isFinite(car.vx)) nan = true;
  }
  const disp = c.list.slice(0, homes.length).map((o, i) => Math.hypot(o.x - homes[i][0], o.y - homes[i][1]));
  const knocked = c.list.filter((o) => o.moved).length;
  out.push(`${name} ${kmh}km/h: car loss ${((v0 - car.vx) / v0 * 100).toFixed(1)}% (${(v0 - car.vx).toFixed(2)} m/s), yaw max ${yawMax.toFixed(2)} rad/s, objects ${c.list.length}, knocked ${knocked}, spread mean ${(disp.reduce((a, b) => a + b, 0) / disp.length).toFixed(1)} max ${Math.max(...disp).toFixed(1)} m, peak obj v ${maxV.toFixed(1)} m/s, inside-car steps ${inside}, last motion at ${(lastMove * DT).toFixed(2)} s, NaN ${nan}`);
}
console.log(out.join('\n'));
