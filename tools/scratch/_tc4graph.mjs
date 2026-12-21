// _tc4graph.mjs - which roads the learner traffic's road graph keeps (it cuts dead-end spurs: a car
// there could never turn round, the learners do not reverse out). TCLAYOUT4=1 TCMAP=1 node ...
const { buildTestCentre } = await import('../../src/world/levels/testcentre.ts');
const { roadGraphOf } = await import('../../src/ai/roadGraph.ts');
const level = buildTestCentre();
const graph = roadGraphOf(level);
console.log('lanes', level.lanes.length, 'graph nodes', graph.nodes.length, 'road m', Math.round(graph.totalM));
const kept = new Set(graph.nodes.map((node) => node.road));
const names = [];
const spots = [['forecourt north road', -100, -140], ['service road', -150, -50], ['stub', -163, -14], ['T-head bar', -176, -14],
  ['skid pan road', -100, 25], ['Park St side street', 84, 75], ['west road', -272, 0], ['west bar', -285, -4],
  ['Oak Close', -255, -40], ['Oak loop', -256, -120], ['cul-de-sac', -224, -120], ['Elm Road', -255, 80], ['feeder', -235, 0],
  ['car park B road', 16, -133.5], ['supermarket road', 188, -90.55]];
for (const [name, x, y] of spots) {
  let best = Infinity;
  for (const node of graph.nodes) best = Math.min(best, Math.hypot(node.x - x, node.y - y));
  console.log(name.padEnd(22), best < 4 ? 'IN the learners\' graph' : 'cut (nearest node ' + best.toFixed(0) + ' m)');
}
// every lane: how many of its nodes the graph kept (0 = cut: no learner drives it)
const count = new Map();
for (const node of graph.nodes) count.set(node.road, (count.get(node.road) || 0) + 1);
level.lanes.forEach((lane, i) => {
  const a = lane.pts[0], b = lane.pts[lane.pts.length - 1];
  const f = (p) => `(${p[0].toFixed(0)},${p[1].toFixed(0)})`;
  if (lane.pts.length > 12 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1) return;   // a loop
  console.log(`lane ${String(i).padStart(2)} ${f(a)} -> ${f(b)} w${lane.width}: ${count.get(i) || 0} nodes kept`);
});
