// _handcheck.mjs - THE ROADSIDE ON A RIGHT-HAND ROAD (Stockholm): the boards laid at sharp bends
// point the way the road turns, the street lamps' arms reach over the road, an off-slip (where one is) leaves it.
const L = await import('../../src/lab.ts'), H = await import('../../src/highway.ts'), V = await import('../../src/vehicle.ts');
H.addHighwayLevel(); L.setLevel('highway'); const level = L.LEVEL; let bad = 0;
const turnTo = (ang) => Math.atan2(Math.sin(ang), Math.cos(ang));
for (const [scenery, road] of [['countryside', 'twisty'], ['stockholm', 'twisty'], ['canyon', null], ['countryside', 'motorway'], ['stockholm', 'motorway']]) {
  const seen = { board: [0, 0], lamp: [0, 0], slip: [0, 0] }, done = new Set();
  for (const seed of [3, 7]) {
    level.seed = seed; level.roadType = null; H.setHighwayPreset(level, road ?? 'canyon', scenery); H.resetHighway(level);
    const car = V.makeCar('hatch-rwd'); let dist = H.roadFrame(level, level.spawn.x, level.spawn.y, null).s, gone = 0;
    for (let k = 0; k < 900; k++) {
      dist += 5; const pose = H.roadPose(level, dist, level._hw.geo.centres[0]); V.reset(car, pose.x, pose.y, pose.h); const slid = H.stepHighway(level, car); dist -= slid; gone += slid;
      if (k % 30) continue;
      const tell = (kind, where, ok) => { const key = [scenery, seed, kind, Math.round(where + gone)].join(); if (!done.has(key)) { done.add(key); seen[kind][ok ? 0 : 1]++; } };
      for (const obj of level.cones ?? []) if (obj.kind === 'chevron' && obj._s) {
        const from = H.roadPose(level, obj._s - 15, 0), on = H.roadPose(level, obj._s, 0), to = H.roadPose(level, obj._s + 15, 0);
        const bend = turnTo(to.h - from.h); if (Math.abs(bend) > 0.02) tell('board', obj._s, Math.sin((obj.rot ?? obj.ang) - on.h) * bend > 0);
      }
      for (const lamp of level.lamps ?? []) if (!lamp.twin && lamp._s) {
        const post = H.roadFrame(level, lamp.x, lamp.y, lamp._s), tip = H.roadFrame(level, lamp.x + Math.cos(lamp.rot) * 2.4, lamp.y + Math.sin(lamp.rot) * 2.4, lamp._s);
        tell('lamp', lamp._s, Math.abs(tip.off) < Math.abs(post.off));
      }
      for (const prop of level.props ?? []) if (prop.kind === 'slip' && prop.type && prop.line?.length > 1) {
        const at = (n) => H.roadFrame(level, prop.line[n][0], prop.line[n][1], prop._s + n * 10).off;
        const last = Math.min(12, prop.line.length - 1); tell('slip', prop._s, Math.sign(at(last)) === Math.sign(at(0)) && Math.abs(at(last)) > Math.abs(at(0)));
      }
    }
  }
  const words = Object.entries(seen).map(([kind, [good, wrong]]) => { bad += wrong; return `${kind}s right ${good}, wrong ${wrong}`; });
  console.log(`${scenery} ${road ?? ''}: ${words.join('; ')}`);
}
console.log(bad ? 'FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
