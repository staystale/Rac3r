// fh-loosesurf.mjs - ?loosesurf measurement (TODO D7). Node, no browser.
//   node tools/scratch/fh-loosesurf.mjs            runs the matrix with the switch OFF then ON (child
//                                                  processes, LOOSESURF env) and prints off | on
//   node tools/scratch/fh-loosesurf.mjs cost       the cost of a moving field, off / on alternated
//   node tools/scratch/fh-loosesurf.mjs load       every level: objects that move by themselves at load
// A: stop distance and time per kind x speed x ground (flat lab floor, ground overridden)
// B: tarmac -> ice -> tarmac crossing   C: the slope: flung up / down, and left at rest
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const mode = process.argv[2] || 'matrix';
const child = process.argv[3];

if (child === 'child') await runChild(mode);
else if (mode === 'matrix') matrix();
else if (mode === 'cost') cost();
else if (mode === 'load') load();

function runWith(on, what) {
  const env = { ...process.env }; delete env.LOOSESURF;
  if (on) env.LOOSESURF = '1';
  const run = spawnSync(process.execPath, [SELF, what, 'child'], { env, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (run.status !== 0) { console.error(run.stderr); process.exit(1); }
  return JSON.parse(run.stdout.trim().split('\n').pop());
}

function matrix() {
  const off = runWith(false, 'matrix'), on = runWith(true, 'matrix');
  for (const section of Object.keys(off)) {
    console.log('== ' + section);
    for (const key of Object.keys(off[section])) {
      const a = off[section][key], b = on[section][key];
      console.log(key.padEnd(34) + ' off ' + a + '   on ' + b);
    }
  }
}

function cost() {
  const rows = [];
  for (let round = 0; round < 3; round++) {
    for (const on of [false, true]) rows.push([on, runWith(on, 'cost')]);
  }
  for (const [on, r] of rows) console.log((on ? 'ON ' : 'OFF') + ' ' + JSON.stringify(r));
}

function load() {
  const on = runWith(true, 'load');
  for (const line of on) console.log(line);
}

async function runChild(what) {
  const L = await import('../../src/lab.ts');
  const { addStageLevels } = await import('../../src/stagegen.ts');
  const { addHighwayLevel } = await import('../../src/highway.ts');
  const { makeCar, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
  const { createCones } = await import('../../src/cones.ts');
  const { LEVEL } = await import('../../src/world/state.ts');
  const { SURFACES } = await import('../../src/world/surfaces.ts');
  const { setFloor, setRect } = await import('../../src/world/bounds.ts');
  const { resetPATCH_GRID } = await import('../../src/world/wear.ts');
  const { resetCoverField } = await import('../../src/world/coverfield.ts');
  const { heightAt, prepBumps } = await import('../../src/world/terrain.ts');
  const { STONE_KINDS } = await import('../../src/cones/stones.ts');
  addStageLevels(); addHighwayLevel();
  const farCar = makeCar('hatch-rwd'); reset(farCar, 1e5, 1e5, 0);

  const KINDS = {
    cone: { mass: 2, r: 0.27 }, tyre: { mass: 12, r: 0.42 }, tyrestack: { mass: 38, r: 0.48 },
    bale: { mass: 250, r: 0.7 }, banger: { mass: 1400, r: 1.0 }, caravan: { mass: 1800, r: 1.2 },
    barrel: { mass: 60, r: 0.3 }, stone: STONE_KINDS.stone, stonemid: STONE_KINDS.stonemid,
    cardboard: { mass: 1, r: 0.2 },
  };
  const mk = (kind, x, y, vx, vy = 0) => ({ kind, mode: 'flat', x, y, hx: x, hy: y, vx, vy,
    ang: 0, spin: 0, down: 1, moved: false, hitCount: 0, rollDist: 0, flipPhase: 0, flipSpeed: 0,
    wobblePhase: 0, wobbleAmp: 0, mass: KINDS[kind].mass, r: KINDS[kind].r });

  function ground(id) {
    L.setLevel('lab');
    // (a floor so wide that every slide lies on the one ground, fence far off)
    setFloor(4000); setRect(undefined);
    resetPATCH_GRID(); LEVEL.zones = []; LEVEL.subtrack = null; LEVEL.groundField = null;
    LEVEL.base = SURFACES[id === 'puddle' || id === 'ice' || id === 'snow' ? 'tarmac' : id];
    LEVEL.covers = LEVEL._staticCovers = id === 'puddle' || id === 'ice' || id === 'snow'
      ? [{ x: 0, y: 0, w: 4000, h: 4000, cover: id === 'puddle' ? 'wet' : id, shape: 'rect', rot: 0 }]
      : [];
    resetCoverField();
  }
  // fling one object; run until at rest (or 120 s); returns [metres, seconds]
  function fling(cones, obj) {
    cones.list.length = 0; cones.list.push(obj);
    obj._n = 0; cones.rebuildGrid();
    const x0 = obj.x, y0 = obj.y; let t = 0;
    for (; t < 120 * 120; t++) {
      cones.step(farCar, DT);
      if (!obj.vx && !obj.vy) break;
    }
    return [Math.hypot(obj.x - x0, obj.y - y0), t * DT];
  }
  const fmt = ([m, s]) => m.toFixed(1) + ' m ' + s.toFixed(1) + ' s';

  if (what === 'matrix') {
    const out = { A: {}, B: {}, C: {} };
    for (const gid of ['tarmac', 'gravel', 'grass', 'sand', 'snow', 'ice', 'puddle']) {
      ground(gid);
      const cones = createCones({ objectHits: false });
      for (const kind of Object.keys(KINDS)) for (const speed of [5, 15, 25]) {
        const obj = mk(kind, -300, 0, speed);
        cones.list.length = 0; cones.list.push(obj);
        out.A[gid.padEnd(7) + kind.padEnd(10) + speed] = fmt(fling(cones, obj));
      }
    }
    // B: tarmac, then ice from x=0..60 (a long rect), then tarmac: speed on entering and leaving
    ground('tarmac');
    LEVEL.covers = LEVEL._staticCovers = [{ x: 30, y: 0, w: 60, h: 400, cover: 'ice', shape: 'rect', rot: 0 }];
    resetCoverField();
    const cones = createCones({ objectHits: false });
    for (const kind of ['cone', 'tyre', 'banger']) {
      const obj = mk(kind, -2, 0, 15);
      cones.list.length = 0; cones.list.push(obj); obj._n = 0; cones.rebuildGrid();
      let inV = 0, outV = 0;
      for (let i = 0; i < 120 * 90 && (obj.vx || obj.vy); i++) {
        cones.step(farCar, DT);
        if (!inV && obj.x >= 0) inV = Math.hypot(obj.vx, obj.vy);
        if (!outV && obj.x >= 60) outV = Math.hypot(obj.vx, obj.vy);
      }
      out.B[kind + ' 15 m/s'] = 'x ' + obj.x.toFixed(1) + ' (ice 0..60), speed in ' + inV.toFixed(1) + ' out ' + outV.toFixed(1);
    }
    // C: the slope: a hump (r 120 m, h 25 m) laid on the lab; spots on +x where its slope is about
    // 3, 15 and 40 %; fling a cone up and down the hill, and leave one at rest there, on each ground
    const slopeAt = (x) => (heightAt(x + 0.5, 0) - heightAt(x - 0.5, 0));
    for (const gid of ['tarmac', 'grass', 'ice']) {
      ground(gid);
      LEVEL.bumps = prepBumps([{ kind: 'hump', x: 0, y: 0, r: 120, h: 25 }]);
      const spots = {};
      for (const want of [0.03, 0.15, 0.4]) {
        let bestX = 5, bestErr = 9;
        for (let x = 5; x < 118; x += 0.5) { const err = Math.abs(-slopeAt(x) - want); if (err < bestErr) { bestErr = err; bestX = x; } }
        spots[want] = bestX;
      }
      const c2 = createCones({ objectHits: false });
      for (const want of [0.03, 0.15, 0.4]) {
        const sx = spots[want], actual = -slopeAt(sx);
        for (const dir of ['downhill', 'uphill']) {
          const sign = dir === 'downhill' ? 1 : -1;
          const obj = mk('cone', sx, 0, sign * 8, 0);
          c2.list.length = 0; c2.list.push(obj);
          out.C[gid.padEnd(7) + 'slope ' + actual.toFixed(2) + ' ' + dir + ' 8 m/s'] = fmt(fling(c2, obj));
        }
        const rest = mk('cone', sx, 0, 0); c2.list.length = 0; c2.list.push(rest); rest._n = 0; c2.rebuildGrid();
        for (let i = 0; i < 120 * 20; i++) c2.step(farCar, DT);
        out.C[gid.padEnd(7) + 'slope ' + actual.toFixed(2) + ' at rest 20 s'] = 'moved ' + Math.abs(rest.x - sx).toFixed(2) + ' m';
      }
    }
    console.log(JSON.stringify(out));
  } else if (what === 'cost') {
    ground('tarmac');
    const cones = createCones({ objectHits: true });
    cones.list.length = 0;
    for (let i = 0; i < 400; i++) {
      const kind = ['cone', 'tyre', 'tyrestack', 'bale'][i % 4];
      const a = (i * 2.399) % (2 * Math.PI), speed = 5 + (i % 5) * 5;
      cones.list.push(mk(kind, (i % 20) * 1.5 - 15, Math.floor(i / 20) * 1.5 - 15, Math.cos(a) * speed, Math.sin(a) * speed));
    }
    cones.list.forEach((o, i) => { o._n = i; });
    cones.rebuildGrid();
    let moving = 0, total = 0, steps = 0;
    const times = [];
    for (let rep = 0; rep < 5; rep++) {
      // refire the field every rep so each is a full field moving
      cones.list.forEach((o, i) => { const a = (i * 2.399) % (2 * Math.PI), s = 5 + (i % 5) * 5;
        o.x = (i % 20) * 1.5 - 15; o.y = Math.floor(i / 20) * 1.5 - 15; o.vx = Math.cos(a) * s; o.vy = Math.sin(a) * s; });
      cones.rebuildGrid();
      const t0 = performance.now();
      for (let i = 0; i < 240; i++) {
        cones.step(farCar, DT);
        let m = 0; for (const o of cones.list) if (o.vx || o.vy) m++;
        moving += m; steps++;
      }
      times.push((performance.now() - t0) / 240);
    }
    console.log(JSON.stringify({ usPerStep: times.map((t) => Math.round(t * 1000)), avgMoving: Math.round(moving / steps) }));
  } else if (what === 'load') {
    const { readGround } = await import('../../src/cones/coneGround.ts');
    const lines = [];
    let totalMoved = 0, totalSteep = 0;
    for (const lv of L.LEVELS) {
      L.setLevel(lv.id);
      const cones = createCones();
      const before = cones.list.map((o) => [o.x, o.y]);
      // (read-only: objects on ground steeper than their friction, were they sliding)
      const steep = cones.list.filter((o) => { const g = readGround({ ...o, _g: undefined }); return Math.hypot(g.gx, g.gy) > g.decel; });
      totalSteep += steep.length;
      const t0 = performance.now();
      for (let i = 0; i < 120 * 3; i++) cones.step(farCar, DT);
      const moved = cones.list.filter((o, i) => Math.hypot(o.x - before[i][0], o.y - before[i][1]) > 1e-6);
      totalMoved += moved.length;
      if (cones.list.length) lines.push(lv.id.padEnd(30) + String(cones.list.length).padStart(5) + ' objects, ' + moved.length + ' moved by themselves in 3 s, ' + steep.length + ' on ground steeper than their friction'
        + (moved.length ? ' e.g. ' + moved.slice(0, 3).map((o) => o.kind + '@' + o.x.toFixed(0) + ',' + o.y.toFixed(0)).join(' ') : ''));
    }
    lines.push('TOTAL moved by themselves: ' + totalMoved + ', on too-steep ground: ' + totalSteep);
    console.log(JSON.stringify(lines));
  }
  process.exit(0);
}
