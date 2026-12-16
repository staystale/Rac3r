// di-graph.mjs - THE ROAD GRAPH PICTURE (?tctraffic): the level's roads as the graph sees them.
// node tools/scratch/di-graph.mjs <out.png>
process.env.TCMAP = '1'; process.env.TCTRAFFIC = '1'; process.env.PARKEDSYS ??= '1';
const L = await import('../../src/lab.ts');
const { roadGraphOf } = await import('../../src/ai/roadGraph.ts');
const { makeCanvas } = await import('./di-png.mjs');
L.setLevel('testcentre');
const level = L.LEVEL, graph = roadGraphOf(level);
const box = { x0: -310, y0: -230, x1: 310, y1: 230 }, cv = makeCanvas(box, 2);
for (const lane of level.lanes) for (let i = 1; i < lane.pts.length; i++) cv.line(lane.pts[i - 1][0], lane.pts[i - 1][1], lane.pts[i][0], lane.pts[i][1], lane.width, [225, 225, 225]);
for (const bay of level.bays) cv.point(bay.x, bay.y, 1.5, bay.carId ? [150, 150, 200] : [190, 220, 190]);
graph.nodes.forEach((node, i) => { for (const edge of node.out) { const to = graph.nodes[edge.to]; cv.line(node.x, node.y, to.x, to.y, 0.8, edge.link ? [220, 0, 0] : [0, 90, 200]); } });
graph.nodes.forEach((node) => cv.point(node.x, node.y, 1.4, [0, 0, 0]));
cv.save(process.argv[2] || 'di-graph.png');
console.log(JSON.stringify({ nodes: graph.nodes.length, roads: graph.roads.length, totalM: Math.round(graph.totalM) }));
