// proof for car batch 16's drift builds: each road car upgraded to its race levels enters Drift Pro
// (buildClassAt), the class's field holds the other drift builds, and (?driftspec) its spec carries
// the drift row's steering lock, cornering stiffness and no aids from the race SUSPENSION level and
// the row's yaw inertia from the race BODY level.
// S13ROAD=1 S15=1 RX7=1 CHASER=1 SKYLINE=1 SUPRADRIFT=1 ZDRIFT=1 E46DRIFT=1 DRIFTSPEC=1 BUILDLIST=1 \
//   node tools/scratch/_pairproof16.mjs
const { buildClassAt, classMates, classLabel, carClassOf } = await import('../../src/carclass.ts');
const { rallyLevels, rallyBuildSpec, levelsOf, rallyRowOf } = await import('../../src/carlevels.ts');
const { ROSTER, spec } = await import('../../src/cars.ts');
const IDS = ['drift-s13', 'sylvya-s15', 'madza-rx7', 'toyoter-chasah', 'nissun-skylane',
  'toyoter-soopra', 'nissun-350zed', 'em3-e46'];
let bad = 0;
for (const id of IDS) {
  const road = levelsOf(id), race = rallyLevels(id), row = ROSTER.find((each) => each.id === id);
  if (!race || !row) { console.log(id, 'NOT A ROAD VERSION / NOT IN ROSTER (its switch off)'); continue; }
  const roadClass = carClassOf(id), atRace = buildClassAt(id, race);
  console.log(id, '| road', JSON.stringify(road), classLabel(roadClass), '| enters at stock:',
    buildClassAt(id, road) ? 'YES (wrong)' : 'no', '| race', JSON.stringify(race), '->',
    atRace ? atRace.family + ' / ' + classLabel(atRace) : 'NO CLASS');
  if (!atRace || classLabel(atRace) !== 'Pro' || buildClassAt(id, road)) bad++;
  const rallyRow = rallyRowOf(id);
  const base = spec(id);
  const atStock = { ...base, ...rallyBuildSpec(id, road) };
  const built = { ...base, ...rallyBuildSpec(id, race) };
  const half = { ...base, ...rallyBuildSpec(id, { ...race, suspension: race.suspension - 1,
    body: race.body - 1 }) };
  const show = (label, sp) => console.log('   ', label, 'steerMax', sp.steerMax ?? '(road 0.56)',
    'caF', sp.caF, 'caR', sp.caR, 'aids', JSON.stringify(sp.aids), 'izzK', sp.izzK,
    'Izz', Math.round(sp.Izz), 'drive', sp.drive, 'final', sp.finalDrive.toFixed(2));
  show('road ', atStock); show('below', half); show('race ', built);
  console.log('    row  steerMax', rallyRow.steerMax, 'caF', rallyRow.caF, 'caR', rallyRow.caR,
    'aids', JSON.stringify(rallyRow.aids), 'izzK', rallyRow.izzK, 'kW',
    Math.round(Math.max(...rallyRow.curve.map(([rpm, nm]) => nm * rpm * Math.PI / 30e3))),
    'mass', rallyRow.mass, '| field', classMates(id, race).join(','));
  const ok = built.steerMax === rallyRow.steerMax && built.caF === rallyRow.caF
    && built.caR === rallyRow.caR && built.aids.abs === false && built.aids.tcs === false
    && built.izzK === rallyRow.izzK && half.steerMax === undefined;
  console.log('    DRIFTSPEC overlay', ok ? 'OK' : 'FAIL (or ?driftspec off)');
}
process.exit(bad ? 1 : 0);
