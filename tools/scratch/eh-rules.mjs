// eh-rules.mjs - THE RULES AND THE CURVE (?tcrules, worker EH): the Test Centre's learner traffic at
// 100 % with a fixed target of N cars moving, for S seconds of site time, node, per seed. Prints
// per run: moving over time, jams (still over 10 s / 60 s), put-backs, contacts, give-way waits
// (mean, max), parked, ms per physics step, and what a DRIVING PLAYER sees (cars moving within
// 100 m, and in a screen-shaped box, on the lap road and near junctions).
// TCRULES=1 TCBUSY=1 node tools/scratch/eh-rules.mjs <targets=15,20> [seeds=2] [seconds=600] [mode=lap|tour|none]
process.env.TCMAP = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK ??= '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact, carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const { BUSY_TOP, RULES_TOP } = await import('../../src/ai/roamBusy.ts');
const { roadGraphOf } = await import('../../src/ai/roadGraph.ts');
const { findRoute } = await import('../../src/ai/roadRoute.ts');
const LIST = (process.argv[2] || '15').split(','), SEEDS = +(process.argv[3] || 2), SECS = +(process.argv[4] || 600);
const MODE = process.argv[5] || 'lap', FIRST = +(process.argv[6] || 1);
// metres seen on a 844x390 screen at zoom 1 (844 / 17.3 by 390 / 17.3) and at the zoomed-out speed view
const SEE = [[48.8, 22.5], [81, 37.5]];
L.setLevel('testcentre');
const level = L.LEVEL;
const graph = roadGraphOf(level);
const ring = level.subtrack.pts;
const PLAYER_MPS = 12;
const hasLink = graph.nodes.map((node) => node.out.some((edge) => edge.link));
const junctions = graph.nodes.filter((node, i) => hasLink[i]);
/** The player's path: the ring, or a tour over the graph between random far nodes. */
function playerPath(seed) {
  if (MODE === 'lap') return ring.map((point) => [point.x, point.y]);
  const rnd = parkMiller(seed * 31 + 5);
  const pts = []; let at = Math.floor(rnd() * graph.nodes.length), came = -1;
  for (let leg = 0; leg < 12; leg++) {
    const goal = Math.floor(rnd() * graph.nodes.length);
    const route = findRoute(graph, at, came, goal, Math.floor(rnd() * 1e9));
    if (!route) continue;
    for (const index of route) pts.push([graph.nodes[index].x, graph.nodes[index].y]);
    came = route[route.length - 2]; at = route[route.length - 1];
  }
  return pts;
}
const out = [];
for (const entry of LIST) for (let seed = FIRST; seed < FIRST + SEEDS; seed++) {
  const target = +entry;
  BUSY_TOP.moving = [target, target]; RULES_TOP[0] = target; RULES_TOP[1] = target;
  const traffic = createTraffic({ rnd: parkMiller(seed * 7919) });
  traffic.reset(null, 0);
  traffic.parkBays(level.bays);
  traffic.startRoam(level, 1);
  const world = traffic.roamWorld();
  if (!world) { console.log(JSON.stringify({ entry, seed, none: true })); continue; }
  const path = MODE === 'none' ? [[-280, -210]] : playerPath(seed);
  const player = makeCar('hatch-fwd');
  player.spec = { ...player.spec, id: 'player' };
  reset(player, path[0][0], path[0][1], 0);
  let pathAt = 0, pathFrac = 0;
  const touch = new Map(), still = new Map();
  let contacts = 0, playerContacts = 0, t = 0, steps = 0, wall = 0, stuck10 = 0, stuck60 = 0, worst = 0, maxTick = 0;
  let movSum = 0, movN = 0, movMin = 1e9, movMax = 0, parkSum = 0, parkN = 0, nextSample = 1;
  const seeA = { all: [], near: [], box: [[], []], boxJ: [[], []], j: [] };
  const ticks = [];
  while (t < SECS) {
    if (MODE !== 'none') {
      // the player is driven along its path at PLAYER_MPS (placed, not simulated)
      let move = PLAYER_MPS * DT;
      while (move > 0) {
        const a = path[pathAt % path.length], b = path[(pathAt + 1) % path.length];
        const seg = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const left = seg * (1 - pathFrac);
        if (move < left) { pathFrac += move / seg; move = 0; } else { move -= left; pathAt++; pathFrac = 0; }
      }
      const a = path[pathAt % path.length], b = path[(pathAt + 1) % path.length];
      player.x = a[0] + (b[0] - a[0]) * pathFrac; player.y = a[1] + (b[1] - a[1]) * pathFrac;
      player.heading = Math.atan2(b[1] - a[1], b[0] - a[0]);
      player.vx = Math.cos(player.heading) * PLAYER_MPS; player.vy = Math.sin(player.heading) * PLAYER_MPS;
    }
    const t0 = performance.now();
    traffic.step(DT, { player, others: [], visible: () => true, held: false });
    const took = performance.now() - t0;
    wall += took; maxTick = Math.max(maxTick, took); ticks.push(took);
    if (MODE === 'none') step(player, { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 }, DT);
    const all = [player, ...traffic.cars];
    carContacts(all);
    t += DT; steps++;
    if (steps % 12 === 0) {
      for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
        if (Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) > 7) continue;
        const key = a + ':' + b;
        if (carContact(all[a], all[b]) && t - (touch.get(key) ?? -9) > 1) { touch.set(key, t); if (a === 0) playerContacts++; else contacts++; }
      }
      for (const rc of world.cars) {
        const ph = parkStateOf(rc.host).phase;
        const speed = Math.hypot(rc.car.vx, rc.car.vy);
        const st = still.get(rc) ?? { s: 0, ep10: false, ep60: false };
        still.set(rc, st);
        if (ph !== 'stand' && speed < 0.3 && !rc.isLeaving) st.s += 12 * DT; else { st.s = 0; st.ep10 = false; st.ep60 = false; }
        if (st.s > 10 && !st.ep10) { st.ep10 = true; stuck10++; }
        if (st.s > 60 && !st.ep60) { st.ep60 = true; stuck60++; }
        worst = Math.max(worst, st.s);
      }
    }
    if (t >= nextSample) {
      nextSample += 1;
      const parked = traffic.parked.length + world.cars.filter((rc) => parkStateOf(rc.host).phase === 'stand' && !rc.isLeaving && rc.parkedAt > 0).length;
      parkSum += parked; parkN++;
      if (t > 120) {
        const moving = world.balance.moving;
        movSum += moving; movN++; movMin = Math.min(movMin, moving); movMax = Math.max(movMax, moving);
        if (MODE !== 'none') {
          // what the player sees: cars moving (engine on, not asleep in a bay), near and in the screen box
          const live = world.cars.filter((rc) => !(parkStateOf(rc.host).phase === 'stand' && !rc.isLeaving && rc.parkedAt > 0));
          const cos = Math.cos(player.heading), sin = Math.sin(player.heading);
          let near = 0; const box = [0, 0];
          for (const rc of live) {
            const dx = rc.car.x - player.x, dy = rc.car.y - player.y;
            if (Math.hypot(dx, dy) < 100) near++;
            const along = dx * cos + dy * sin, side = -dx * sin + dy * cos;
            SEE.forEach(([w, h], k) => { if (Math.abs(along) < w / 2 && Math.abs(side) < h / 2) box[k]++; });
          }
          let nearJ = false;
          for (const node of junctions) if (Math.hypot(node.x - player.x, node.y - player.y) < 40) { nearJ = true; break; }
          seeA.all.push(near); seeA.box[0].push(box[0]); seeA.box[1].push(box[1]);
          if (nearJ) { seeA.j.push(near); seeA.boxJ[0].push(box[0]); seeA.boxJ[1].push(box[1]); }
        }
      }
    }
  }
  const s = world.stats, mean = (arr) => (arr.length ? +(arr.reduce((p, q) => p + q, 0) / arr.length).toFixed(2) : null);
  ticks.sort((p, q) => p - q);
  out.push({ target, seed, mode: MODE, movingAfter120: { min: movMin, mean: +(movSum / Math.max(1, movN)).toFixed(1), max: movMax },
    parkedMean: +(parkSum / Math.max(1, parkN)).toFixed(0), parkedShare: +(parkSum / Math.max(1, parkN) / level.bays.length).toFixed(2),
    stuck10, stuck60, worstStill: +worst.toFixed(0), putBacks: s.stuckPutBacks, contacts, playerContacts,
    holds: s.holds, holdMeanS: +(s.holdEndSeconds / Math.max(1, s.holdEnds)).toFixed(2), holdMaxS: +s.holdMaxS.toFixed(1), holdTimeouts: s.holdTimeouts,
    yields: s.yields, legs: s.legs, wakes: s.wakes,
    see100: { mean: mean(seeA.all), min: Math.min(...seeA.all, 99), j: mean(seeA.j) },
    seeBox1: { mean: mean(seeA.box[0]), j: mean(seeA.boxJ[0]) }, seeBox06: { mean: mean(seeA.box[1]), j: mean(seeA.boxJ[1]) },
    msStep: +(wall / steps).toFixed(3), p99Ms: +ticks[Math.floor(ticks.length * 0.99)].toFixed(2), maxMs: +maxTick.toFixed(1), wallS: +(wall / 1000).toFixed(1) });
  console.log(JSON.stringify(out[out.length - 1]));
}
process.exit(0);
