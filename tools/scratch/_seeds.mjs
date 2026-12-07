process.env.DAKAR = '1';
const { buildDakar } = await import('../../src/dakar.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
const { createHash } = await import('node:crypto');
for (const seed of [5, 77, 999, 4242]) {
  const mk = () => buildDakar({ id: 'x', name: 'x', seed, hour: 10 });
  const lv = mk(), again = mk(), half = lv.subtrack.width / 2;
  const hash = (l) => createHash('sha1').update(JSON.stringify([l.props, l.cones, l.bumps, l.patches, l.covers, l.dakar.landmarks])).digest('hex').slice(0, 10);
  const onRoute = [...lv.cones, ...lv.props.filter((p) => p.kind !== 'flag' && p.kind !== 'gatepole')].filter((o) => querySubtrack(lv.subtrack, o.x, o.y).dist < half + 1).length;
  console.log('seed', seed, 'km', (lv.stage.finish / 1000).toFixed(2), 'props', lv.props.length, 'bumps', lv.bumps.length, 'patches', lv.patches.length, 'covers', lv.covers.length, 'gates', lv.dakar.gates.length, 'objects on the route', onRoute, 'same twice', hash(lv) === hash(again));
}
