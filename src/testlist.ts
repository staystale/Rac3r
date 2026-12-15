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
    id: 'colours3',
    added: '2026-12-15',
    name: 'Three colours that each show: the Toyoter Soopra first (roof, wing, mirrors)',
    where: 'Test link + &colours3=1: GARAGE, Toyoter Soopra Mk4 TT, PAINT',
    try: 'Change SECOND (the targa roof panel) and THIRD (the wing blade and end plates, the '
      + 'mirrors) and look at the car on the lift and on the road.',
    wrong: 'A colour that changes nothing, a part in the wrong place, anything else on the car '
      + 'changing, the stock red Supra not looking right with a black roof and wing.',
  },
  {
    id: 'mugello',
    added: '2026-12-15',
    name: 'Mugellow: the Mugello GP circuit at 1/2 (2.6 km), its long straight, the Arrabbiata '
      + 'rights and the hills',
    where: 'Test link + &mugello=1: TRACK SELECT, F1 CIRCUITS, Mugellow',
    try: 'A lap: the long start straight past the pits, San Donato downhill, the fast Arrabbiata '
      + 'rights, the Bucine final corner, the stands; then a race with the AI.',
    wrong: 'A barrier across the road, a car stuck or leaving the road at the same spot every lap, '
      + 'trees on the road, the climb too steep or flat.',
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
    where: 'Test link + &rotary=1: drive the Madza RX-Sevven (road or drift) and, with '
      + '&madza787=1, the Madza 787B',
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
    id: 'cars17',
    added: '2026-12-15',
    name: 'Car batch 17, the thin classes: Renolt Twingo RS 133 (and its R2), Fjord Fiester '
      + 'Rally4, '
      + 'Porch 962C, Madza 787B, Ordi R10 TDI, Toyoter Tundrah Trophy Truck, El Torro Locko, '
      + 'Jon Dear 8R 410, Folksvagon Passatt Folkrace, Folksvagon I.D. Arr, Honder S800',
    where: 'Test link + &twingo=1&fiestar4=1&porch962=1&madza787=1&ordir10=1&tundratt=1'
      + '&torolocko=1&jondear=1&passattfr=1&idr=1&s800=1&buildlist=1&racegrip=1 (any one switch '
      + 'alone works): pick each new car in the Test garage by its class (Group C, LMP1, Trophy '
      + 'truck, Monster truck, Tractor, Hillclimb Unlimited, Sports up to 1.2 L); upgrade the '
      + 'Twingo, the Fiester (ENGINE 6, BODY 6, SUSPENSION 7, DRIVETRAIN 6) and the Passatt '
      + '(ENGINE 4, BODY 5, SUSPENSION 4) to their race levels',
    try: 'Drive each car on a fitting level (circuit, rally stage, hill climb); its size, weight, '
      + 'power and sound against the real car; the race builds at their levels (flares, wing, '
      + 'cage). The Madza 787B has a rotary sound only with &rotary=1: else the four-cylinder '
      + 'note.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a race build not '
      + 'entering its series, the Fiester losing its engine swap at ENGINE 9, anything different '
      + 'with every switch off.',
  },
  {
    id: 'aicorner',
    added: '2026-12-15',
    name: 'AI CORNER SPEED BY THE GROUND: loose ground (gravel, sand, snow, dirt) is taken with a '
      + 'margin from the surface\'s own grip curve; ice and snow patches in a corner are planned',
    where: 'Test link + &aicorner=1: any rally stage (Fafe, Sardinia, Estonia), a Dakar stage, '
      + 'Corsica; AI on any difficulty',
    try: 'Watch the AI at the top difficulties on gravel: they should stay on the road in the '
      + 'bends instead of running wide into the grass. Tarmac laps are unchanged.',
    wrong: 'AI clearly slower on tarmac, crawling on gravel, still sliding wide at every bend, '
      + 'anything different with the switch off.',
  },
  {
    id: 'driftevent',
    added: '2026-12-15',
    name: 'DRIFT EVENT, SOLO QUALIFYING: every competitor does 2 solo runs of the drift track, one '
      + 'car on the track, the best counts; a board between runs, a sheet at the end',
    where: 'Test link + &drift=1&driftevent=1: TRACK SELECT, DRIFT, EBISOO MINIMART, a drift '
      + 'car, VS AI with 5 or more opponents (the AI number is the number of competitors)',
    try: 'A board shows the order; START RUN, the lights, drive the lap (spin, stop or run off the '
      + 'road and the run scores 0); the board fills in with the field\'s runs while you wait; '
      + 'run 2, '
      + 'then the sheet: rank, best, both runs. RESTART makes a new event. A run is judged out of '
      + '100 like a real drift event: LINE 25 (the outer zone, then the clip ring at each bend), '
      + 'ANGLE 25, STYLE 50, less deductions; the split is under each score and in the line '
      + 'after your run. The AI drives the course now (most finish) and the higher difficulties '
      + 'score more.',
    wrong: 'Another car on the track, no score or no split shown at the run\'s end, an AI that '
      + 'sits against the wall, a run that never ends, a '
      + 'board that will not open or a wait that feels long, text cut off on the phone, '
      + 'anything different with the switch off.',
  },
  {
    id: 'aiwide',
    added: '2026-12-15',
    name: 'AI RUNS WIDE: the racing line\'s spacing is read right on every rally and Dakar stage '
      + '(it was 1.4-2 x too long), so the AI takes corners at the speed they can hold, brakes '
      + 'where it planned to and sees as far ahead as it meant to',
    where: 'Test link + &aiwide=1: Croatian Crumble in the Mikra R1 (Rally up to 1.2), also '
      + 'Corsica, Japan, Fafe, Sardinia, Estonia, any Dakar stage; AI on any difficulty, with '
      + 'many AI (staggered starts)',
    try: 'The top difficulty should stay on the road in the bends and finish near a good '
      + 'player\'s time (Croatia: about 1:34); each harder difficulty should be faster than the '
      + 'one below it. Circuits and the rallycross are unchanged.',
    wrong: 'AI still running wide or off the road in corners, harder difficulties not faster, '
      + 'a stage AI crawling, anything different on a circuit, anything different with the '
      + 'switch off.',
  },
  {
    id: 'drift',
    added: '2026-12-15',
    name: 'DRIFT TRACK (Ebisoo Minimart) and the AI that drifts there: a slide controller in '
      + 'the one AI holds a target slip angle where a drift event asks',
    where: 'Test link + &drift=1: TRACK SELECT, DRIFT, EBISOO MINIMART (a drift car is best: '
      + 'Nissun Sylvya S13 D)',
    try: 'Watch the AI cars and drive it yourself: the AI should throw the car into each bend and '
      + 'hold it sideways round, the better drivers more steadily. Other tracks and races are '
      + 'untouched.',
    wrong: 'AI cars that never slide, spin every bend, sit still after a spin, hit the cones at '
      + 'the clipping rings, a kerb or barrier in the wrong place, anything different on other '
      + 'tracks, or with the switch off.',
  },
  {
    id: 'racegrip',
    added: '2026-12-14',
    name: 'Race tyres and downforce for race builds: a road car at its race levels runs its '
      + 'series tyre and has its race car\'s aero',
    where: 'Test link + &racegrip=1&buildlist=1 (and a race build switch, e.g. &gtrgt3=1'
      + '&astrabtcc=1): pick a build from its series page (GT3, BTCC, Group B, Kit car, '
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
    id: 'stones2',
    added: '2026-12-14',
    name: 'More small stones to hit on every off-road stage',
    where: 'Test link + &stones2=1: any WRC stage, a Dakar stage or a generated rally stage',
    try: 'Drive the verges: about twice the loose stones a km as before (300 a km, most of them '
      + 'in the nearest 4 m beside the road), pebbles to small boulders, each shoved when hit. '
      + 'Tarmac hill climbs, circuits, ovals and rallycross are as before.',
    wrong: 'A stone on the road or inside a tree or rock, too many or too few, a stutter on the '
      + 'stoniest stage (Dakar), any stone on a tarmac track, anything different with the '
      + 'switch off.',
  },
  {
    id: 'softedge',
    added: '2026-12-14',
    name: 'Soft edges on patches of loose ground (the Dakar salt lake)',
    where: 'Test link + &softedge=1&dakar456=1: the salt lake (Pairs-Dakkar 6) and the oasis',
    try: 'Look at the edge of the pale salt crust and of the oasis grass: it should break up '
      + 'into speckles on both sides, like the other blended ground, with no clean curve.',
    wrong: 'A clean cut line, a ragged shore that looks like noise on the road, speckles on the '
      + 'tarmac, anything different with the switch off.',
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
    id: 'cars16',
    added: '2026-12-15',
    name: 'Car batch 16, the drift cars: Nissun Sylvya S13 (road) with the old drift car its '
      + 'Drift Pro build, Sylvya S15 Spek-Arr, Madza RX-Sevven, Toyoter Chasah Tourer Vee, '
      + 'Nissun Skylane 25GT-T, and Drift Pro builds of the Soopra, 350Zed and Em3',
    where: 'Test link + &s13road=1&s15=1&rx7=1&chaser=1&skyline=1&supradrift=1&zdrift=1'
      + '&e46drift=1&driftspec=1&racegrip=1&buildlist=1 (any one switch alone works): the new '
      + 'cars are in the garage as road cars; in the Test garage pick a car under DRIFT PRO (its '
      + 'build) or upgrade one to ENGINE 8, BODY 6, SUSPENSION 7, DRIVETRAIN 7 (Em3: ENGINE 7)',
    try: 'Drive each road car, then its drift build on a twisty circuit: the steering lock (49 '
      + 'deg), the softer rear that breaks loose and holds angle, no ABS or traction control '
      + '(?driftspec); the arches, wing and stickers by level; the Drift tyre fitted. The '
      + 'RX-Sevven has a rotary sound only with &rotary=1: else the four-cylinder note (and '
      + 'the nearest turbo note).',
    wrong: 'A build not entering Drift Pro, a drift build that grips like its road car (with '
      + '?driftspec), a road car too fast or too slow for its class, looks unlike the real car, '
      + 'anything different with every switch off (the old drift car is as it was).',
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
    name: 'Results: unfinished cars get the time their own run gives',
    where: 'Test link + &projtime=1 (&resultspen=1 for the phone table): a rally stage with 20 AI '
      + '(Croatian Crumble, hardest difficulty), finish fast, then open RESULTS; also a lap race '
      + 'you leave early',
    try: 'No cars share one identical time any more: a car still on the stage shows ~ and the '
      + 'time its own run gives (its time so far over the share of the stage it covered); a car '
      + 'that has not started, or was home before your start, shows its driver own time (the '
      + 'prediction with a few per cent either way). The AI near the top are the ones that '
      + 'really drove.',
    wrong: 'Two or more cars on exactly the same time, a time that does not fit how far the car '
      + 'got, a car that finished showing ~, text overlapping at 844x390 or 390x844, or anything '
      + 'different with the switch off.',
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
    name: 'Test Centre: learner traffic, no racer AI (slow cars that park and pull out)',
    where: 'Test link + &tcmap=1&tcpark=1&parkedsys=1&tclicence=1&tctraffic=1: TRACK SELECT, TEST '
      + 'GROUNDS, TEST CENTRE (try &ai=4: it does nothing there)',
    try: 'About ten slow cars (most with L plates) drive the ring and the spine road at about '
      + '30 km/h. Watch the top roundabout: a car coming up to it waits at its line while one '
      + 'is coming round. Now and then one slows, turns into a car park, parks in a free bay '
      + 'nose first, waits, backs out and rejoins; and a car standing in a bay wakes (a second, '
      + 'silent), backs out and drives on. Drive in front of them, beside them and across the '
      + 'roundabout: do they hold back and wait for you instead of hitting you?',
    wrong: 'A car that rams you or another car, a car stopped dead on the road or in a lot, '
      + 'two cars locked nose to nose, a car that drives onto the grass or over the bays, a car '
      + 'that does not give way to one on the roundabout, a car that wakes by itself when you '
      + 'bump it, racer cars on a grid with the AI count set, or anything different with the '
      + 'switch off.',
  },
  {
    id: 'tcmissions',
    added: '2026-12-15',
    name: 'Test Centre: missions 1 to 4 (pull away, a clean lap, parking, the coned course)',
    where: 'Test link + &tcmap=1&tcpark=1&parkedsys=1&tclicence=1&tctraffic=1&tcmissions=1: '
      + 'TRACK SELECT, TEST GROUNDS, TEST CENTRE, MISSIONS (&rules=1 shows the cards again)',
    try: 'Mission 1: the cards walk you through it, then drive 60 m from the forecourt and '
      + 'stop with the whole car inside the painted STOP BOX (stand still a second). Brake late '
      + 'and roll over the thick line, hit a wall, press RESET: each fails with its reason on '
      + 'the end sheet. Mission 2: one lap of the ring road without touching anything, off the '
      + 'tarmac more than a second, or over 50 km/h for more than two seconds. Mission 3: park '
      + 'nose-first in the crossed bay in car park A (between two cars), drive across the grounds '
      + 'to car park B, reverse into its crossed bay, pull out to the box on the entrance road: '
      + 'whole car inside the lines, within 8 degrees, still for a second; clip a parked car, '
      + 'ride over a line into the next bay, press RESET and it fails. '
      + 'Mission 4: the eight cones, then the three painted-arrow gates (east, back west, east), '
      + 'then drive past the coned box and reverse in; a cone moved, a gate missed fails. '
      + 'There is no time limit on any mission (the sheet shows the time only). RETRY on '
      + 'the sheet starts again free; NEXT goes on.',
    wrong: 'A sheet that names the wrong reason or never comes, a pass that should have failed '
      + '(or the other way), a banner or counter on the HUD, a card that points at nothing, a '
      + 'retry that leaves the last run behind (cones, traffic, the sheet), or anything '
      + 'different with the switch off.',
  },
];
