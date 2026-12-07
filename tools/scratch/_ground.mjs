// _ground.mjs: the ground's height round a spot (rows y, columns x, m above the road's rise): X Y R STEP
process.env.TURINI = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const terrain = await import('../../src/world/terrain.ts');
setLevel('turini');
const X = Number(process.env.X), Y = Number(process.env.Y), R = Number(process.env.R || 8), S = Number(process.env.STEP || 2);
const fn = (x, y) => terrain.bumpAt(x, y, false);

for (let y = Y - R; y <= Y + R; y += S) {
  let row = (y).toFixed(0).padStart(5) + ' ';
  for (let x = X - R; x <= X + R; x += S) row += fn(x, y).toFixed(1).padStart(6);
  console.log(row);
}
