// n25-corners.mjs - a drift level's bends and zones: LEVEL=mayhem-drift node tools/scratch/n25-corners.mjs
process.env.MOREDRIFT = '1';
const L = await import('../../src/lab.ts');
L.setLevel(process.env.LEVEL);
const lv = L.LEVEL, sub = lv.subtrack;
console.log('lap', sub.totalDist.toFixed(1), 'width', sub.width);
for (const zone of lv.drift.zones) console.log('zone at', zone.at.toFixed(0), 'len', zone.len);
console.log('barriers', lv.barriers.map((b) => b.kind + ':' + b.pts.length).join(' '));
console.log('props', lv.props.map((p) => p.kind).join(','));
console.log('spawn', JSON.stringify(lv.spawn));
