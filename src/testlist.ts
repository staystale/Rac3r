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
    id: 'thumbart',
    added: '2026-12-16',
    name: 'Pixel-art level thumbnails (3 samples: Castle Kum, Col de Turnip 2, Pairs-Dakkar 1)',
    where: 'Test link + &thumbart=1: TEST MODE, then CLUB / RALLY / DAKAR lists: Castle Kum, '
      + 'Col de Turnip 2: Hairpin Hullabaloo, Pairs-Dakkar 1: Sahel Sunrise',
    try: 'Look at the three cards: a castle with the circuit behind it, a night hairpin with '
      + 'headlights, a low sun over dunes with a thin line of tyre tracks and a tiny convoy. '
      + 'EVERY track card (all levels) also has a tiny line of the track shape under the '
      + 'picture, right of the name, kind and length; a stage shows a dot at its start and a '
      + 'ring at its finish. Say if the line reads, is too small or too big, and crowds the text.',
    wrong: 'A picture that looks like placeholder art, blurry or smoothed pixels, a shape line '
      + 'that is the wrong track, covers the text or is missing, or anything but the old cards '
      + 'with the switch off.',
  },
  {
    id: 'upvariety',
    added: '2026-12-15',
    name: 'Upgrade variety: every car takes all 10 levels, its own gain each (small old cars '
      + 'little, tuner icons a lot)',
    where: 'Test link + &upvariety=1: GARAGE, pick a car, UPGRADE on ENGINE and BODY, press 10',
    try: 'Fyat 126, Golf GTI (Folksvagon Gulf GTEye) and Toyoter Soopra: tap each level 1-10 on '
      + 'ENGINE, BODY, SUSPENSION, DRIVETRAIN and read the GAIN. The 126 should gain a little '
      + '(about +4 kW, +10 km/h at 10), the Soopra a lot (about +120 % power, 173 kg off), and '
      + 'every level should show a gain.',
    wrong: 'A level that changes nothing, a 126 that gets near a sports car, a Soopra that gains '
      + 'less than the 126, a wrong number against the one the car then drives at, or anything '
      + 'different with the switch off.',
  },
  {
    id: 'mugello',
    added: '2026-12-15',
    name: 'Mugellow: the Mugello GP circuit at 1/2 (2.6 km), its long straight, the Arrabbiata '
      + 'rights and the hills',
    where: 'Test link + &mugello=1: TRACK SELECT, F1 CIRCUITS, Mugellow',
    try: 'A lap: the long start straight past the pits, San Donato downhill, the fast Arrabbiata '
      + 'rights, the Bucine final corner, the stands; the wide GRAVEL TRAPS on the outside '
      + 'of the fast corners (San Donato, Arrabbiata, Bucine ...), the rails behind them; then a '
      + 'race with the AI.',
    wrong: 'A barrier across the road, a car stuck or leaving the road at the same spot every lap, '
      + 'trees on the road, the climb too steep or flat, a gravel trap that grabs a car too hard '
      + 'or lets it through, gravel on the road or on the inside of a corner.',
  },
  {
    id: 'startsound',
    added: '2026-12-15',
    name: 'Engine start sounds: a petrol start for every petrol engine, a diesel start for every '
      + 'diesel, where the car is',
    where: 'Test link + &startsound=1&parkedsys=1: the Test Centre bays, a police car waking, a '
      + 'broken-down or fuel-stop car moving off; kill your engine with a hard crash, then RESET',
    try: 'Listen as a parked car wakes (a lorry, bus or tractor: the diesel start; any other: the '
      + 'petrol start; the Tesla none). RESET after an engine death: the start. RESET of a running '
      + 'car: no start.',
    wrong: 'A start with no engine starting, none when one does, a petrol start on a diesel '
      + '(or the reverse), a start from an electric car, a start twice, a start far too loud or '
      + 'heard from far away.',
  },
  {
    id: 'rotary',
    added: '2026-12-15',
    name: 'Rotary engine voice: the RX-Sevven (two rotors) and the 787B (four)',
    where: 'Test link + &rotary=1: drive the Madza RX-Sevven (road or drift) and the Madza 787B',
    try: 'Idle, rev through the gears, lift off. The idle should be lumpy and brappy, buzzy and '
      + 'smooth up high; the 787B higher and harder.',
    wrong: 'It sounds like the old four-cylinder, a pitch that does not follow the revs, a click '
      + 'where the loop repeats, much louder or quieter than the other cars.',
  },
  {
    id: 'hockenheim',
    added: '2026-12-15',
    name: 'Hockenheem: the Hockenheimring GP layout at 1/2 (2.2 km), its Parabolika, hairpin and '
      + 'stadium',
    where: 'Test link + &hockenheim=1: TRACK SELECT, F1 CIRCUITS, Hockenheem',
    try: 'A lap: the long Parabolika, the Spitzkehre hairpin, the stadium with its stands, the pit '
      + 'lane beside the start straight; then a race with the AI.',
    wrong: 'A barrier across the road, a car stuck or leaving the road at the same spot every lap, '
      + 'trees on the road, the hairpin too tight to turn.',
  },
  {
    id: 'driftevent',
    added: '2026-12-15',
    name: 'DRIFT EVENT: solo qualifying (2 runs each, the best counts), then the TANDEM BATTLES of '
      + 'the best (Top 16 / 8 / 4 by the field): head to head, lead and chase, a bracket board',
    where: 'Test link + &drift=1&driftevent=1: TRACK SELECT, DRIFT, EBISOO MINIMART, a drift '
      + 'car, VS AI with 5 or more opponents (the AI number is the number of competitors)',
    try: 'TANDEM (12-15): after the qualifying the best are in a bracket, 1st against last. A '
      + 'battle is 2 runs: you LEAD one (judged as qualifying) and CHASE one (judged on staying '
      + 'close, copying the lead\'s line and angle; passing, touching or spinning costs points); '
      + 'the higher total wins, a draw is ONE MORE TIME. The other battles are worked out while '
      + 'you wait; the board shows each round, a final sheet names the winner. The box shows LEAD '
      + 'or CHASE, BATTLE n, RUN k/2 and your points; 4 cards the first time. The pre-race menu '
      + 'has NO LAP COUNT for a drift event. QUALIFYING: A board shows the order; START RUN, the '
      + 'lights, drive the lap (spin, stop or run off the '
      + 'road and the run scores 0); the board fills in with the field\'s runs while you wait; '
      + 'run 2, '
      + 'then the sheet: rank, best, both runs. RESTART makes a new event. A run is judged out of '
      + '100 like a real drift event: LINE 25 (the outer zone, then the clip ring at each bend), '
      + 'ANGLE 25, STYLE 50, less deductions; the split is under each score and in the line '
      + 'after your run. The AI drives the course now (most finish) and the higher difficulties '
      + 'score more.',
    wrong: 'In a battle: the other car ramming you or sitting in the wall, a chase car that '
      + 'never keeps up, a battle that never ends, no board between runs, a laps row in the '
      + 'setup. Qualifying: another car on the track, no score or no split shown at the run\'s '
      + 'end, '
      + 'an AI that '
      + 'sits against the wall, a run that never ends, a '
      + 'board that will not open or a wait that feels long, text cut off on the phone, '
      + 'anything different with the switch off. HUD (12-15): while you drive, the box under the '
      + 'speed shows RUN 1/2, your SCORE so far in PTS and your BEST, in place of the lap time; '
      + 'the sheet is titled QUALIFYING with POINTS big and the split small under; the first '
      + 'time, 8 DRIFT cards explain the goal, the judging, how to start and hold a drift, what '
      + 'costs points and the format (replay from PAUSE > RULES).',
  },
  {
    id: 'driftrec',
    added: '2026-12-15',
    name: 'DRIFT RECORDER (drift round 6, step 1): your qualifying runs are recorded and sent '
      + 'with the phone report, for the AI that will learn from you; nothing changes on screen',
    where: 'Test link + &drift=1&driftevent=1&driftrec=1&report=1 (the drift event as for '
      + 'driftevent), on the phone',
    try: 'Drive your 2 qualifying runs as you really would (a good one and a rough one are both '
      + 'useful). Nothing looks different: no banner, no dot. Afterwards the foreman lists the '
      + 'traces with tools/drifttrace.mjs: one per run, with the points, the split and how the run '
      + 'ended.',
    wrong: 'Anything on the screen that was not there before, a hitch at the end of a run (the '
      + 'post is one short write), the frame rate lower than with the same link without '
      + '&driftrec=1, a run that is not in the list or is listed twice.',
  },
  {
    id: 'drift',
    added: '2026-12-15',
    name: 'DRIFT TRACK (Ebisoo Minimart) and the AI that drifts there: a slide controller in '
      + 'the one AI holds a target slip angle where a drift event asks',
    where: 'Test link + &drift=1: TRACK SELECT, DRIFT, EBISOO MINIMART (a drift car is best: '
      + 'Nissun Sylvya S13 D)',
    try: 'Watch the AI cars and drive it yourself: the AI should throw the car into each bend and '
      + 'hold it sideways round, the better drivers more steadily. ROUND 6 (12-15): the AI now '
      + 'TRACKS YOUR OWN recorded runs on Ebisoo (your line, slip angle, speed and handbrake '
      + 'places), a little differently each driver, the better the closer; low-skill drivers make '
      + 'YOUR kind of mistakes (running wide, over-rotating, the handbrake held) more often, the '
      + 'best rarely. Other tracks and races are untouched.',
    wrong: 'AI cars that slide far less than you do (they still slide about a tenth of the lap '
      + 'against your third), a driver that looks nothing like your line, mistakes that never or '
      + 'always happen, AI cars that never slide, spin every bend, sit still after a spin, hit the '
      + 'cones at the clipping rings, a kerb or barrier in the wrong place, anything different on '
      + 'other tracks, or with the switch off.',
  },
  {
    id: 'racegrip',
    added: '2026-12-14',
    name: 'Race tyres and downforce for race builds: a road car at its race levels runs its '
      + 'series tyre and has its race car\'s aero',
    where: 'Test link + &racegrip=1&buildlist=1: pick a build from its series page (GT3, BTCC, '
      + 'Group B, Kit car, '
      + 'Super 1600, RX Supercar ...), open TYRES (the series tyre is fitted free: GT3 Slick, '
      + 'BTCC Slick, Gravel, RX Mixed), race its class',
    try: 'Build against the purpose-built cars of its series on a circuit (GT3, BTCC), a gravel '
      + 'stage (rally cars) or an RX track; change tyres in TYRES as always; the same build at '
      + 'road levels.',
    wrong: 'A build clearly slower or faster than its series (more than a few %), a road car or a '
      + 'car below its race levels any different, the series tyre missing from TYRES, a '
      + 'purpose-built racer changed, anything different with the switch off.',
  },
  {
    id: 'softedge',
    added: '2026-12-14',
    name: 'Soft edges on patches of loose ground (the Dakar salt lake)',
    where: 'Test link + &softedge=1&dakar456=1: the salt lake (Pairs-Dakkar 6) and the oasis',
    try: 'Look at the edge of the pale salt crust and of the oasis grass: it should break up '
      + 'into speckles on both sides, like the other blended ground, with no clean curve.',
    wrong: 'A clean cut line, a ragged shore that looks like noise on the road, speckles on the '
      + 'tarmac, anything different with the switch off. Also (speckles popping on Dakar mud): '
      + 'drive Dakar 1, 3 and 6 fast and say WHERE a speckle appears, vanishes or changes as you '
      + 'pass (screen edge, tile edge, after a zoom change, behind the car); the same drive with '
      + 'the switch off shows whether it is the switch.',
  },
  {
    id: 'saltwear',
    added: '2026-12-14',
    name: 'The salt lake wears like the other grounds',
    where: 'Test link + &saltwear=1&dakar456=1: Pairs-Dakkar 6, drive across the pale crust',
    try: 'Drive a line through the salt twice: the crust breaks through to dark dirt (now and '
      + 'then to mud) where you drove, as grass does to dirt. Grip is the dirt road\'s.',
    wrong: 'Grip different from before, the crust never breaking, a line that looks like a '
      + 'different ground, anything different with the switch off.',
  },
  {
    id: 'fluidsoak',
    added: '2026-12-14',
    name: 'Oil, fuel and milk soak into soft ground; each splash its own colours',
    where: 'Test link + &fluidsoak=1 (&cargo=1&cargospill=1 for a tanker): tip a tanker or '
      + 'crash an oil-leaking car on dirt, sand, grass or snow, then on tarmac',
    try: 'On soft ground the spill is a dark stain that does not spread and fades in 8-36 s '
      + '(sand quickest, snow slowest) and costs no grip; on tarmac it is as before. Drive '
      + 'through a puddle of each: oil throws dark brown-black, diesel pale amber with a few '
      + 'violet-green drops, milk white; water stays blue-grey.',
    wrong: 'A stain that stays for ever, a slippery stain on dirt, oil on tarmac behaving '
      + 'differently, a splash in water\'s colours, anything different with the switch off.',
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
    name: 'Test Centre: the AI parks in forward, reverse and parallel bays',
    where: 'Test link + &tcmap=1&tcpark=1&ai=4 (or &tctraffic=1 for the learner cars): TRACK '
      + 'SELECT, TEST GROUNDS, TEST CENTRE, watch',
    try: 'Park beside a car park (A in the north-west or the supermarket in the north-east) and '
      + 'watch the AI. Now and then one slows on the ring, turns off along the road, drives the '
      + 'aisle at walking pace, swings into a free bay nose first and stops square, waits 10-30 '
      + 'seconds, backs out, drives back to the ring and waits for a gap before it pulls on. '
      + 'Does it stop square, clear of the parked cars either side? Do the others on the ring '
      + 'carry on round it? Then watch car park B (north, reverse bays: the car drives past the '
      + 'bay, stops, backs in on an arc, straightens and stops square between the lines, then '
      + 'pulls out nose first) and Park Street (south-east, parallel bays: it stops beside the '
      + 'gap, backs in with the wheel over then the other way, and ends in the middle of the '
      + 'gap; it backs a little, looks, and pulls out). Is it square between the lines each time?',
    wrong: 'A car in a bay crooked or over a line, touching a parked car, a car that stops dead '
      + 'on the road or in an aisle and does not move, a car that drives over the bays or the '
      + 'grass, a car that pulls out in front of ring traffic, ring cars crashing into one that '
      + 'is turning off, or anything different with the switch off.',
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
    id: 'crestsign',
    added: '2026-12-16',
    name: 'Warning boards before jumps and dips',
    where: 'Test link + &crestsign=1&estonia=1: Estonian Lift-Off (five jumps), also Ouninpohja, '
      + 'Killder, Fafe, the Stadium Super Truck tracks',
    try: 'Drive a stage. Before every big jump (and every deep dip) a yellow board with a black '
      + 'hump (jump) or trough (dip) stands beside the road, one each side. Does it read as "jump '
      + 'ahead" from above in time to lift? Hit one: it knocks over like a chevron '
      + 'board. (12-16: smaller, 60 % of the first; one board each side of the '
      + 'road at the same distance, like real warning signs; a side that is blocked gets none.)',
    wrong: 'A jump with no board, a board on the road or in a crowd or tree, a board you only '
      + 'see when you are already on the crest, a board for a bump you do not feel, or anything '
      + 'different with the switch off.',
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
    id: 'projtime',
    added: '2026-12-15',
    name: 'Stage results: fair projected times, a penalty for not finishing, a true live place',
    where: 'Test link + &projtime=1&aiwide=1 (&resultspen=1 for the phone table): a rally stage '
      + 'with 16-20 AI and staggered starts (Croatian Crumble, Whaanga at MOBILE and at REAL, '
      + 'Ouninpohja, a Dakar stage); finish mid-field, then open RESULTS',
    try: 'Cars still on the stage, or not started, show ~ and a time from their own pace against '
      + 'their own plan (not quicker than the cars that really drove), plus a few seconds of '
      + 'penalty for not finishing (PEN, more the less of the stage they covered). No two cars '
      + 'on one second: each driver has its own skill. P n/N during the stage matches the final '
      + 'place at the end. A real tie puts YOU ahead.',
    wrong: 'A projected car (~) beating every car that really drove by a big margin, two cars on '
      + 'exactly the same time, your P n/N at the finish not the place the results give, text '
      + 'overlapping at 844x390 or 390x844, a new banner, or anything different with the switch '
      + 'off.',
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
    id: 'buildlist',
    added: '2026-12-14',
    name: 'Race series list their eligible road cars; the Test garage cannot change spec',
    where: 'Test link + &buildlist=1: TEST MODE > GARAGE, the CLASS and '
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
    id: 'nowhoosh',
    added: '2026-12-08',
    name: 'No whoosh lines over a rolling car',
    where: 'Any link: roll any car or lorry',
    try: 'Roll it: the body turns over as before (with its slight blur when it spins fast), '
      + 'with no pale lines drawn across it.',
    wrong: 'Any thin pale lines over a rolling car or truck.',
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
    id: 'parkedsys',
    added: '2026-12-14',
    name: 'Parked cars: engine off, no smoke, no sound, no lights',
    where: 'Test link + &parkedsys=1&tcmap=1&tcpark=1&ai=4 (Test Centre), then the Highway',
    try: 'Test Centre: drive into a parked car in a car park. It is shoved and dented as '
      + 'before but throws no exhaust smoke and makes no engine sound. At night parked cars '
      + 'show no lights. Watch an AI park: its engine and lights go off in the bay, then it '
      + 'starts (a second, silent) and backs out. Highway: a car stopped at the roadside '
      + '(hazards) and a car at the petrol pumps have no exhaust and no sound, lights off at '
      + 'night; the pump car starts, then pulls out. A waiting police car starts and chases '
      + 'when you speed past it (one star).',
    wrong: 'Exhaust smoke, an engine sound or headlights on a parked or stopped car; a parked '
      + 'car that drives off when bumped; a car that creeps down a slope; a pump car or police '
      + 'car that never leaves or reacts later than before; or anything different with the '
      + 'switch off.',
  },
  {
    id: 'tctraffic',
    added: '2026-12-15',
    name: 'Test Centre: roaming learner traffic (slow cars roam every road, park, wait, wake)',
    where: 'Test link + &tcmap=1&tcpark=1&parkedsys=1&tclicence=1&tctraffic=1: TRACK SELECT, TEST '
      + 'GROUNDS, TEST CENTRE (try &ai=4: it does nothing there)',
    try: 'A handful of slow cars (most with L plates, about 30 km/h) wander the whole site: the '
      + 'ring, the cross road, Park Street, Elm Road, Oak Close, the dual carriageway, keeping '
      + 'left. They are never in a procession or a race. Now and then one turns into a car park '
      + 'or a kerb, parks (nose in, backed in, or alongside), its engine goes off and it waits. '
      + 'Soon after, another parked car somewhere wakes (a second, silent), backs out and '
      + 'wanders off. Watch the roundabouts and the side roads: a car waits at its line while '
      + 'one is coming. Drive in front of them, beside them and across a roundabout: do they hold '
      + 'back and wait for you instead of hitting you? SETUP (12-16): the Test Centre setup has '
      + 'NO AI rows (no VS AI, AI count, difficulty, AI cars, laps, ghost, pits); only a TRAFFIC '
      + 'slider, OFF to a busy site (its middle, 50 %, is the usual handful). Set OFF: nothing '
      + 'roams; set high: many cars. Weather and time of day stay.',
    wrong: 'Cars all going the same way in a line round one loop, a road no car ever uses, a '
      + 'site with nothing moving or everything moving, a car that rams you or another car, a car '
      + 'stopped dead on the road or in a lot, two cars locked nose to nose, a car that drives '
      + 'onto the grass or over the bays, a car that does not give way, a parked car that wakes '
      + 'by itself when you bump it or right beside you, a mission bay taken by a car, racer cars '
      + 'on a grid with the AI count set, or anything different with the switch off.',
  },
  {
    id: 'tcmissions',
    added: '2026-12-15',
    name: 'Test Centre: missions 1 to 4, judged like a real test (advisories), mission 4 reworked',
    where: 'Test link + &tcmap=1&tcpark=1&parkedsys=1&tclicence=1&tctraffic=1&tcmissions=1: '
      + 'TRACK SELECT, TEST GROUNDS, TEST CENTRE, MISSIONS (&rules=1 shows the cards again)',
    try: 'Mission 1: the cards walk you through it, then drive 60 m from the forecourt and '
      + 'stop with the whole car inside the painted STOP BOX (stand still a second). Hit a wall, '
      + 'press RESET or roll well past the thick line: each fails with its reason on the end '
      + 'sheet. Mission 2: one lap of the ring road; over 30 mph is an ADVISORY on the sheet, over '
      + '35 mph (more than a second) fails, so does a wheel off the tarmac for over a second. '
      + 'Mission 3: park nose-first in the crossed bay in car park A (between two cars), drive '
      + 'across the grounds to car park B, reverse into its crossed bay, pull out to the box: '
      + 'a crooked park or a wheel on the line is an advisory; clipping a parked car, RESET, '
      + 'parking across the next bay or giving up half in the bay fails. '
      + 'Mission 4 (new): a white line weaves round five cones, goes straight on through a coned '
      + 'box; pull up at the arrow past it and reverse straight back in. A brushed cone is an '
      + 'advisory; a cone knocked over, a cone passed on the wrong side, a hit or RESET fails. '
      + 'The sheet lists the advisories in amber under PASSED. '
      + 'There is no time limit on any mission (the sheet shows the time only). RETRY on '
      + 'the sheet starts again free; NEXT goes on.',
    wrong: 'A sheet that names the wrong reason or never comes, a pass that should have failed '
      + '(or the other way), a banner or counter on the HUD, a card that points at nothing, a '
      + 'retry that leaves the last run behind (cones, traffic, the sheet), or anything '
      + 'different with the switch off.',
  },
  {
    id: 'ghostdodge',
    added: '2026-12-15',
    name: 'AI RACE EACH OTHER: no swerving or lifting for a car far ahead that is not '
      + 'clearly slower',
    where: 'Test link + &ghostdodge=1: any circuit (Snotterton 100, Castle Cum, Monza, '
      + 'Sillystone), a race with 15 or more AI, watch the straights and the hairpin exits',
    try: 'The AI keep their racing line along a straight with other cars ahead; they follow in '
      + 'a car\'s wake and pass it into a corner or on a run, not with a sideways step 50 m back. '
      + 'A car much slower than them (a crash, a spin, a stopped car, a slow one in traffic) is '
      + 'still gone round, early enough, and loose cones and tyres are still dodged.',
    wrong: 'A car that swerves or lifts on an empty straight, cars that never pass each other, '
      + 'more contact than before, a stopped car or a slow one ploughed into, or anything '
      + 'different with the switch off.',
  },
  {
    id: 'hwtracks',
    added: '2026-12-16',
    name: 'Highways listed as tracks: every scenery and road',
    where: 'Test link + &hwtracks=1: TRACK SELECT, ENDLESS ROADS',
    try: 'The category card says 15 (3 sceneries x 5 roads), not 1. Open it: Countryside, Deaf '
      + 'Valley and Getaway Stockholm, each a card saying 5 ROADS; open one: its five roads '
      + '(motorway, interstate, dual c/way, walled, single lane) as layouts. Pick one: the setup '
      + 'names that scenery and road, and LAUNCH drives exactly that one.',
    wrong: 'A count that is not 15, a road that launches the wrong scenery or road, a back button '
      + 'that goes somewhere odd, or anything different with the switch off.',
  },
  {
    id: 'conekerb',
    added: '2026-12-16',
    name: 'Cones no longer catch on the kerb: loose objects slide over it',
    where: 'Test link + &conekerb=1: Surface Bowling Alley (TEST GROUND), then any circuit',
    try: 'Knock cones and tyres at the edge of the floor, in the Bowling Alley and at the grass '
      + 'edge of a circuit: drive through a cone line at speed toward the edge. They should '
      + 'fly over the kerb and the grass, slide on, and stop on the grass or the gravel, or '
      + 'against the fence at the far side.',
    wrong: 'A line of cones standing exactly on the kerb\'s outer edge, cones stopping dead '
      + 'on the kerb, cones outside the fence, or anything different with the switch off.',
  },
  {
    id: 'aihandbrake',
    added: '2026-12-16',
    name: 'AI HANDBRAKE TURNS: the AI pulls the handbrake on hairpins too tight to steer round',
    where: 'Test link + &aihandbrake=1: Col de Turnip 1 or 2 (a Turini rally stage, dry), watch '
      + 'the AI cars on the hairpins; also any tarmac circuit hairpin',
    try: 'On a hairpin the AI brakes in a straight line, turns in and gives the handbrake a short '
      + 'pull: the tail steps out, the car pivots round and drives out with the throttle. A weaker '
      + 'AI sometimes pulls too long (the tail swings round) or too short (the car runs wide). '
      + 'Loose ground (gravel, snow) is as before.',
    wrong: 'A car that spins at every hairpin, pulls the handbrake on a straight or a gentle '
      + 'bend, runs off the road more than before, or anything different with the switch off.',
  },
  {
    id: 'tyrerange',
    added: '2026-12-16',
    name: 'The tyre range: five new brands, ten new tyres, prices that track the result, tyres '
      + 'that wear at their own rate',
    where: 'Test link + &tyrerange=1: Garage, TYRES (any car), then a race on a tyre from each '
      + 'brand',
    try: 'The shop lists WANLEE, COOPA, HANKUK, YOKOHAMMER and MISHLIN after the old brands; each '
      + 'tyre shows its grip bars, the new WEARS line (budget tyres FAST, premium and hard track '
      + 'tyres SLOW) and a price that grows with the tier (the stock Pre-Spun is now 30). Fit a '
      + 'MISHLIN Pilot Sporty, a WANLEE Thrifty and a PIRRELLY Hard and drive the same laps: the '
      + 'dearer road tyre grips more and its wear bar (TYRES, THIS SET) fills slower, the cheap '
      + 'one wears fast. Test mode fits everything free.',
    wrong: 'A tyre that grips less than a cheaper one on every surface, a tyre that cannot be '
      + 'fitted or crashes the shop, text running over text at either screen size, a wear rate '
      + 'that makes a set last a lap or never wear, or anything different with the switch off.',
  },
];
