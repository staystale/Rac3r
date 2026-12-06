// testlist.ts — THE TEST QUEUE (requirement: can we have a to test feature list somewhere in the
// pause menu while we are testing it should be updated when we add new features and remove approved
// features). Shown in the PAUSE menu, TEST MODE only (menu.ts pause -> TESTING).
// THE RULE (CLAUDE.md §1): every feature handed over for a phone test gets an entry here IN THE
// SAME TASK; when the user approves it, DELETE the entry (and note the verdict in TODO.md). Keep
// each line short: it is read on a phone, mid-session.
//   id     stable key            added   date it went in (yyyy-mm-dd)
//   where  how to get to it      try     what to do      wrong   what would count as a bug
/** One feature under test, as the pause menu lists it. */
export interface TestEntry {
  id: string; added: string; name: string; where: string; try: string; wrong: string;
}

export const TEST_LIST: TestEntry[] = [
  {
    id: 'mustung',
    added: '2026-12-06',
    name: 'Car batch 6B: the Fjord Mustung GT (Ford Mustang GT 390 fastback 1968), '
      + 'ROAD / Muscle',
    where: 'Test link + &mustung=1: pick it in the garage (ROAD / '
      + 'Muscle); a race in its class',
    try: 'Drive it and race it in its class, beside the Shovelle. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is far too fast or slow vs the Shovelle.',
  },
  {
    id: 'chargah',
    added: '2026-12-06',
    name: 'Car batch 6B: the Doge Chargah R/T (Dodge Charger R/T 440, 1969), '
      + 'ROAD / Muscle',
    where: 'Test link + &chargah=1: pick it in the garage (ROAD / '
      + 'Muscle); a race in its class',
    try: 'Drive it and race it in its class, beside the Shovelle. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is far too fast or slow vs the Shovelle.',
  },
  {
    id: 'zed350',
    added: '2026-12-06',
    name: 'Car batch 6B: the Nissun 350Zed (Nissan 350Z, 2003-06), '
      + 'ROAD / Sports over 2.0 L',
    where: 'Test link + &zed350=1: pick it in the garage (ROAD / '
      + 'Sports over 2.0 L); a race in its class',
    try: 'Drive it and race it in its class, beside the Em3. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is far too fast or slow vs the Em3.',
  },
  {
    id: 'soopra',
    added: '2026-12-06',
    name: 'Car batch 6B: the Toyoter Soopra Mk4 TT (Toyota Supra, UK 1993-96), '
      + 'ROAD / Sports over 2.0 L',
    where: 'Test link + &soopra=1: pick it in the garage (ROAD / '
      + 'Sports over 2.0 L); a race in its class',
    try: 'Drive it and race it in its class, beside the Em3. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is far too fast or slow vs the Em3.',
  },
  {
    id: 'showgun',
    added: '2026-12-06',
    name: 'Car batch 6B: the Mitsubushy Showgun DI-D (Mitsubishi Shogun Mk3 LWB, 2000-06), '
      + 'ROAD / SUV over 2.0 L',
    where: 'Test link + &showgun=1: pick it in the garage (ROAD / '
      + 'SUV over 2.0 L); a race in its class',
    try: 'Drive it and race it in its class, beside the Strange Rover. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is not far slower than the Strange Rover (~11 s).',
  },
  {
    id: 'arr8',
    added: '2026-12-06',
    name: 'Car batch 6B: the Ordi Arr8 V10 (Audi R8 V10, 2009-12), '
      + 'ROAD / Supercar',
    where: 'Test link + &arr8=1: pick it in the garage (ROAD / '
      + 'Supercar); a race in its class',
    try: 'Drive it and race it in its class, beside the Hurrikan. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is far too fast or slow vs the Hurrikan.',
  },
  {
    id: 'gtarr',
    added: '2026-12-06',
    name: 'Car batch 6B: the Nissun GT-Arr R35 (Nissan GT-R, 2009-11), '
      + 'ROAD / Supercar',
    where: 'Test link + &gtarr=1: pick it in the garage (ROAD / '
      + 'Supercar); a race in its class',
    try: 'Drive it and race it in its class, beside the Hurrikan. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is far too fast or slow vs the Hurrikan.',
  },
  {
    id: 'em5',
    added: '2026-12-06',
    name: 'Car batch 6B: the BMV Em5 E39 (BMW M5 E39, 1998-2003), '
      + 'ROAD / Saloon over 2.0 L Sport',
    where: 'Test link + &em5=1: pick it in the garage (ROAD / '
      + 'Saloon over 2.0 L Sport); a race in its class',
    try: 'Drive it and race it in its class, beside the WRZ and the Evo. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is far too fast or slow vs the WRZ and the Evo.',
  },
  {
    id: 'ess2000',
    added: '2026-12-06',
    name: 'Car batch 6B: the Honder Ess2000 (Honda S2000 AP1, 1999-2003), '
      + 'ROAD / Sports 2.0 L',
    where: 'Test link + &ess2000=1: pick it in the garage (ROAD / '
      + 'Sports 2.0 L); a race in its class',
    try: 'Drive it and race it in its class, beside the Silica. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is far too fast or slow vs the Silica.',
  },
  {
    id: 'roadstar',
    added: '2026-12-06',
    name: 'Car batch 6B: the Smurt Roadstar (Smart Roadster 0.7 turbo, 2003-05), '
      + 'ROAD / Sports up to 1.2 L',
    where: 'Test link + &roadstar=1: pick it in the garage (ROAD / '
      + 'Sports up to 1.2 L); a race in its class',
    try: 'Drive it and race it in its class, beside the kei cars. Crash it: '
      + 'its own parts come off.',
    wrong: 'It looks unlike the real car, or is far too fast or slow vs the kei cars.',
  },
  {
    id: 'newsound',
    added: '2026-12-05',
    name: 'Baked engine sounds (inline-4, V8, diesel): the version follows the ENGINE level; '
      + 'gear grind, blow-off, pop sets, turbo whoosh',
    where: 'Test link + &soundtest=1: pick each family and variant, sweep the revs, try gear / '
      + 'blow-off / pops / turbo; then a race with &newsound=1 (&soundvar=M, X or B forces a '
      + 'version)',
    try: 'The version follows the engine level: inline-4 meatier from engine 6, V8 and diesel '
      + 'from 8 (the test page: AUTO + the ENGINE LEVEL slider). '
      + 'SOUND ON, then each family; hold THROTTLE, drag RPM, press SWEEP: the '
      + 'pitch should climb with the revs and get a bit louder; in the race the engine follows '
      + 'your revs, a short grind-and-tick on each gear change, a whoosh with boost (turbo cars '
      + 'only), poofs and bangs from the exhaust on a lift.',
    wrong: 'Thin, high or whining, harsh or buzzy, clicking at a loop, too quiet on the phone '
      + 'speaker, a gear change that is harsh or wooden, pops that are not bangs, the sound '
      + 'stopping or stuttering.',
  },
  {
    id: 'roadsfx',
    added: '2026-12-06',
    name: 'Real road sounds: tyre squeal by kind of slide, gravel / grass rolling, tarmac '
      + 'roll, rain, kerb and bump thumps',
    where: 'Test link + &roadsfx=1&newsound=1 (off: the old noise voices); any circuit with kerbs, '
      + 'a gravel trap and grass',
    try: 'Corner hard, brake hard (a car without ABS), pull the handbrake in a drift, spin it: '
      + 'the squeal should change with the slide, only on tarmac / concrete / kerb. Drive on '
      + 'gravel and on grass: a rolling loop that rises with speed, no squeal. Run along a '
      + 'striped kerb: a thump a stripe, front and rear in turn; a thump on a bump or a landing. '
      + 'On tarmac a soft roll that rises with speed; in rain (and heavy rain) a rain bed.',
    wrong: 'Squeal on gravel / grass / snow / ice, a loop that clicks or repeats audibly, the '
      + 'gravel too loud, thumps that machine-gun on a plain road, no sound at all.',
  },
  {
    id: 'upgradepops',
    added: '2026-12-06',
    name: 'Backfire pops on a lift-off only for upgraded engines (level 8 or more)',
    where: 'Test link + &upgradepops=1&newsound=1: a stock car and one with ENGINE level 8',
    try: 'Drive at high revs and lift off: the stock car does not pop, the level 8 engine does.',
    wrong: 'A stock car that still pops on a lift, an upgraded engine that never does.',
  },
  {
    id: 'soundmix',
    added: '2026-12-05',
    name: 'SETTINGS has a SOUND screen: master, CAR, WORLD and MENU volumes, each with a MUTE',
    where: 'Test link + &soundmix=1: SETTINGS > SOUND (main menu or pause menu)',
    try: 'Move each slider and tap MUTE; the car sounds (engine, tyres) follow CAR; the HUD VOL '
      + 'button still steps the master; settings are still there after a reload.',
    wrong: 'A slider that does nothing, a volume that resets, text cut off, a button too small '
      + 'to hit.',
  },
  {
    id: 'aipuffs',
    added: '2026-12-05',
    name: 'Smoke, exhaust and dust trails no longer cut out: AI smoke only near the screen',
    where: 'Test link + &aipuffs=1: a race VS AI with a full field, cold weather; also a gravel '
      + 'run-off',
    try: 'Smoke, exhaust and dust trails stay whole; AI cars coming into view already trail their '
      + 'exhaust.',
    wrong: 'Any trail cutting out or vanishing mid-air, the exhaust of an AI car '
      + 'starting only once it is on screen.',
  },
  {
    id: 'fadesteps',
    added: '2026-12-05',
    name: 'Smoke puffs fade out smoothly at the end, no pop',
    where: 'Test link + &fadesteps=1: anywhere with smoke (spin the tyres, a damaged engine)',
    try: 'Puffs fade out smoothly at the end.',
    wrong: 'A puff popping out, or the smoke looking less like the pixel style than before.',
  },
  {
    id: 'crashspill',
    added: '2026-12-05',
    name: 'Crashes spill more oil and water, by how hard and what was hit',
    where: 'Test link + &crashspill=1: a race VS AI; crash hard into a wall nose-first, then '
      + 'lightly; roll a car',
    try: 'A hard nose-first crash leaves more oil and some water on the road; a light tap leaves '
      + 'little or none; a roll leaves a little oil.',
    wrong: 'Big puddles from light taps, or a car overheating far sooner than before.',
  },
  {
    id: 'nodrips',
    added: '2026-12-05',
    name: 'A leaking car drips only on the ground: no blue or purple puffs',
    where: 'Test link + &nodrips=1: a race VS AI; get a leak, or hit a wall',
    try: 'Watch a leaking car: only white-grey steam or grey-black smoke, and the wet and oil '
      + 'patches on the road behind it; a crash into a wall still spills oil.',
    wrong: 'Any blue, purple or other coloured puff, or the wet and oil patches missing.',
  },
  {
    id: 'aiupgrades',
    added: '2026-12-02',
    name: 'The AI vary their upgrades only in an event with a spec: none yet, so all stock',
    where: 'Test link + &aiupgrades=1&upgradelooks=1: TEST MODE > a track > VS AI',
    try: 'Race VS AI: every AI car is at its stock (no upgraded parts on them, the pace as '
      + 'without the switch), and the setup has no AI UPGRADES row.',
    wrong: 'An AI car with upgraded parts or a different pace, or an AI UPGRADES row in the '
      + 'setup.',
  },





  {
    id: 'cavaleer',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Vaxhaul Cavaleer GSi (Vauxhall Cavalier Mk3 2.0 16v, 150 PS)',
    where: 'Test link + &cavaleer=1: pick it in the garage ('
      + 'Saloon 2.0 L (with the Escourt RS2000)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'mondayo',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Fjord Mondayo 2.0 (Ford Mondeo Mk1 Zetec, 136 PS)',
    where: 'Test link + &mondayo=1: pick it in the garage ('
      + 'Saloon 2.0 L (with the Escourt RS2000)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'emarrtoo',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Toyoter Em-Arr-Too 1.6 (Toyota MR2 Mk1, mid-engined, 122 PS)',
    where: 'Test link + &emarrtoo=1: pick it in the garage ('
      + 'Sports 1.5-1.6 L (with the MX-5 and AE86)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'atomm',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Aerial Atomm 3 (Ariel Atom 3, 245 PS, 550 kg, bare frame)',
    where: 'Test link + &atomm=1: pick it in the garage ('
      + 'Lightweight (with the Seven)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'fh460',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Volvoh FH 460 (Volvo FH 4x2 tractor, limited 90 km/h)',
    where: 'Test link + &fh460=1: pick it in the garage ('
      + 'Truck (with the Scanyah)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'v850',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Volvoh 850 T-5 Arr Estate (Volvo 850 T-5R, 240 PS turbo five)',
    where: 'Test link + &v850=1: pick it in the garage ('
      + 'Estate over 2.0 L (with the V70 Arr)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'p406',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Pugoat 406 Estate 2.0 (Peugeot 406 Break, 135 PS)',
    where: 'Test link + &p406=1: pick it in the garage ('
      + 'Estate 2.0 L (with the A4 Avant)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'loggan',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Darcia Loggan MCV 1.6 (Dacia Logan MCV, 85 PS)',
    where: 'Test link + &loggan=1: pick it in the garage ('
      + 'Estate 1.5-1.6 L (with the Octayevia)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'jook',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Nissun Jook 1.6 (Nissan Juke, 117 PS; in the traffic at its UK share)',
    where: 'Test link + &jook=1: pick it in the garage ('
      + 'SUV 1.5-1.6 L (with the Cashcow and Sportsage)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'envyro',
    added: '2026-12-06',
    name: 'New road car: ' +
      'Alexandar Dennys Envyro 400 (Alexander Dennis Enviro400 double-decker; in the traffic)',
    where: 'Test link + &envyro=1: pick it in the garage ('
      + 'Bus (with the Routemonster and Skool Bus)); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
];
