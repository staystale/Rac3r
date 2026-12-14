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
    id: 'cars15',
    added: '2026-12-14',
    name: 'Car batch 15: race builds of roster cars - Nissun GT-Arr, Lamburghini Hurrikan and '
      + 'Aston Martyr Vantage GT3, Vaxhaul Ashtray and Hiyundai i30 N BTCC, Fjord Arr-Ess 200 '
      + 'Evo and Renolt Cinq Maxi Turbo Group B, Vaxhaul Coarsa S1600',
    where: 'Test link + &gtrgt3=1&huragt3=1&vantgt3=1&astrabtcc=1&i30btcc=1&rs200gb=1'
      + '&cinqmaxi=1&corsas1600=1 (any one switch alone works): upgrade the car in the garage to '
      + 'its race levels (all stats 8; the BTCC and Group B Cinq: engine 7; the Coarsa: engine 6, '
      + 'the rest 7) and race its class (GT3, BTCC and Group B, RX Super 1600)',
    try: 'Look at each car in the garage and in a race (top view) at stock and at its race levels '
      + '(flares, wing); its class and the AI field it gets; its pace against its classmates; a '
      + 'crash for its wing; the GT3 and BTCC cars on race tyres.',
    wrong: 'Looks unlike the real car, a build not entering its class, too fast or too slow '
      + 'against its classmates, the GT3 or BTCC car slow for want of race grip, anything '
      + 'different with every switch off.',
  },
  {
    id: 'racenum',
    added: '2026-12-14',
    name: 'One race number in Settings, worn at races, off in free driving',
    where: 'Test link + &racenum=1 (&names=1 too): SETTINGS, the YOUR RACE NUMBER row under your '
      + 'name (with &names=1 one SAVE under the row saves both); GARAGE > PAINT; then a circuit, '
      + 'a rally stage, rallycross, an oval, the highway '
      + 'and the Test Centre',
    try: 'Pick a number with - / + / -10 / +10 (NONE until picked; it shows just the number, 14, '
      + 'no #; with &names=1 it is kept when you tap SAVE, with &racenum=1 '
      + 'alone each tap keeps it). The paint shop has no '
      + 'number row. At a circuit, stage, rallycross or oval your car wears the number on its '
      + 'roof; on the highway and in the Test Centre it wears none. No AI car has your number. '
      + 'Your results row shows it like the AI rows, with no # (27, or 27 and your name with '
      + '&names=1; the AI rows 7 LOBE); with no number picked there is none on the car or the row.',
    wrong: 'A number row left in the paint shop, a number on the car on the highway or in the '
      + 'Test Centre, no number at a race, an AI car with the same number as yours, your row '
      + 'without it, the number buttons running off the screen, or anything different with the '
      + 'switch off.',
  },
  {
    id: 'names',
    added: '2026-12-14',
    name: 'Driver names: the AI on the results, your own name in Settings',
    where: 'Test link + &names=1 (&resultspen=1 too for the phone table): a race with AI, then '
      + 'RESULTS; and SETTINGS (main or pause menu), the YOUR NAME field at the top',
    try: 'Each AI car has a pun on a real driver beside its number (#12 SEBASTIEN LOBE, 12 with '
      + '&racenum=1; on a '
      + 'phone upright only the surname, cut with ... when long). Type your name in SETTINGS '
      + 'and SAVE (with &racenum=1 too, SAVE is under the race number row and keeps both): '
      + 'it shows on your results row and podium step (YOU when empty). Try a rude '
      + 'one, spaced or dotted or with digits (f u c k, sh1t, a s s): it says THAT NAME IS NOT '
      + 'ALLOWED. Innocent ones (Hancock, Essex, Dickens, Cassidy) are fine.',
    wrong: 'A name cut off with no dots, text overlapping or running past the table upright or '
      + 'sideways, a rude name saved, an innocent name refused, the same AI name twice in a '
      + 'race, or anything different with the switch off.',
  },
  {
    id: 'lorrysounds',
    added: '2026-12-14',
    name: 'Lorry air brake and reverse beeper',
    where: 'Test link + &lorrysounds=1 (a lorry or bus: Scanyah, Volvoh, Kamass, Unimug, a bus, '
      + 'or the highway traffic)',
    try: 'Drive a lorry or bus up to speed and brake to a halt: one air-brake hiss as it stops, '
      + 'not again until it has moved off. Then reverse: a beep-beep that repeats while you '
      + 'back up and stops when you stop. Watch a traffic lorry or bus stop or reverse near '
      + 'you: the same, quieter with distance. Several reversing buses beep at most three at '
      + 'a time (the nearest).',
    wrong: 'A hiss from a car or van, a hiss more than once per stop, beeping while going '
      + 'forward, beeping that carries on after the lorry stops, a wall of beeps, or any '
      + 'change with the switch off.',
  },
  {
    id: 'fafe',
    added: '2026-12-14',
    name: 'Rally stage: Fafe Flyover (Portugal)',
    where: 'Test link + &fafe=1: TRACK SELECT, RALLY STAGES, Fafe Flyover',
    try: 'Drive the whole stage: a 2.2 km gravel road through eucalyptus and pine, crowds on '
      + 'the banks. The jump is at about 370 m: take it gently, then flat out. Look at it upright '
      + 'and sideways. Is the climb too steep?',
    wrong: 'A hill too steep to climb, a jump you cannot see coming or a landing in trees, a '
      + 'tree or rock on the road or close enough to catch you unfairly, painted lines, or '
      + 'anything different with the switch off.',
  },
  {
    id: 'panzer',
    added: '2026-12-14',
    name: 'Rally stage: Panzer Pancake (Germany)',
    where: 'Test link + &panzer=1: TRACK SELECT, RALLY STAGES, Panzer Pancake',
    try: 'Drive the 2.6 km concrete-slab road on the open range. The grey hinkelstein stones '
      + 'stand along the edge, in rows on the outside of the bends. Do they read as stones, and '
      + 'are they fair?',
    wrong: 'A stone you hit on the racing line, stones that look like boulders not standing '
      + 'stones, a road that looks like gravel or tarmac not slabs, painted lines, or anything '
      + 'different with the switch off.',
  },
  {
    id: 'condor',
    added: '2026-12-14',
    name: 'Rally stage: El Condor-Blimey (Argentina)',
    where: 'Test link + &condor=1: TRACK SELECT, RALLY STAGES, El Condor-Blimey',
    try: 'Drive the whole stage: a 2.6 km gravel climb through bends on a rocky brown mountain, '
      + 'grey boulders beside the road and crowds standing on piles of rock. Look at it upright '
      + 'and sideways. Are the boulders fair, and is the climb too steep?',
    wrong: 'A hill too steep to climb, a boulder close enough to catch you unfairly, a crowd or '
      + 'rock on the road, a ground that does not look like a mountain, painted lines, or '
      + 'anything different with the switch off.',
  },
  {
    id: 'whaanga',
    added: '2026-12-14',
    name: 'Rally stage: Whaanga Wipeout (New Zealand)',
    where: 'Test link + &whaanga=1: TRACK SELECT, RALLY STAGES, Whaanga Wipeout',
    try: 'Drive the whole stage: a 2.5 km gravel coast road through green farmland with '
      + 'shelterbelts of trees. The sea is 100 m or more to the left; look at the whole map '
      + '(the map screen) to see it. Does the road flow, and does the sea look like the '
      + 'game\'s water?',
    wrong: 'A tree or rock on the road or close enough to catch you unfairly, water on the road, '
      + 'a sea with torn or striped edges, painted lines, or anything different with the switch '
      + 'off.',
  },
  {
    id: 'tcmap',
    added: '2026-12-14',
    name: 'Test Centre: the learner-driver training ground (level only)',
    where: 'Test link + &tcmap=1: TRACK SELECT, TEST GROUNDS, TEST CENTRE',
    try: 'Drive the ring road (a lap is about 1.4 km, clockwise, keep left) through the '
      + 'roundabouts, '
      + 'then off it: the office and cafe, the three car parks and the two parking streets (look '
      + 'at the painted bays), the zebra, the hill start on the east cross road, the wet skid '
      + 'pan, the coned course, the houses and mini roundabout in the west and the dual '
      + 'carriageway with its slip roads in the east. Does it read as a driving test centre, not '
      + 'a race track? Is the hill steep enough to feel and not too steep?',
    wrong: 'Race kerbs, gravel or stands anywhere, a road that stops for no reason, a sign, '
      + 'lamp, tree or car standing on a road, a roundabout too tight to drive, markings that '
      + 'look wrong or flicker, a slow phone frame rate at the car parks, or anything different '
      + 'with the switch off.',
  },
  {
    id: 'tcpark',
    added: '2026-12-14',
    name: 'Test Centre: the AI parks in a car park bay (forward bays)',
    where: 'Test link + &tcmap=1&tcpark=1&ai=4: TRACK SELECT, TEST GROUNDS, TEST CENTRE, watch',
    try: 'Park beside a car park (A in the north-west or the supermarket in the north-east) and '
      + 'watch the AI. Now and then one slows on the ring, turns off along the road, drives the '
      + 'aisle at walking pace, swings into a free bay nose first and stops square, waits 10-30 '
      + 'seconds, backs out, drives back to the ring and waits for a gap before it pulls on. '
      + 'Does it stop square, clear of the parked cars either side? Do the others on the ring '
      + 'carry on round it?',
    wrong: 'A car in a bay crooked or over a line, touching a parked car, a car that stops dead '
      + 'on the road or in an aisle and does not move, a car that drives over the bays or the '
      + 'grass, a car that pulls out in front of ring traffic, ring cars crashing into one that '
      + 'is turning off, or anything different with the switch off.',
  },
  {
    id: 'corsica',
    added: '2026-12-14',
    name: 'Rally stage: Corsican Corkscrew (France)',
    where: 'Test link + &corsica=1: TRACK SELECT, RALLY STAGES, Corsican Corkscrew',
    try: 'Drive the whole stage: a 2.5 km narrow mountain TARMAC climb with many hairpins, low '
      + 'scrub and pines beside the road, grey boulders, dry-stone walls and crowds at the bends. '
      + 'Look at it upright and sideways. Is the road too narrow, and are the walls and boulders '
      + 'fair?',
    wrong: 'A hill too steep to climb, a wall or boulder close enough to catch you unfairly, a '
      + 'crowd or rock on the road, a road that looks like gravel, missing edge lines, or '
      + 'anything different with the switch off.',
  },
  {
    id: 'mexico',
    added: '2026-12-14',
    name: 'Rally stage: Guanajuato Guacamole (Mexico)',
    where: 'Test link + &mexico=1: TRACK SELECT, RALLY STAGES, Guanajuato Guacamole',
    try: 'Drive the whole stage: a 2.5 km high dry gravel road through scrub hills with cactus '
      + 'and reddish boulders beside it. Look at it upright and sideways. Does it read as Mexico, '
      + 'and is the cactus fair (a hit snaps it and can puncture a tyre)?',
    wrong: 'A cactus, boulder or tree on the road or close enough to catch you unfairly, a road '
      + 'too steep to climb, painted lines, or anything different with the switch off.',
  },
  {
    id: 'tcfix',
    added: '2026-12-14',
    name: 'Test Centre: real parked cars that collide as cars, chevrons, UK road markings',
    where: 'Test link + &tcmap=1: TRACK SELECT, TEST GROUNDS, TEST CENTRE',
    try: 'Drive into the car parks: the parked cars are real cars: hit one at 20 and 40 km/h '
      + 'and it should crumple, slide and push like any car of that weight (the handbrake is on), '
      + 'and sleep again. Roundabout chevron boards face you coming in, arrows to the left; the '
      + 'give-way line is a double dashed line across your lane; a white disc on the mini '
      + 'roundabout; centre dashes with long hazard dashes before roundabouts. Look at the '
      + 'roundabouts: a plain grass island with a neat grey kerb ring and chevrons, '
      + 'road edges without steps or corners. In the car parks the aisles are wider and the bay '
      + 'lines end in a short bar.',
    wrong: 'A parked car that looks flat or like a box, one that will not move when hit hard, a '
      + 'kerb line with corners, tarmac squares in an island, a car park road that ends in '
      + 'the bays, a slow frame rate in the car parks, or anything different with the switch '
      + 'off.',
  },
  {
    id: 'tclicence',
    added: '2026-12-14',
    name: 'Test Centre: every car wears L plates, with its own street lights',
    where: 'Test link + &tcmap=1&tclicence=1: TRACK SELECT, TEST GROUNDS, TEST CENTRE (try night)',
    try: 'Your car wears an L plate at the nose and tail, with no roof sign; any other car there '
      + 'also has the roof sign. Look at a small car, a van, a lorry and a bus if you can pick '
      + 'them: the plates sit on the real nose and tail. At night only the Test Centre\'s street '
      + 'lights are lit (the roundabouts, the car parks, the office), no stadium floodlights.',
    wrong: 'A plate off the car\'s edge or floating, a plate that is hard to read, a roof sign on '
      + 'your own car, plates on the Pickanto in other levels without ?lplates, floodlights at '
      + 'night in the Test Centre, or anything different with the switches off.',
  },
  {
    id: 'markcull',
    added: '2026-12-14',
    name: 'Road marks off the screen are not drawn',
    where: 'Test link + &markcull=1 (best in the Test Centre with &tcmap=1, or any circuit)',
    try: 'Drive about: every white line, dash and box must look exactly as without the switch, '
      + 'also at the screen edges and when you zoom out; the frame rate should be the same or '
      + 'better.',
    wrong: 'A mark that pops in or out at the screen edge, a missing mark, or a slower frame '
      + 'rate.',
  },
  {
    id: 'japan',
    added: '2026-12-14',
    name: 'Rally stage: Cedar Sayonara (Japan)',
    where: 'Test link + &japan=1: TRACK SELECT, RALLY STAGES, Cedar Sayonara',
    try: 'Drive the whole stage: a 2.5 km narrow tarmac forest road, dense cedar trees close to '
      + 'both sides, guard rails on the bends, two hairpins. Look at it upright and sideways. Are '
      + 'the trees too close or too thick to read the road, and do the guard rails look right?',
    wrong: 'A tree, rail or crowd on the road or close enough to catch you unfairly, a rail '
      + 'across the road, a road that looks like gravel, missing edge lines, or anything '
      + 'different with the switch off.',
  },
  {
    id: 'croatia',
    added: '2026-12-14',
    name: 'Rally stage: Croatian Crumble (Croatia)',
    where: 'Test link + &croatia=1: TRACK SELECT, RALLY STAGES, Croatian Crumble',
    try: 'Drive the whole stage: a 2.5 km fast country tarmac road that rolls over its hills, '
      + 'with grey patched stretches (broken tarmac, less grip), villages of red-roofed houses '
      + 'with a church, '
      + 'vineyard rows and hay bales in the fields. Look at it upright and sideways. Does it feel '
      + 'fast and bumpy, and are the patches fair?',
    wrong: 'A house, vine, bale or tree on the road or close enough to catch you unfairly, a '
      + 'dip that launches the car, a patch that throws you with no warning, or anything '
      + 'different with the switch off.',
  },
  {
    id: 'estonia',
    added: '2026-12-14',
    name: 'Rally stage: Estonian Lift-Off (Estonia)',
    where: 'Test link + &estonia=1: TRACK SELECT, RALLY STAGES, Estonian Lift-Off',
    try: 'Drive the whole stage: a 2.6 km fast gravel road through pine and birch forest with '
      + 'open fields and five jumps, small ones first and the last the biggest. Look at it upright '
      + 'and sideways. Can you read each crest in time, are the landings fair, and does the '
      + 'next bend come too soon after a jump?',
    wrong: 'A tree, boulder, bale or crowd on the road or in a landing, a jump that stops the car '
      + 'dead or throws it over, a crest you cannot see coming, or anything different with the '
      + 'switch off.',
  },
  {
    id: 'enginedeath',
    added: '2026-12-14',
    name: 'A crushed engine dies',
    where: 'Test link + &enginedeath=1 (any circuit; add &dev=1 to see which rule killed it)',
    try: 'Drive into a wall at 100 km/h or more: a pop, the engine winds down and cuts out '
      + 'in under a second, grey smoke then black, no engine sound, the needle at zero and the '
      + 'engine light red; RESET and it runs again. An AI car that does it waits a moment, is put '
      + 'back and drives on. A hard T-bone does it too; a 60 km/h bump should not.',
    wrong: 'A dead engine at 60 km/h or less, a mid-engined car dying from a hit on its nose '
      + 'only, any engine sound after the pop, smoke that stops or never turns black, an AI '
      + 'left standing, or any change with the switch off.',
  },
  {
    id: 'oillight',
    added: '2026-12-14',
    name: 'Oil light on at the first leak',
    where: 'Test link + &oillight=1 (any circuit; cars crack the sump in a hard front hit)',
    try: 'Hit a wall hard in the nose until oil drips (a patch under the car). The oil can in the '
      + 'speed panel turns amber at once; it goes flashing red when the oil is low, as before. '
      + 'The engine seizes no sooner than it did.',
    wrong: 'An amber can with no leak, a can still dim while oil is dripping, or an engine '
      + 'that seizes earlier than without the switch.',
  },
  {
    id: 'lplates',
    added: '2026-12-14',
    name: 'Learner plates on the Kiya Pickanto',
    where: 'Test link + &lplates=1 (plates only) or &lplates=1&lroof=1 (plates and '
      + 'driving-school roof sign): garage, ROAD / HATCH, Kiya Pickanto; then a race in it',
    try: 'A white square with a red L on the front and rear edges (and the roof sign). Look at '
      + 'it in the garage and racing, upright and sideways: does the L read, is it too big or '
      + 'too small?',
    wrong: 'An L that cannot be read at phone size, a plate that looks cartoonish, plates on any '
      + 'other car, or any plate without the switch.',
  },
  {
    id: 'rigputback',
    added: '2026-12-14',
    name: 'AI lorries put back with their trailer on the pin',
    where: 'Test link + &rigputback=1&aitrailers=1 (Old Wobbly or any circuit with AI lorries)',
    try: 'Race Old Wobbly with AI lorries for a few minutes. When a lorry stops and is put back, '
      + 'it stands along the road with its trailer behind it and drives off with it. (Before: the '
      + 'new trailer was shoved off its pin on the first step, the cab shot forward spinning and '
      + 'the trailer came off, again and again.) Your own reset (R) with a trailer, on the '
      + 'highway with AI lorries (&aitrailers=1): you are never put down on a trailer an AI '
      + 'lorry has lost, and your rig drives off with its trailer on.',
    wrong: 'A lorry that shoots forward or spins right after a put-back, a trailer left behind '
      + 'at the put-back, a lorry put on top of another car, your rig shoved or its trailer '
      + 'coming off right after your reset, or any change with the switch off.',
  },
  {
    id: 'freetrailer',
    added: '2026-12-14',
    name: 'A trailer that has come off its pin is solid',
    where: 'Test link + &freetrailer=1 (Lab or a circuit, the Scanyah with a trailer; no AI)',
    try: 'Break the trailer off in a crash or a roll, then drive the cab into the loose trailer: '
      + 'the cab stops against it and shoves it, it does not drive through. The trailer coming '
      + 'off the pin does not jump or throw the cab. A car (or AI rig) running into it is stopped '
      + 'too. (Before: alone on the road the cab and its loose trailer passed through each other.)',
    wrong: 'A cab or car that drives through a loose trailer, a cab thrown sideways or forward '
      + 'the moment the pin breaks, a hitched trailer that pushes its own cab, or any change '
      + 'with the switch off.',
  },
  {
    id: 'loosemass',
    added: '2026-12-14',
    name: 'Loose things are hit by their weight',
    where: 'Test link + &loosemass=1 (the highway with cargo spills, a rally stage, a circuit with '
      + 'cones and tyre walls)',
    try: 'Drive into loose things at 30 and 60 km/h: a cone or a bin barely slows you and '
      + 'flies off, a pallet pile or a log slows you a little and moves less, a bale, a '
      + 'boulder or a cow slows you hard and moves slowly, a lorry hardly notices any of it. '
      + 'A cone no longer shoots away at twice your speed. (Before: every loose thing left at '
      + 'your speed times 2.45 whatever it weighed, and the car lost a capped little.)',
    wrong: 'A car that loses far more speed to a lane of cones than to one cone, things that '
      + 'jitter, sink into the car or fly off at silly speeds, a lorry that drives into an object '
      + 'before it is hit, or any change with the switch off.',
  },
  {
    id: 'rolledcar',
    added: '2026-12-14',
    name: 'A rolled car is as wide as it is drawn',
    where: 'Test link + &rolledcar=1 (any race with AI, or the Lab): roll a car onto its side',
    try: 'Roll a car (yours or an AI car) onto its side or roof and drive another car up to it: '
      + 'the second car stops at the edge of the picture of the rolled car, at any roll angle, '
      + 'not at an invisible wall wider than it. (Before: a rolled car kept its upright box, up '
      + 'to 0.3 m of wall past the drawn edge.)',
    wrong: 'A car stopped well short of a rolled car, a car driving into its drawn side, a '
      + 'rolled car that jumps when it lands, or any change with the switch off.',
  },
  {
    id: 'dakar456',
    added: '2026-12-14',
    name: 'Three more Dakar stages: Canyon Clatter, Dune Sea Slog, Salt Flat Scoot (names '
      + 'proposed)',
    where: 'Test link + &dakar456=1: the rally list shows Pairs-Dakkar 4, 5 and 6 beside 1-3',
    try: 'Drive each in a rally car. 4 is a rocky canyon in the early morning: rock '
      + 'formations and rock fields close either side of the way, little sand. 5 is a '
      + 'dune sea near dusk: big dune fields, soft sand all round, few rocks, a big '
      + 'dune field on the inside of the sharpest bend. 6 is a pale salt lake at noon: '
      + 'a wide flat white crust, fast, few things to steer by, so the gates are all '
      + 'you have. Check the pause MAP, the compass, the gates and the loading name on '
      + 'each.',
    wrong: 'A rock, a gate pole or a flag you cannot avoid on the way, a car stuck or reset again '
      + 'and again, a stage under 3 or over 6 minutes, the salt lake not pale, hard to tell the '
      + 'way in the canyon, anything different in stages 1-3 or with the switch off.',
  },
  {
    id: 'loadall',
    added: '2026-12-14',
    name: 'Loading screen when leaving a race for the menu',
    where: 'Test link + &loadall=1: in a race open the pause menu, MAIN MENU or TRACK SELECT '
      + '(or finish and use the results buttons)',
    try: 'The loading screen, titled MENU, comes up at once, then the menu with its race behind '
      + 'it. Do it a few times on different tracks: it shows only when the menu race is on '
      + 'another track than the one you left.',
    wrong: 'A frozen or blank screen with no loading screen, the menu buttons pressable '
      + 'under the screen, the screen stuck, or any change without the switch.',
  },
  {
    id: 'loadtips',
    added: '2026-12-14',
    name: 'A tip under the bar on every loading screen',
    where: 'Test link + &loadtips=1: START any race, or RESTART in the pause menu',
    try: 'One line of driving advice under the bar, a different one most times (never the same '
      + 'twice running). Check it fits on the phone upright and sideways, and that the screen '
      + 'stays up no longer than before.',
    wrong: 'A tip that is cut off, overlaps the bar or name, advice the game does not back '
      + '(a control it has not got), the same tip twice in a row, a longer load, or any tip '
      + 'without the switch.',
  },
  {
    id: 'resultspen',
    added: '2026-12-13',
    name: 'Results table: time as driven, penalty, places from both; fits the phone',
    where: 'Test link + &resultspen=1: a rally stage with 20 AI (Col de Fromage, hardest '
      + 'difficulty) or a rallycross race with track cuts; finish, then open RESULTS',
    try: 'TIME is the time you or they drove, PEN the penalty beside it (- when none), and the '
      + 'order and GAP count both (TOTAL, the two added, and BEST show on a wide screen only). '
      + 'Check no column is cut off '
      + 'at the right (REPAIR) in portrait, the title line does not wrap to STARTS, and on a '
      + 'stage the cars home before your start no longer share one identical time.',
    wrong: 'A penalised car placed by its driven time alone, a column cut off or overlapping, '
      + 'three or more cars on exactly the same time with the same car, anything different '
      + 'with the switch off.',
  },
  {
    id: 'wrclabel',
    added: '2026-12-14',
    name: 'WRC stages are labelled WRC in the menus',
    where: 'Test link + &wrclabel=1 (and the stage switches if any are still on test): TRACK '
      + 'SELECT, RALLY STAGES, then a stage and its setup screen',
    try: 'Every WRC stage (Monte Carlo 1 and 2, Finland, Sardinia, Kenya, Greece, Portugal, '
      + 'Germany, Argentina, New Zealand, France, Mexico, Japan, Croatia, Estonia) reads WRC and '
      + 'its country (WRC \u00b7 FINLAND) under its name, on the list and on its setup screen. '
      + 'Killder, Sweaty Lamb and the generated stages still read RALLY STAGE.',
    wrong: 'A WRC stage still reading RALLY STAGE, Killder or Sweaty Lamb reading WRC, a label '
      + 'running off its card, or anything different with the switch off.',
  },
  {
    id: 'buildlist',
    added: '2026-12-14',
    name: 'Race series list their eligible road cars; the Test garage cannot change spec',
    where: 'Test link + &buildlist=1 (and the race build switches: gtrgt3, huragt3, vantgt3, '
      + 'astrabtcc, i30btcc, rs200gb, cinqmaxi, corsas1600): TEST MODE > GARAGE, the CLASS and '
      + 'TYPE arrows (TOURING > BTCC, GT > GT3, RALLY > GROUP B)',
    try: 'A race series page lists its own cars and the road cars eligible for it at race spec '
      + 'under their race names (Vaxhaul Ashtray BTCC beside the Civvic and Corolla). Picking one '
      + 'shows its race look and levels; the same car is still in its road class (Hatch '
      + '1.5-1.6 L) at stock. ALL still counts 198. The UPGRADE buttons in the garage are greyed; '
      + 'paint, rims and tyres still work. Race with a series car: the AI field has the builds '
      + 'too.',
    wrong: 'A car twice in one list, ALL not 198, a build with its road name or look, an '
      + 'upgrade button that opens, paint locked, a road car left at race spec in its road '
      + 'class, or anything different with the switch off.',
  },
  {
    id: 'chevronsound',
    added: '2026-12-14',
    name: 'A chevron board hit always makes its sound; the phone report logs the crash sounds',
    where: 'Test link + &chevronsound=1 (and &report=1 to see the report): any rally stage or the '
      + 'Highway, a chevron board at a hairpin',
    try: 'Brush a board slowly or at a glance (it used to be silent under about 5 km/h of '
      + 'closing speed): a quiet knock plays. Drive over a board that lies flat after two '
      + 'hits: a small light tap plays (it was silent). Hit boards in a row during a pile-up '
      + 'of crashes: each board still sounds. With &report=1 the phone report now lists the '
      + 'crash, part and liquid sounds asked for (when, what, size, whether a voice started '
      + 'or why not).',
    wrong: 'A board hit that plays nothing at 10 km/h or more, a louder or longer board hit '
      + 'than before, a tap on every board you pass without touching, the post missing its '
      + '"sound" line, or any change with the switch off.',
  },
  {
    id: 'menudenied',
    added: '2026-12-13',
    name: 'A negative tone when you press a greyed-out menu button',
    where: 'Test link + &menudenied=1: main menu (STORY), the garage (BUY, BUY CARS, PAINT / RIMS '
      + 'under their level lock), the upgrades screen (a COMING stat), the pause menu HUD rows '
      + 'that read OFF IN REAL',
    try: 'Press a greyed-out button: a short low "no" tone, at about the back button\'s volume, '
      + 'and nothing else happens. It looks exactly as greyed as before.',
    wrong: 'No tone; a loud or long tone; the button blinks blue or does something; it looks '
      + 'different from before; an ordinary button makes the tone.',
  },
  {
    id: 'draworder',
    added: '2026-12-13',
    name: 'Sparks stay under the car body; headlight beams stay under roofs',
    where: 'Test link + &draworder=1, at NIGHT: (1) any circuit, a car scraping on a rim or a '
      + 'rolled car sliding; (2) any circuit with your lights on beside the pit garages, a '
      + 'grandstand, a hangar or the control tower; (3) Highway, a petrol station or services',
    try: 'Sparks under the car should not light up its roof: the roof stays as dark as the '
      + 'rest of the car; sparks flying out beside the car still glow as before. Drive your '
      + 'lights past a petrol canopy and shop, a services hall, pit garages, a grandstand, a '
      + 'hangar, a tower or a rock arch: the beams light the road and stop at the roof, never '
      + 'lighting its top. A street lamp or floodlight above can still light a roof.',
    wrong: 'A spark glowing through the car body or brightening its roof, sparks beside the car '
      + 'gone or dimmer, a headlight beam lighting any roof, a roof drawn darker than the night '
      + 'around it, anything different with the switch off.',
  },
  {
    id: 'nowhoosh',
    added: '2026-12-08',
    name: 'No whoosh lines over a rolling car',
    where: 'Any link: roll any car or lorry',
    try: 'Roll it: the body turns over as before (with its slight blur when it spins fast), '
      + 'with no pale lines drawn across it.',
    wrong: 'Any thin pale lines over a rolling car or truck.',
  },
  {
    id: 'turiniprops',
    added: '2026-12-13',
    name: 'Col de Turnip: no block, board or marshal stands on the road',
    where: 'Test link + &turiniprops=1: the rally stage Col de Turnip (Col de Turini)',
    try: 'Drive the whole stage and watch the hairpins: the white blocks, the sponsor boards '
      + 'and the marshals stand beside the road, never on it and never on the other leg of a '
      + 'hairpin. Some may be gone where they had no room; the rest looks as before.',
    wrong: 'A block, board or marshal on the tarmac (on either leg of a hairpin), one that '
      + 'floats inside a tree or a house, a hairpin left bare, the game behaving differently '
      + 'with the switch off.',
  },
  {
    id: 'turinigrade',
    added: '2026-12-13',
    name: 'Col de Turnip: the hills gentler by a dial',
    where: 'Test link + &turinigrade=0.5 (or 0.4): the rally stage Col de Turnip (Col de Turini), '
      + 'in snow',
    try: 'Drive up the snowy straights between the hairpins in a four-wheel-drive rally car, '
      + 'with and without studded tyres. The climb is 50 % (or 40 %) of the usual: still steep '
      + 'and hard, but the 4WD should make the top. The hairpins, the props, the start and the '
      + 'finish sit on the ground as before.',
    wrong: 'A hill you still cannot climb in a 4WD, a prop or the finish floating or sunk in '
      + 'the ground, a step or wall at a hairpin, the game behaving differently with the '
      + 'switch off.',
  },
  {
    id: 'turinirework',
    added: '2026-12-13',
    name: 'Col de Turnip in two stages, the loops opened out',
    where: 'Test link + &turinirework=1: the rally list shows Col de Turnip 1: Moo-linet and '
      + 'Col de Turnip 2: Hairpin Hullabaloo instead of the one Col de Turnip',
    try: 'Drive both stages in a four-wheel-drive rally car, in snow. The corkscrew and the '
      + 'curls are now clean hairpins (a zig-zag right, left, right, left; one more '
      + 'right-hand hairpin where the old road turned left three times), the legs of a hairpin '
      + 'stay clearly apart, the rest of the road is where it was. The hills are gentler '
      + '(0.35 of the old climb). Blocks, boards, marshals and crowds stand beside the road, '
      + 'never on either leg of a hairpin; a crowd may be shorter than before. Stage 1 ends '
      + 'on a straight with a finish and a stop zone, stage 2 starts there.',
    wrong: 'A leg you can cut across onto another with no penalty, a prop or crowd on the '
      + 'tarmac or across a hairpin, an AI car stopped dead at a hairpin or a prop, a '
      + 'hill still impossible in the 4WD, a step at the cut, the old Col de Turnip changed '
      + 'with the switch off.',
  },
  {
    id: 'stubtuck',
    added: '2026-12-13',
    name: 'A torn wheel leaves no arms sticking out of the car',
    where: 'Test link + &stubtuck=1',
    try: 'Tear a wheel off a car (hit a wall hard, or roll it) and look at the corner, upright '
      + 'and rolled on its side or roof, on a hatchback, an SUV, a sports car and a van. Then '
      + 'the same with a LORRY (a Scanyah or Volvoh with a trailer, or the Kamass) hit hard '
      + 'on one side so the side is crushed in, and with its TRAILER: every axle, the cab and '
      + 'the trailer. The grey arms, the bent frame rail and the strut that stay are bent in '
      + 'and kept inside the body (even a crushed side), a harder hit takes them further in. '
      + 'The wishbones, shafts and struts that come off are flung clear and tumble away, not '
      + 'left lying at the empty wheel.',
    wrong: 'Any grey arm, wishbone, rod, bent rail or small ">" shape still sticking out past '
      + 'the side or the tail of the car, the lorry or its trailer (at any axle, or at the '
      + 'trailer\'s nose where it has no wheel), a wishbone lying beside it still lined up with '
      + 'the empty hub, an arm that vanishes or looks cut flat, or anything different with the '
      + 'switch off.',
  },
  {
    id: 'jokercost',
    added: '2026-12-13',
    name: 'Results table: each rallycross track guesses its own joker cost',
    where: 'Test link + &jokercost=1 (any rallycross race: Slidden Hill, Knobhill, Pembreezy RX, '
      + 'Holy Jeez, X Gayms, Nitrous Nook)',
    try: 'Start an RX race with AI cars, take your joker, then end the race early (leave it) '
      + 'while some AI cars have not taken theirs. The results table shows those cars with a ~ '
      + 'time. Each track now adds its own measured joker cost to them (1.4 s on Slidden Hill, '
      + '2.3 Knobhill, 2.8 X Gayms, 4.0 Pembreezy RX, 4.1 Holy Jeez, 8.5 Nitrous Nook), not 5 s '
      + 'on every track.',
    wrong: 'A ~ car that jumps up or down the table by several places against the plain link, '
      + 'a cost that looks wildly off for the track, or any change with the switch off.',
  },
  {
    id: 'jokeridx',
    added: '2026-12-13',
    name: 'AI: no crash when a driver turns into the joker lane',
    where: 'Test link + &jokeridx=1 (Pembreezy RX race, 5 laps, AI cars on Realish)',
    try: 'Race Pembreezy RX a few times. The AI cars take the joker lane once each, as before, '
      + 'and the race runs on without an error. (Before: about 1 race in 24 stopped the AI with '
      + 'an error when a car turned into the joker lane.)',
    wrong: 'An AI car that freezes or stops dead at the joker lane mouth, a car that never takes '
      + 'its joker, an error in the console, or any change with the switch off.',
  },
  {
    id: 'nookwedge',
    added: '2026-12-14',
    name: 'AI: no stuck cars after the Nitrous Nook jump',
    where: 'Test link + &nookwedge=1 (Nitrous Nook rallycross race, AI on Realish or harder)',
    try: 'Race Nitrous Nook with AI for a few laps. The cars brake before the jump, land, and take '
      + 'the hairpin on the east side after it without ploughing into its bank. (Before: on the '
      + 'harder levels most cars landed too fast, hit the bank, sat stuck and were put back.)',
    wrong: 'An AI car stopped against the bank after the hairpin, cars crawling up to the jump, '
      + 'cars that no longer clear the jump, or any change with the switch off.',
  },
  {
    id: 'dirtbank',
    added: '2026-12-14',
    name: 'AI: slower into a bend it is still braking for',
    where: 'Test link + &nookwedge=1&dirtbank=1 (Nitrous Nook rallycross race, AI Realish or up)',
    try: 'Race Nitrous Nook with AI for a few laps. The AI cars brake a little more before the '
      + 'bend at the end of the long diagonal and stay on the road round it. (Before: on the '
      + 'hardest level a car slid wide there onto the bank, sat stuck and was put back.) Other '
      + 'tracks: the AI should look the same, a little more careful braking into corners at most.',
    wrong: 'An AI car stopped against the bank after the diagonal, cars crawling into every '
      + 'corner, cars much slower than before on any track, or any change with the switches off.',
  },
  {
    id: 'overbrake',
    added: '2026-12-14',
    name: 'AI: the pro drivers stay on the fast stages',
    where: 'Test link + &panzer=1&overbrake=1 (Panzer Pancake rally stage, AI on Real)',
    try: 'Run Panzer Pancake with AI on the hardest level. After the long straights the AI '
      + 'cars brake earlier and take the bends on the road. (Before: they braked late, slid '
      + '20 m or more wide and sat in the grass for half the stage.) Everywhere, by speed: a '
      + 'little slower into the fastest bends at most.',
    wrong: 'AI cars still off the road for long stretches on Panzer Pancake, cars crawling '
      + 'into every corner, cars much slower than before on any track, or any change with '
      + 'the switch off.',
  },
  {
    id: 'gravelai',
    added: '2026-12-14',
    name: 'AI: the pro drivers stay on the gravel stages',
    where: 'Test link + &overbrake=1&gravelai=1 (Acropolis or Sardinia rally stage, AI on Real)',
    try: 'Run Acropolis or Sardinia with AI on the hardest level. The AI cars brake a little '
      + 'earlier into the bends and stay on the road far more. (Before: on Real they slid wide '
      + 'and spent a third of the stage off the road.) Tarmac circuits do not change.',
    wrong: 'AI cars still off the road for long stretches on gravel, cars crawling into every '
      + 'gravel bend, or any change with the switch off.',
  },
];
