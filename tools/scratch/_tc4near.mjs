// _tc4near.mjs - list what the Test Centre level holds near a spot. TCMAP=1 TCMISSIONS2=1 TCEXAMINER=1 node ...
const { buildTestCentre } = await import('../../src/world/levels/testcentre.ts');
const L = buildTestCentre();
const [cx, cy, r] = [+process.argv[2], +process.argv[3], +process.argv[4] || 12];
const near = (x, y) => Math.abs(x - cx) < r && Math.abs(y - cy) < r;
for (const k of Object.keys(L)) {
  const a = L[k]; if (!Array.isArray(a) || k === 'lanes') continue;
  for (const o of a) {
    if (o && typeof o.x === 'number' && near(o.x, o.y)) console.log(k, JSON.stringify(o).slice(0, 170));
    else if (o && Array.isArray(o.pts) && o.pts.some((p) => near(p[0] ?? p.x, p[1] ?? p.y))) console.log(k, JSON.stringify(o).slice(0, 150));
  }
}
