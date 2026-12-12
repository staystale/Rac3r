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
    id: 'pinsnap',
    added: '2026-12-12',
    name: 'A lorry that rolls hard throws its trailer and load',
    where: 'Add &pinsnap=1&cargomore=1&cargoloose=1 to the link; the Scanyah or Volvoh with a '
      + 'loaded trailer; roll the cab fast (hit a wall or a ramp at speed)',
    try: 'The trailer goes over with its load spilling, not stood up again behind the cab. '
      + 'Reset (R) still puts the trailer back behind the cab, upright, with a full load.',
    wrong: 'A trailer that stands up straight after the cab rolls; a trailer left behind or '
      + 'crooked after a reset; a trailer jumping when the cab is pushed by a barrier.',
  },
  {
    id: 'aitrailers',
    added: '2026-12-12',
    name: 'Racing: the AI lorries tow your trailer too',
    where: 'Add &aitrailers=1&cargomore=1&cargoloose=1 to the link; in the garage pick the Scanyah '
      + 'or the Volvoh with a trailer (try the box, the tanker, the logs, the car transporter), '
      + 'then a circuit or oval race with AI cars of the same model or class',
    try: 'Each AI lorry (Scanyah or Volvoh) is on the grid with a trailer of your type, the grid '
      + 'spaced to the rig length and even, you at the back. They pull away without folding up '
      + 'and take the corners slower than a lorry alone. Roll or crash one: its load comes off '
      + 'as yours does. After its reset its trailer is behind it again with a full load. With a '
      + 'car, or a lorry with no trailer, nothing changes.',
    wrong: 'An AI lorry with no trailer, or another type; a trailer overlapping a rig beside or '
      + 'ahead or standing on a barrier at the start; a rig that folds up on the first corner or '
      + 'sits stuck; a trailer not behind its cab after a reset; a trailer you drive through; '
      + 'every lorry rolling at the same bend; a frame stutter on a full grid.',
  },
  {
    id: 'finishplace',
    added: '2026-12-12',
    name: 'The finish jingle plays for your place after a stage too',
    where: 'Add ?finishplace=1; a rally stage (e.g. Sardinia) and a circuit race to the results',
    try: 'Finish a stage and a lapped race at different places: the results screen plays your '
      + 'jingle once - 1st, 2nd, 3rd, 4th to 10th, 11th and below, last - matching the place on '
      + 'the table (time penalties included).',
    wrong: 'No jingle after a stage, a jingle for a different place than the table shows, a '
      + 'jingle playing twice or for another car.',
  },
  {
    id: 'jingleclear',
    added: '2026-12-12',
    name: 'The finish jingle heard on the results: the cheer stops, the race goes quiet',
    where: 'Test link + &jingleclear=1: finish an oval race (any place), look at the results; '
      + 'then a rallycross race, a rally or Dakar stage, a hill climb and a highway race '
      + '(with rivals, and alone with a finish)',
    try: 'The chequered flag sound is louder as you cross the line, with the crowd cheer (the '
      + 'cheer is equally loud on every track and stage). The cheer keeps playing over the '
      + 'podium; when the results TABLE opens it fades out and only the jingle of your place '
      + 'plays, a little louder, with the race quiet behind it. Your row on the table flashes '
      + 'on the notes of the jingle (on the highway too), then stays as it is. Press RESTART: '
      + 'the race is at full sound again.',
    wrong: 'No cheer heard at the line (oval or stage), the cheer still playing over the '
      + 'jingle, the jingle hard to hear, the flag too quiet or harsh, the race loud behind the '
      + 'results, the flash out of time with the jingle or never stopping, the race silent or '
      + 'quiet after RESTART, a click as the cheer stops.',
  },
  {
    id: 'soundgone',
    added: '2026-12-12',
    name: 'Sounds that belong to a place or a car: reset, restart and cars taken away',
    where: 'Test link + &soundgone=1: crash hard (or watch a crash), then press RESET; later '
      + 'RESTART in the middle of a crash, a train or a refuel',
    try: 'After a hard crash, RESET: your crash sound fades out quickly (about a quarter of '
      + 'a second); another car\'s crash, a train or an animal gets quieter as you drive '
      + 'away. RESTART: every sound of the old race stops at once. A car that is taken away '
      + '(the field replaced, a traffic car parked) takes its crash sound and its engine '
      + 'with it.',
    wrong: 'Your crash sound clicking off or ringing on after RESET, a far sound as loud as '
      + 'a near one; sounds of the old race still playing after RESTART; a click when they '
      + 'stop; an engine idling where a car was taken away; the fuel still flowing after a '
      + 'restart.',
  },
  {
    id: 'feltgrip',
    added: '2026-12-12',
    name: 'AI racers slow less for patches of snow and ice',
    where: 'Test link + &feltgrip=1: a snowy race (weather SNOW) on a circuit with AI, and a '
      + 'race where snow or ice lies across the road in patches',
    try: 'Watch the AI cars come to a patch of snow or ice on the road: a short patch they drive '
      + 'straight over; a long one (60 m and more) they ease off a little for and keep their '
      + 'speed into. They should never brake hard or crawl in front of a patch, and slide a '
      + 'little on it like you do. In a corner with ice on it they still slow for the corner.',
    wrong: 'An AI car that brakes hard or crawls before a patch of snow or ice; a car that '
      + 'flies off the road at a patch it should have slowed for; cars that slow down on dry '
      + 'tarmac with no patch; a snowy race where the AI is now much faster or slower than '
      + 'before.',
  },
  {
    id: 'i20n',
    added: '2026-12-12',
    name: 'Car batch 13: the Hiyundai i20 N and its Hiyundai i20 N Rally2 build',
    where: 'Test link + &i20n=1: pick it in the garage '
      + '(see its class in the garage); a race in its class; upgrade it to its rally spec in the '
      + 'garage and race the 4WD turbo class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll; at the rally levels its '
      + 'body, box and four-wheel drive.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars, the rally build not entering '
      + 'the 4WD turbo class.',
  },
  {
    id: 'see3',
    added: '2026-12-12',
    name: 'Car batch 13: the Citrone See3 1.2 and its Citrone See3 Rally2 build',
    where: 'Test link + &see3=1: pick it in the garage '
      + '(see its class in the garage); a race in its class; upgrade it to its rally spec in the '
      + 'garage and race the 4WD turbo class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll; at the rally levels its '
      + 'body, box and four-wheel drive.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars, the rally build not entering '
      + 'the 4WD turbo class.',
  },
  {
    id: 'leeon',
    added: '2026-12-12',
    name: 'Car batch 13: the Seat Leeon 2.0 TSI',
    where: 'Test link + &leeon=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'i30n',
    added: '2026-12-12',
    name: 'Car batch 13: the Hiyundai i30 N Fastback',
    where: 'Test link + &i30n=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'amggt',
    added: '2026-12-12',
    name: 'Car batch 13: the Mershady-AMG GT S',
    where: 'Test link + &amggt=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'vantage',
    added: '2026-12-12',
    name: 'Car batch 13: the Aston Martyr Vantage',
    where: 'Test link + &vantage=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 's720',
    added: '2026-12-12',
    name: 'Car batch 13: the MacLaren 720S',
    where: 'Test link + &s720=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'w190evo2',
    added: '2026-12-12',
    name: 'Car batch 13: the Mershady 190E 2.5-16 Evo II',
    where: 'Test link + &w190evo2=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'cinq2',
    added: '2026-12-12',
    name: 'Car batch 13: the Renolt Cinq Turbo 2',
    where: 'Test link + &cinq2=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'hwlorries',
    added: '2026-12-08',
    name: 'Highway traffic: articulated lorries with real trailers',
    where: 'Add &hwlorries=1&cargomore=1&cargoloose=1 to the link; a highway '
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
    id: 'cargomore',
    added: '2026-12-08',
    name: 'More lorry cargo: timber, a military flatbed, a car transporter',
    where: 'Add ?cargomore=1; the TRAILER row of the Scanyah: timber · logs, military · '
      + 'tarpaulin, car transporter · loaded and empty',
    try: 'Pick each and look from above: a log stack on bolsters, an olive tarpaulin over crates, '
      + 'a two-deck transporter with eight cars, and the same empty. Drive them: the loaded '
      + 'transporter is the tallest load and lifts a wheel earliest (about 0.30 g).',
    wrong: 'A body that looks like another, a trailer that behaves like the curtainsider, '
      + 'cars drawn on the empty transporter.',
  },
  {
    id: 'ttfeel',
    added: '2026-12-08',
    name: 'The trophy truck from its real numbers: a quick turn no longer swings its tail',
    where: 'Test link + &ttfeel=1: the garage, OFF-ROAD / ODD, Fjord Effing-150 Trophy Truck; '
      + 'drive it on dirt and gravel, and turn the wheel quickly at speed on tarmac',
    try: 'A truck of 2.8 t (it was 2.5): a quick turn of the wheel at 80 km/h settles in about '
      + 'a second instead of the tail carrying on round (on dirt it ended 37 degrees sideways), '
      + 'and it still steps out under full power in a corner, as an 850 PS rear-drive truck does.',
    wrong: 'A trophy truck that grips like a road car, one that spins on a quick turn of the '
      + 'wheel, one that cannot be caught with a lift and counter-steer, a top speed far from '
      + '240 km/h.',
  },
  {
    id: 'longcam',
    added: '2026-12-08',
    name: 'The camera for long vehicles keeps a trailer rig whole on screen',
    where: 'Add ?longcam=1 (with ?trailer=1); the TRAILER row of the Scanyah; or the buses',
    try: 'Drive the Scanyah with a trailer: the zoom holds out far enough to show the cab and '
      + 'the whole trailer with a margin, on a straight, in a tight turn (trailer swung) and in a '
      + 'jackknife, in both portrait and landscape; the zoom eases, it does not jump. Reverse (Z) '
      + 'and the view eases toward the trailer end and the ground behind. Cars, vans and short '
      + 'trucks (under 7 m, no trailer) keep the old camera.',
    wrong: 'A corner of the cab or trailer off the screen, the zoom jumping, the view not '
      + 'coming back when you drive forward, a car or short truck framed differently.',
  },
  {
    id: 'resetload',
    added: '2026-12-08',
    name: 'RESET and RESTART put the trailer and its load back',
    where: 'Add ?cargomore=1&cargoloose=1; any trailer row of the Scanyah (the transporter '
      + 'first)',
    try: 'Roll the rig or lose the load, then press RESET (R, in place) or RESTART: the trailer '
      + 'is hitched again with every piece aboard (the transporter has its six cars on the '
      + 'decks), the '
      + 'tanker is full, no roll or damage on it, and the pieces and cars it let off are gone.',
    wrong: 'An empty transporter or bare trailer after a reset or restart, pieces left lying where '
      + 'the old load fell, a tanker still low, the trailer still damaged or on its side.',
  },
  {
    id: 'cargodeck',
    added: '2026-12-09',
    name: "A trailer's load slides and rolls off the deck piece by piece, each strapped alone",
    where: 'Add ?cargomore=1&cargoloose=1 (with ?dev=1 for the load line); the '
      + 'TRAILER row of the Scanyah: CAR TRANSPORTER first, then FLATBED, PIPES, LOGS',
    try: 'Hit the loaded transporter hard from behind (traffic on the highway), or roll it: the '
      + 'cars go ONE at a time, each rolling off the back with the speed it had (no pop beside the '
      + 'trailer), a car that comes loose and slides into the next can free it, and cars off a '
      + 'rolled trailer tumble as cars do. A flatbed shows each pallet stack (26 of them, '
      + 'two pallets high), pipe, log and container as its own piece on the deck, and a rolled '
      + 'flatbed throws its stacks, which split into pallets when they land or are hit: strapped '
      + 'ones hold still, a loosened one slides with the '
      + 'trailer (back when you pull away or climb, forward when you brake), then over the rear.',
    wrong: 'Several cars leaving in the same instant, a car or piece appearing beside the trailer, '
      + 'cars that vanish while the trailer tips or lies on its side, a car jumping upright or '
      + 'changing direction the instant it leaves a rolling trailer, cars that wait until the '
      + 'trailer lies still before they come off, a rolled trailer that snaps back behind the cab, '
      + 'curtain sections thrown by a flatbed, tanker or transporter, cars that land on the side '
      + 'away from where the trailer lies, a flatbed on its side drawn as a plain '
      + 'box, a piece sliding through another, pieces passing the headboard over the cab, '
      + 'a trailer that looks different with the switch off.',
  },
  {
    id: 'cargoloose',
    added: '2026-12-08',
    name: "A trailer's load comes off: pallets, pipes, logs, a container, transporter cars",
    where: 'Add ?cargomore=1&cargoloose=1 (with ?dev=1 for the load line); the TRAILER '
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
    id: 'pebblefix',
    added: '2026-12-12',
    name: 'No stone inside a tree, board or rock, and few pebbles on the road of Spikes Peak '
      + 'and Col de Turini',
    where: 'Test link + &pebblefix=1 (with &turini=1, &sardinia=1, &ouninpohja=1, &safari=1, '
      + '&acropolis=1 for the WRC stages): Spikes Peak and the WRC stages',
    try: 'Drive Spikes Peak and Col de Turini: the pebbles that lay on the road are at its '
      + 'edge now, a very few left on the straights; no stone sits under a tree or a board.',
    wrong: 'A pebble on a hairpin or in the racing line, a stone showing through a tree, a '
      + 'stone that cannot be shoved, a missing stone at the edge.',
  },
  {
    id: 'morestones',
    added: '2026-12-12',
    name: 'Small stones beside every rally and Dakar route and now and then on a highway verge',
    where: 'Test link + &morestones=1: TRACK SELECT > RALLY (any stage, Dakar with &dakar=1), '
      + 'or the endless highway',
    try: 'Drive a rally stage, a Dakar stage and the highway: pebbles and small boulders lie '
      + 'beside the road (the highway: a patch of 6-13 on one verge every kilometre or so, past '
      + 'the guard rail); hit them and they shove away. Circuits, ovals and rallycross have none.',
    wrong: 'A stone on the road or the racing line, a big one right at the road edge, one on a '
      + 'barrier, tree, gate, well or village, a stone on a circuit, frame drops on a stage.',
  },
  {
    id: 'dakarhills',
    added: '2026-12-12',
    name: 'Dakar: more steep hills and deep pits, sprinkled',
    where: 'Test link + &dakarhills=1&dakar=1: TRACK SELECT > RALLY, any Pairs-Dakkar stage',
    try: 'Drive off the route across the desert: now and then a hill 2-6 m tall (10-25 m '
      + 'across) or a pit 1-3 m deep (4-12 m across) shows in the stepped shading; drive over '
      + 'a hill and into a pit: the car climbs and pitches, and can get out of the pit.',
    wrong: 'A hill or pit on the route line, a gate, a village or a well, at the start or '
      + 'finish or across the dune shortcut; a pit you cannot climb out of; a hill that is a '
      + 'wall; terrain with no shading to read it.',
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
  {
    id: 'rigpull',
    added: '2026-12-12',
    name: 'Lorry pull: the motorway crown halved, the trailer on the same slope law',
    where: 'Test link + &rigpull=1: the Highway, a Scanyah or Volvoh with a trailer (any of the '
      + 'garage\'s TRAILER row, the loaded ones too)',
    try: 'Hold the wheel dead straight in the middle lane at 60 and at 90 km/h: the rig now '
      + 'drifts about half as far toward the verge as before, and the trailer follows its cab '
      + 'instead of swinging wider. Try a car too (it drifts a little less), and the same '
      + 'lorry on a flat level (the Lab: no drift at all, as before).',
    wrong: 'A rig that still hauls hard to one side on a straight, a trailer that slides '
      + 'sideways or whips on a hill or a bank, a motorway that now looks flat or lumpy, '
      + 'traffic or racers behaving differently.',
  },
  {
    id: 'strapwear',
    added: '2026-12-12',
    name: 'Lighter knocks wear a trailer\'s straps: a transporter loses a car after a few bumps',
    where: 'Test link + &cargomore=1&cargoloose=1&strapwear=1: the Scanyah with the CAR '
      + 'TRANSPORTER, then a pallet flatbed and a curtainsider',
    try: 'On the motorway (&hwlorries=1 for lorries too) let traffic cars run into the back or '
      + 'the side of the loaded trailer, or back it into a wall, at 15 to 30 km/h: one light '
      + 'knock frees nothing, but after a few (about 5 at 15 km/h, 2 at 20, 1 at 30) the straps '
      + 'give and a car slides off. How hard the car hit decides it (a van or a bus more than a '
      + 'hatch), not how little the heavy rig slowed. Ordinary driving, kerbs and taps under 6 '
      + 'km/h still never wear a strap.',
    wrong: 'A car that stays on after many knocks from traffic, a piece that falls off on one '
      + 'light tap or in plain driving, the game behaving differently with the switch off.',
  },

  {
    id: 'stubkink',
    added: '2026-12-12',
    name: 'The arms a torn wheel leaves are bent, and thrown arms are never straight',
    where: 'Test link + &stubkink=1: hit a car hard (a lorry into traffic, or a wall) until a '
      + 'wheel tears off; a van, a bus and the lorry too',
    try: 'Look at the corner of the torn wheel, upright and after a roll: the arm stubs left on '
      + 'the car are kinked in the middle, on a heavy vehicle as much as on a hatch. The arms, '
      + 'shafts and rods thrown off lie bent too, even from a light tear.',
    wrong: 'A stub that sticks out dead straight, a kink that vanishes on a bus or lorry, a '
      + 'thrown arm that is straight, the game behaving differently with the switch off.',
  },
];
