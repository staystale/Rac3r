// _dakarsalt.mjs - WHERE DAKAR'S SALT PANS ARE (scratch): for each Dakar stage, the share of the
// ground within 30 m of the route that is salt (the ground field's idAt), and the first spots.
// SALTSPLIT=1 node tools/scratch/_dakarsalt.mjs
const L = await import('../../src/lab.ts');
for (const id of ['dakar-1', 'dakar-2', 'dakar-3', 'dakar-4', 'dakar-5', 'dakar-6']) {
  L.setLevel(id);
  const level = L.LEVEL, field = level.groundField, route = (level.subtrack && (level.subtrack.pts || level.subtrack.points || level.subtrack)) || [];
  if (!field) { console.log(id, 'no ground field'); continue; }
  let all = 0, salt = 0, concrete = 0;
  const spots = [];
  for (let i = 0; i < route.length; i += 4) {
    const point = route[i];
    for (let side = -30; side <= 30; side += 6) {
      const x = point.x + side, y = point.y;
      const ground = field.idAt(x, y);
      all++;
      if (ground === 'salt') { salt++; if (spots.length < 3) spots.push([Math.round(x), Math.round(y), i]); }
      if (ground === 'concrete') concrete++;
    }
  }
  console.log(id, 'samples', all, 'salt', (100 * salt / all).toFixed(2) + '%', 'concrete',
    (100 * concrete / all).toFixed(2) + '%', 'first salt spots', JSON.stringify(spots));
}
process.exit(0);
