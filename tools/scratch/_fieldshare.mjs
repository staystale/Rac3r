// _fieldshare.mjs: the share of each material of the Dakar field over a 6 km x 1 km area
const { makeGroundField } = await import('../../src/world/groundfield.ts');
const { dakarField } = await import('../../src/dakarfield.ts');
for (const seed of [1101, 2207, 3313]) {
  const field = makeGroundField(dakarField(seed, []));
  const count = {}; let n = 0;
  for (let x = 0; x < 6000; x += 6) for (let y = 0; y < 1000; y += 6) { const id = field.idAt(x, y) || 'hardpan'; count[id] = (count[id] || 0) + 1; n++; }
  console.log(seed, Object.entries(count).map(([k, v]) => `${k} ${(100 * v / n).toFixed(0)}%`).join('  '));
}
