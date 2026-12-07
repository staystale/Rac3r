import * as L from '../../src/lab.ts';
L.setLevel(process.argv[2] || 'sst-lalively');
for (const prop of L.LEVEL.props || []) {
  if (['tunnel', 'bridge'].includes(prop.kind)) console.log(prop.kind, prop.x?.toFixed(0), prop.y?.toFixed(0), 'rot', prop.rot?.toFixed(2), 'wid', prop.wid, 'len', prop.len, 'w', prop.w, 'h', prop.h, 'look', prop.look, prop.track ? 'track' : '');
}
console.log('lanes', (L.LEVEL.lanes || []).map((l) => `${l.name || '?'} w${l.width} n${l.pts.length}`).join('; '));
console.log('props', (L.LEVEL.props || []).length, 'barriers', (L.LEVEL.barriers || []).length, 'cones', (L.LEVEL.cones || []).length, 'bounds', JSON.stringify(L.LEVEL.bounds));
