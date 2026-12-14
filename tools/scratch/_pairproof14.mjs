// proof for car batch 14's pairs (the roster cars' race builds too): a player's road car upgraded to the rally spec enters the
// rally / 4WD turbo class (buildClassAt) and the class's AI field has the rally rows
// MANTA400=1 PUG206=1 XSARAKIT=1 POLORX=1 node tools/scratch/_pairproof14.mjs
const { buildClassAt, classMates, classLabel, carClassOf } = await import('../../src/carclass.ts');
const { stockLevels, rallyLevels, rallyBuildSpec, levelsOf } = await import('../../src/carlevels.ts');
const { ROSTER } = await import('../../src/cars.ts');
for (const id of ['vaxhaul-manta400', 'pugoat-206', 'citrone-xsarah', 'pollo-6r']) {
  const road = levelsOf(id), rally = rallyLevels(id);
  const roadClass = carClassOf(id);
  console.log(id, 'road levels', JSON.stringify(road), 'road class', classLabel(roadClass),
    'enters at stock:', buildClassAt(id, road) ? 'YES' : 'no');
  const atRally = buildClassAt(id, rally);
  console.log('  rally levels', JSON.stringify(rally), '->', atRally ? atRally.family + ' / ' + classLabel(atRally) : 'NO CLASS');
  const mates = classMates(id, rally);
  console.log('  field', mates.join(', '));
  const spec = rallyBuildSpec(id, rally);
  const row = ROSTER.find((r) => r.id === id);
  console.log('  rally box drive', spec.drive, 'road drive', row.drive, 'final', spec.finalDrive.toFixed(2),
    'gears', spec.gears.length);
  const partial = { ...rally, engine: 6 };
  console.log('  engine 6 enters:', buildClassAt(id, partial) ? 'yes' : 'no');
}
