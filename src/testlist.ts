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
    id: 'aitrailers',
    added: '2026-12-09',
    name: 'Racing: the AI lorries tow a trailer when yours does',
    where: 'Add &aitrailers=1&cargo=1&cargomore=1&cargospill=1&cargoloose=1 to the link; pick the '
      + 'Scanyah or the Volvoh with a trailer in the garage, then a race with AI of your class',
    try: 'Every AI lorry of the same class (a Scanyah or a Volvoh) is on the grid with a trailer '
      + 'of the same type as yours, as long as its slot, and tows it round the lap. Roll or '
      + 'crash one: its load spills as yours does. Without a trailer of your own nothing changes.',
    wrong: 'An AI lorry with no trailer, or a different one; a trailer that is not behind its '
      + 'cab at the start or after a reset; a trailer drawn but not hit by anything; an AI lorry '
      + 'that jackknifes on the first corner every time; a frame stutter on a full grid.',
  },
  {
    id: 'hwlorries',
    added: '2026-12-08',
    name: 'Highway traffic: articulated lorries with real trailers',
    where: 'Add &hwlorries=1&cargo=1&cargomore=1&cargospill=1&cargoloose=1 to the link; a highway '
      + 'drive with traffic (motorway, interstate, dual, walled, twisty)',
    try: 'Now and then a lorry (a Scanyah or a Volvoh) with a trailer is among the traffic, about '
      + 'one vehicle in twenty on the motorway, fewer on walled and single-lane roads. It keeps '
      + 'the inside lane at 90 km/h and pulls out only to pass something slower. Curtainsiders '
      + 'are the most, then boxes, flatbeds, tankers, timber and car transporters. Bump one hard '
      + 'or tip it: a tanker spills, a load comes off.',
    wrong: 'A lorry that blocks a lane and stays, a trailer that is not behind its cab, a '
      + 'lorry in the fast lane for no reason, a trailer that flies off when nothing hit it, a '
      + 'frame stutter when lorries are near.',
  },
  {
    id: 'trafficgone',
    added: '2026-12-08',
    name: 'Highway traffic: a stopped or wrecked car vanishes out of sight, never in view',
    where: 'Add &trafficgone=1 to the link; a highway drive with traffic (any road)',
    try: 'Hit a car so that it goes off the road, or watch one that has: a slightly damaged '
      + 'car on the verge just sits there or drives on, it is not taken away after a few '
      + 'seconds. A badly crashed car standing in the lanes, or any car stood still for ten '
      + 'seconds, is gone once you have driven on and it is off screen. Other cars keep '
      + 'coming, the road does not thin out.',
    wrong: 'A car that vanishes or jumps while you can see it, a slightly damaged car taken '
      + 'off the road after a few seconds, a wreck that is still there a long way back, '
      + 'the road emptier than before.',
  },
  {
    id: 'f1spread',
    added: '2026-12-08',
    name: 'F1 teams: wider gaps, each team follows its levels',
    where: 'Add &f1spread=1 to the link; garage: SINGLE-SEATER / F1, any of the ten teams',
    try: 'The garage levels now read, engine / body / suspension / gearbox / quality: Freeari '
      + '9 9 9 9 7, MacLaren 9 9 9 9 8, BMV Sowber 9 9 9 9 9, down to Force Indya 8 7 8 7 7 (none '
      + 'at 10: every stat has room to upgrade). '
      + 'Race a Freeari against a Force Indya on Thruston with the same driving: the gap is '
      + 'about a second a lap (it was about 0.8). Mid-field teams sit between them.',
    wrong: 'A top team that is slower round a lap than a bottom team, a team whose levels do not '
      + 'match the table, a car that feels different with the switch off than before, a lower '
      + 'team that breaks down less than a higher one.',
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
    id: 'turiniclear',
    added: '2026-12-08',
    name: 'Turini: the corner dressing off the road',
    where: 'Test link + &turini=1&turiniclear=1',
    try: 'Drive the hairpins in the middle of the stage: the chevron boards, flags, cones, crowds '
      + 'and blocks stand past the road, on the OUTSIDE of each bend, not across it. The start '
      + 'and finish areas are as before.',
    wrong: 'A board, flag, crowd or block still on the road in a hairpin, a chevron facing the '
      + 'wrong way, something floating over the other leg of a hairpin.',
  },
  {
    id: 'acropolis',
    added: '2026-12-08',
    name: 'Acropolis (WRC stage 5): narrow rocky mountain gravel climb in Greece',
    where: 'Test link + &acropolis=1: TRACK SELECT > RALLY, Acropolis Anchovy',
    try: 'Drive the 2.3 km climb past olive trees and dry-stone walls: hairpins, boulders close to '
      + 'the road, a long stage of loose gravel. Small rocks move when hit; boulders and walls '
      + 'do not.',
    wrong: 'A boulder, wall or tree you cannot avoid on the road, painted lines on the gravel, a '
      + 'stage far under 3 or over 6 minutes.',
  },
  {
    id: 'safariford',
    added: '2026-12-08',
    name: 'Safari splashes as a ford band across the road',
    where: 'Test link + &safari=1&safariford=1',
    try: 'Drive Safari: the two water crossings are a shallow band 10 m long that runs off into '
      + 'the scrub on both sides, instead of round pools wider than the road.',
    wrong: 'A band that stops short of the scrub so you can drive round it, or one that looks '
      + 'different from a puddle.',
  },
  {
    id: 'fordsound',
    added: '2026-12-08',
    name: 'The ford sound (the owner picked B4): entry splash, run, exit splash',
    where: 'Test link + &safari=1&safariford=1: drive through the Safari ford at 40 to 80 km/h',
    try: 'As the front wheels go in: the entry splashes and a river bed that swells. While you '
      + 'cross: a lower splash about every half second, louder the faster you go. As the last '
      + 'wheel comes out: one exit splash, and the river fades away. A short puddle has no exit '
      + 'splash. Is this the B4 you picked?',
    wrong: 'A splash on dry ground, an exit splash from a puddle, splashes that stop in the middle '
      + 'of the ford, a click where the river starts or stops, the bed louder than the engine.',
  },
  {
    id: 'cargo',
    added: '2026-12-08',
    name: 'Lorry cargo, phase A (your own rig): flatbed, box and tanker trailers with loads',
    where: 'Add ?cargo=1 to the address; garage: the Scanyah R-Series, the TRAILER row cycles '
      + 'curtainsider, flatbed (pipes / pallets / container), box, fuel tanker, milk tanker, '
      + 'without',
    try: 'Pick each trailer and drive: a flatbed with steel pipes (26 t), pallets (20 t) or a '
      + 'container (24 t, the tallest: it lifts a wheel at about 0.32 g), the box (20 t), a fuel '
      + 'tanker (27.5 t) and a milk tanker (32.8 t): heavier ones accelerate slower (0-60 km/h '
      + '20 s for the curtainsider, 28 s for the milk tanker) and weigh more on the cab. Look at '
      + 'each one from above.',
    wrong: 'A load that does not look like its name, a trailer that lifts too soon or never, a '
      + 'picture that jumps or flickers, a trailer left over after you choose WITHOUT.',
  },
  {
    id: 'cargomore',
    added: '2026-12-08',
    name: 'More lorry cargo: timber, a military flatbed, a car transporter (needs ?cargo=1)',
    where: 'Add ?cargo=1&cargomore=1; the TRAILER row of the Scanyah: timber · logs, military · '
      + 'tarpaulin, car transporter · loaded and empty',
    try: 'Pick each and look from above: a log stack on bolsters, an olive tarpaulin over crates, '
      + 'a two-deck transporter with eight cars, and the same empty. Drive them: the loaded '
      + 'transporter is the tallest load and lifts a wheel earliest (about 0.30 g).',
    wrong: 'A body that looks like another, a trailer that behaves like the curtainsider, '
      + 'cars drawn on the empty transporter.',
  },
  {
    id: 'rollsound',
    added: '2026-12-08',
    name: 'A lorry or trailer that rolls sounds as big as it is',
    where: 'Add ?rollsound=1 (with ?cargo=1 for the trailers); roll the Scanyah or the Volvoh, '
      + 'with and without a trailer, and tip a trailer over on a bend',
    try: 'The roll: each time the body lands there is a heavy crash (the medium crash, not the '
      + 'light thud) and the roll crunch at full strength, and the landing of the trailer is as '
      + 'loud as the cab. A roll in a car sounds as before.',
    wrong: 'A lorry or trailer that rolls with no crash sound, a light thud for a 30 t rig, the '
      + 'trailer landing faint, a car roll that changed, a sound that sticks or repeats.',
  },
  {
    id: 'cargospill',
    added: '2026-12-08',
    name: 'A tanker spills: fuel and milk on the ground (needs ?cargo=1)',
    where: 'Add ?cargo=1&cargospill=1; the fuel or milk tanker behind the Scanyah; hit a wall or '
      + 'roll it',
    try: 'A hard hit on the tanker, or rolling it, splits its tank at one place: where the hit '
      + 'struck the shell, or the lowest edge as it lands (else the rear valve). The liquid drips '
      + 'from THAT spot, which moves and turns with the tanker, and a pool grows outward from it '
      + '(brown fuel with a sheen, pale milk), spreading downhill on a slope; it is slippery '
      + '(about 0.3 of the grip for fuel, 0.55 for milk; sand, gravel and grass soak it up; '
      + 'rain washes '
      + 'milk away) and the trailer weighs less as it empties. A short burst of spray from the '
      + 'hole at each impact, then plain dripping. Drive through it. No fire. Sound: a quiet gush '
      + 'fading out as the tank splits, then a glug that gets quieter as it empties and stops when '
      + 'it is empty, from the trailer behind you.',
    wrong: 'A tank that leaks from a nudge, one that never leaks in a crash, a spill that stays '
      + 'forever on grass, the truck still the same weight when empty, any fire. A gush from a '
      + 'nudge that does not leak, a glug that goes on after the tank is empty or cuts off with '
      + 'a click, the sound staying at your car when the trailer is left behind.',
  },
  {
    id: 'cargoroll',
    added: '2026-12-08',
    name: 'Each trailer rolls as itself: tanker, container, pipes, logs, tarpaulin, transporter',
    where: 'Add ?cargo=1&cargomore=1&cargospill=1&cargoroll=1; the TRAILER row of the Scanyah; '
      + 'tip a trailer over on a bend',
    try: 'Roll each trailer and look at it on its side and on its roof: a tanker is a round barrel '
      + 'with its rings, a container is orange corrugated steel on the deck, pipes are strapped '
      + 'tubes, logs are bark between bunks, the tarpaulin is a ribbed olive dome, a transporter '
      + 'shows its cars (or the empty frame). Each is different at every stage of the roll.',
    wrong: 'Any trailer that lies down as the plain grey curtainsider, a side that does not match '
      + 'its top view, a trailer that flickers at a roll angle, a tanker with a square body.',
  },
  {
    id: 'truckdebris',
    added: '2026-12-08',
    name: 'A lorry crash leaves a mess: cab and trailer shed like a car, and more',
    where: 'Add ?cargo=1&cargomore=1&cargospill=1&truckdebris=1; the Scanyah with any trailer; '
      + 'hit a wall hard or roll the rig',
    try: 'Crash the rig or roll it: the cab throws panels, wings, mirrors and glass, the trailer '
      + 'its curtain or box panels, and both leave paint chips and sparks (the trailer used to '
      + 'leave none); a rolled rig leaves many pieces along its slide (about 17 a hit or roll, a '
      + 'car about 4), up to 40 parts on the ground before the oldest fade.',
    wrong: 'A lorry that sheds nothing, pieces that vanish at once, a hitch in the frame rate '
      + 'with the mess, the terrain looking flat or repainted where the pieces lie.',
  },
  {
    id: 'cargoloose',
    added: '2026-12-08',
    name: "A trailer's load comes off: pallets, pipes, logs, a container, transporter cars",
    where: 'Add ?cargo=1&cargomore=1&cargoloose=1 (with ?dev=1 for the load line); the TRAILER '
      + 'row of the Scanyah',
    try: 'Roll the trailer (steer hard at speed): the straps break and the load goes in about a '
      + 'second (a container stays on about a third of the time); a heavy load leaning far (about '
      + 'two thirds of the way to the tip point for half a second) snaps its straps before it '
      + 'goes over. A hard hit or really rough driving loosens pieces too. Pieces stay on the '
      + 'ground as real objects: pallets and crates break, logs and pipes roll, a container is a '
      + 'heavy block; cars hit them and are pushed, slowed, hurt and may puncture a tyre. The '
      + 'trailer weighs less and sits lower; once the load is all off it draws bare. The loaded '
      + 'transporter carries six real cars of the roster (three on each deck, nose to tail) and '
      + 'drops them driverless, damaged by the fall; each leaves the deck as it falls. On the '
      + 'highway the pieces go with the road behind you.',
    wrong: 'A load that stays on a rolled trailer, a load that comes off in ordinary driving, '
      + 'pieces that cannot be pushed, a trailer still drawn loaded when its load is gone, cars '
      + "on the transporter that are not the game's own cars, a driverless car that drives off.",
  },
  {
    id: 'safari',
    added: '2026-12-08',
    name: 'Safari (WRC stage 4): fast red-earth road across the Kenyan savannah, with water',
    where: 'Test link + &safari=1: TRACK SELECT > RALLY, Safari Sapphire',
    try: 'Drive the 4.4 km wide earth road past acacias and termite mounds: two shallow water '
      + 'splashes cross it (slower, less grip). Small rocks move when hit; boulders do not.',
    wrong: 'A boulder or tree you cannot avoid on the road, a splash you cannot see coming, '
      + 'painted lines on the earth, a stage far under 3 or over 6 minutes.',
  },
  {
    id: 'looserocks',
    added: '2026-12-08',
    name: 'The little rocks move: every small scenery rock is a loose stone',
    where: 'Test link + &looserocks=1: any level with rocks (Sardinia, Ouninpohja, Dakar, stages)',
    try: 'Drive into the small rocks beside the road: they shove away (the bigger ones barely), '
      + 'like the stones on Spikes Peak; the big boulders (over 1.2 m) stay solid.',
    wrong: 'A small rock that stops the car dead, a stone that floats, jumps or flies off, a big '
      + 'boulder that moves, frame drops on a rocky stage.',
  },
  {
    id: 'dakarground',
    added: '2026-12-08',
    name: 'Dakar ground: soft noise patches of sand, gravel, hardpan, rock and salt',
    where: 'Test link + &dakar=1: TRACK SELECT > RALLY, any Pairs-Dakkar stage',
    try: 'Drive off the route across the desert: the ground changes in soft ragged patches (pale '
      + 'sand slows you, grey gravel and pale salt grip differently, rock is firm) with no hard '
      + 'shapes or straight edges.',
    wrong: 'A straight or hard-edged patch, a seam or grid across the ground, a patch whose '
      + 'look does not match its grip, sand where a dune field should be and is not.',
  },
  {
    id: 'sardinia',
    added: '2026-12-07',
    name: 'Sardinia (WRC stage 3): narrow rough rocky gravel through scrub',
    where: 'Test link + &sardinia=1: TRACK SELECT > RALLY, Sardinia Sardine',
    try: 'Drive the 4 km narrow gravel road through the rocky scrub: the real rises of the '
      + 'track, granite boulders and cork oaks kept 5 m off the road.',
    wrong: 'A boulder or tree you cannot avoid on the road, a crest that throws the car, a road '
      + 'too narrow to pass a rival, a stage far under 3 or over 6 minutes.',
  },
  {
    id: 'ouninpohja',
    added: '2026-12-07',
    name: 'Ouninpohja (WRC stage 2): Rally Finland gravel with jump crests',
    where: 'Test link + &ouninpohja=1: TRACK SELECT > RALLY, Ouninpoohja',
    try: 'Drive the 4 km stage on loose gravel through the forest. Three jump crests: a gentle '
      + 'one first, then bigger; spectators stand at each and the forest is cleared round the '
      + 'landings. Try them at your own pace and flat out; the big one by the yellow house.',
    wrong: 'A crest you cannot see or read, a landing that is a wall or has a tree or rock in '
      + 'it, a jump that flips the car at a sensible speed, trees on the road, a stage far '
      + 'under 3 or over 6 minutes.',
  },
  {
    id: 'turini',
    added: '2026-12-06',
    name: 'Col de Turini (WRC stage 1): the Monte-Carlo climb, traced from the map',
    where: 'Test link + &turini=1: TRACK SELECT > RALLY, Col de Turnip (the weather in the '
      + 'setup: snow, ice, night)',
    try: 'Drive the stage Moulinet to the col (about 6 km, 21 hairpins, a climb); try the snow '
      + 'weather and a night start. Look at the hairpins against the real road shape, the drops '
      + 'at the outsides, the firs, the rock cut, the village at the start and the crowds.',
    wrong: 'A hairpin too tight to turn or folded on itself, the road floating or cut by the '
      + 'ground, a drop with no ground under it, props on the road, a stage far over 7 minutes, '
      + 'snow drawn that the weather did not lay.',
  },
  {
    id: 'sst',
    added: '2026-12-07',
    name: 'Stadium Super Trucks, five tracks: L.A. Lively SST, Nitrous Nook SST, Wobbly Stadium '
      + 'SST, The Birds Mess SST, Brands Snatch Indy SST (jump ramps, no joker)',
    where: 'Add ?sst=1 to the address (the two trucks are in the garage); TEST MODE > SUPER '
      + 'TRUCKS: choosing a track there selects a Super truck when you have one, and the AI '
      + 'field is the trucks',
    try: 'Ramps with a red lip (L.A. Lively 3, Nitrous Nook 4 beside its own gap jump, Wobbly 2, '
      + 'Birds Mess 3 on its sweepers, Brands Indy 3 on its two straights): a JUMP board and a '
      + 'crowd by each. '
      + 'Take each at slow and at full speed: you fly 4-54 m and land on clear road. '
      + 'Drive past one beside it. Race with the AI: they take '
      + 'the jumps too. Wobbly is one file of trucks on one path, not two lanes head to head.',
    wrong: 'A ramp you cannot see coming, one you cannot avoid, a landing short of or into a '
      + 'wall or the underpass, a truck stuck on a ramp, the AI wrecked by one, a lap that '
      + 'feels flat and boxy.',
  },
  {
    id: 'dakar',
    added: '2026-12-06',
    name: 'Paris-Dakar stages: open desert, checkpoint gates, a map and a compass',
    where: 'Test link + &dakar=1: TRACK SELECT > RALLY, Pairs-Dakkar 1, 2, 3 (a dawn, a noon and '
      + 'an evening start with the day clock on)',
    try: 'There is no road: steer by the compass (top left) and the pause menu MAP (landmarks '
      + 'only, no route; you are a red X on it). A gate is two tall orange '
      + 'banner poles at its ends and a red pair where the route runs; a missed one costs 60 s. '
      + 'Dunes (pale sand) bog you; cutting across the dune field '
      + 'inside a bend is shorter, if you do not stick. Other racers follow the route through '
      + 'the gates. v2 terrain: steep hills and dune ridges, big pits, hidden shallow pits (only '
      + 'a dark far wall shows), a dry wadi across the way, raised tables with steep edges and '
      + 'two boulders at the '
      + 'lip, oases (water, grass, palms), patches of salt, gravel and sand ripples. Add '
      + '&dakarhint=1 for a gold tick on the compass toward the next gate.',
    wrong: 'Gates you cannot see, a gate that counts when you missed it or not when you passed, '
      + 'a bog you cannot get out of, the map showing the route or you, racers lost, a stage far '
      + 'under 3 or over 6 minutes, the compass pointing the wrong way.',
  },

];
