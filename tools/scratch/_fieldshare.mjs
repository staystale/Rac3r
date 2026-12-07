// _fieldshare.mjs: the share of each material of a Dakar-style field over a 6 km x 1 km area
const { makeGroundField } = await import('../../src/world/groundfield.ts');
const T = process.env.T ? JSON.parse(process.env.T) : [0.40, 0.46, 0.56, 0.64];
const field = makeGroundField({ seed: 1101, layers: [
  { scaleM: 160, octaves: 3, seedShift: 0, edge: 0.025, bands: [{ below: T[0], surface: 'sand' }, { below: T[1], surface: 'gravel' }, { below: T[2], surface: null }, { below: 9, surface: 'broken' }] },
  { scaleM: 110, octaves: 2, seedShift: 7, edge: 0.03, bands: [{ below: 0.745, surface: null }, { below: 9, surface: 'concrete' }] }] });
const count = {}; let n = 0;
for (let x = 0; x < 6000; x += 6) for (let y = 0; y < 1000; y += 6) { const id = field.idAt(x, y) || 'hardpan'; count[id] = (count[id] || 0) + 1; n++; }
console.log(Object.entries(count).map(([k, v]) => `${k} ${(100 * v / n).toFixed(0)}%`).join('  '));
