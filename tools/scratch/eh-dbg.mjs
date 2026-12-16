process.env.TCMAP = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK ??= '1';
const { reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { findRoute, buildRoute } = await import('../../src/ai/roadRoute.ts');
const { nearestNode } = await import('../../src/ai/roadGraph.ts');
const { stage } = await import('./eh-stage.mjs');
L.setLevel('testcentre'); const level = L.LEVEL;
const traffic = createTraffic({ rnd: parkMiller(11) }); traffic.reset(null, 0);
const { world, A, B } = stage({ findRoute, buildRoute, nearestNode, reset }, traffic, level, process.argv[2]);
const f = (c) => `${c.car.x.toFixed(0)},${c.car.y.toFixed(0)} v${Math.hypot(c.car.vx, c.car.vy).toFixed(1)}${c.holding ? 'H' : ''}`;
for (const c of [A, B]) console.log("route", c.route.nodes.map((n) => world.graph.nodes[n]).filter((q, i) => i % 3 === 0).map((q) => q.x.toFixed(0) + "," + q.y.toFixed(0) + "/r" + q.road).join(" "));
console.log('A gates', JSON.stringify(A.route.gates.map((g) => [g.stopIdx, g.entryIdx, !!g.rule, g.sense])), 'n', A.route.n, 'nodes', A.route.nodes.length);
console.log('B gates', JSON.stringify(B.route.gates.map((g) => [g.stopIdx, g.entryIdx, !!g.rule, g.sense])), 'n', B.route.n);
const { makeCar } = await import("../../src/vehicle.ts"); const pl = makeCar("hatch-fwd"); pl.spec = { ...pl.spec, id: "player" }; reset(pl, -280, -210, 0);
let t = 0; while (t < +(process.argv[3] || 12)) { traffic.step(DT, { player: pl, others: [], visible: () => true, held: false }); t += DT; if (Math.abs(t * 2 - Math.round(t * 2)) < DT) console.log(t.toFixed(1), 'A', f(A), ' B', f(B)); }
process.exit(0);
