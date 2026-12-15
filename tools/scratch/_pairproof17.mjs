// proof for car batch 17's three race builds: each road version upgraded to its race levels enters
// its class (buildClassAt: Rally4 / R2 for the Twingo and the Fiester, Folkrace for the Passatt),
// does not at stock, and its class's field holds the other builds.
// TWINGO=1 FIESTAR4=1 PASSATTFR=1 RACEGRIP=1 BUILDLIST=1 node tools/scratch/_pairproof17.mjs
const { buildClassAt, classMates, classLabel, carClassOf } = await import('../../src/carclass.ts');
const { rallyLevels, rallyBuildSpec, levelsOf, rallyRowOf } = await import('../../src/carlevels.ts');
const { ROSTER, spec } = await import('../../src/cars.ts');
const { raceTyreOf } = await import('../../src/racegrip.ts');
const WANT = { 'renolt-twingo': 'Rally4 / R2', 'fiester-mk7': 'Rally4 / R2',
  'folks-passatt20': 'Folkrace' };
let bad = 0;
for (const [id, want] of Object.entries(WANT)) {
  const road = levelsOf(id), race = rallyLevels(id), row = ROSTER.find((each) => each.id === id);
  if (!race || !row) { console.log(id, 'NOT A ROAD VERSION / NOT IN ROSTER (its switch off)'); continue; }
  const roadClass = carClassOf(id), atRace = buildClassAt(id, race);
  console.log(id, '| road', JSON.stringify(road), classLabel(roadClass), '| enters at stock:',
    buildClassAt(id, road) ? 'YES (wrong)' : 'no', '| race', JSON.stringify(race), '->',
    atRace ? atRace.family + ' / ' + classLabel(atRace) : 'NO CLASS');
  if (!atRace || classLabel(atRace) !== want || buildClassAt(id, road)) bad++;
  const rallyRow = rallyRowOf(id), base = spec(id);
  const built = { ...base, ...rallyBuildSpec(id, race) };
  console.log('    race tyre', raceTyreOf(id), '| box', built.gears.length, 'gears final',
    built.finalDrive.toFixed(2), '| row kW',
    Math.round(Math.max(...rallyRow.curve.map(([rpm, nm]) => nm * rpm * Math.PI / 30e3))),
    'mass', rallyRow.mass, '| field', classMates(id, race).join(','));
}
process.exit(bad ? 1 : 0);
