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
    id: 'rollstart2',
    added: '2026-12-08',
    name: 'Rolling starts: already rolling when you arrive, trailers stay on, 3-2-1 at once',
    where: 'Add &rollstart2=1 to the link. Stock Car (or any oval) with the Scanyah and a '
      + 'trailer, and the highway race the same way (&cargo=1&cargomore=1 for the load choices)',
    try: 'After the loading screen the field is already rolling at the pace, in formation, and '
      + 'the camera lands on you moving; the 3-2-1 starts a moment after it lands and GO '
      + 'comes on the line as before. Look at the trailer: it follows the cab without a snatch, '
      + 'and on the highway it stays on at the start. On an oval the field slows into the bend '
      + 'with a lorry in it (a car-only field keeps its pace), and no lorry rolls over.',
    wrong: 'A trailer that comes off or snatches at the start, a lorry that rolls over in the '
      + 'formation, a jerk as the screen lifts, a long wait before the 3-2-1, the field standing '
      + 'still when the loading screen goes, a car out of its place in the formation at GO.',
  },
  {
    id: 'hwyshade',
    added: '2026-12-08',
    name: 'No stepped shade bands on tarmac (?hwyshade, ?circuitshade)',
    where: 'Test link + &hwyshade=1 (a highway) or &circuitshade=1 (Test Track, Thruston, '
      + 'Knobhill, Monza, the Lab). Compare with the plain link.',
    try: 'Drive a minute. The tarmac is one even dark grey with its speckle, the grass keeps its '
      + 'grain and a soft light/dark by the slope. Rally stages and Spikes Peak look as before.',
    wrong: 'A two-shade tarmac patch or a stepped band, flat or smeared tarmac or grass, the '
      + 'speckle gone, a stage that looks different.',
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
    id: 'smokefade2',
    added: '2026-12-08',
    name: 'Smoke and dust trails fade out and never pop',
    where: 'Test link + &smokefade2=1',
    try: 'Burn out, drift, drive on gravel and sand with other cars around, and with smoke from a '
      + 'damaged engine: the trails should thin and fade out to nothing, never vanish in one '
      + 'step.',
    wrong: 'A trail or a cloud that disappears at once, a puff that blinks out at the end, smoke '
      + 'that looks different from before in any other way.',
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
    id: 'watersplash',
    added: '2026-12-08',
    name: 'Splashes from wheels in puddles, fords, oil, fuel and milk',
    where: 'Test link + &watersplash=1 (+ &safari=1 for the two big splashes): any puddle',
    try: 'Drive through a puddle fast: ripple rings round each wheel in the water, droplets '
      + 'flung sideways, a white V behind the nose, and a splash sound from each wheel as it '
      + 'enters (louder the faster; two kinds at random). Under about 20 km/h only the V, and a '
      + 'wading sound (a river crawl). Put one wheel in a puddle: only that wheel throws and '
      + 'splashes. Drive along the edge of a puddle, over a white line: the ripples stay on the '
      + 'water and fade out, none pops; a ripple that loses its water (a tyre wiped it away) '
      + 'fades out. Oil is dark; a puddle takes the ground colour. Drive through a tanker spill '
      + '(&cargo=1&cargospill=1): milk throws off-white, fuel a faint violet; same ripples, '
      + 'droplets, V and sounds.',
    wrong: 'Spray from a wheel that is on dry ground, a ripple ring on the kerb line or the dry '
      + 'ground beside the water, a ring or droplet that jumps in size or vanishes while you can '
      + 'see it, a splash on a frozen puddle, a splash sound that comes after or before the '
      + 'droplets, a wading sound on dry ground or that does not fade out, a milk or fuel spill '
      + 'that throws nothing, a car that slows or '
      + 'stutters in a ford, the puddle itself looking different.',
  },
  {
    id: 'firsttap',
    added: '2026-12-07',
    name: 'The first tap does not lag; the sound returns after leaving the page',
    where: 'Any link; on the iPhone',
    try: 'Open the game and tap the first button (TEST MODE): it should answer at once. Then '
      + 'leave for another app for a minute, come back and tap anything: the sound should be back '
      + '(a second tap if the first did not bring it).',
    wrong: 'A long freeze on the first tap, no sound after coming back even after two or three '
      + 'taps, sound that comes back only after a reload.',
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
    try: 'Crash the trailer hard, roll it, or drive really roughly (landings, a long hard corner, '
      + 'rough ground at over 40 km/h wears the straps; normal driving does not). Pieces come off '
      + 'where they lay and stay on the ground as real objects: pallets and crates break, logs and '
      + 'pipes roll, a container is a heavy block; cars hit them and are pushed, slowed, hurt and '
      + 'may puncture a tyre. The trailer weighs less and sits lower; once the load is all off it '
      + 'draws bare. The curtainsider and the box lose their freight only in a major crash. The '
      + 'loaded transporter drops real road cars, driverless, damaged by the fall and the hit. On '
      + 'the highway the pieces go with the road behind you.',
    wrong: 'A load that comes off in ordinary driving, pieces that cannot be pushed or that '
      + 'hurt nothing, a trailer still drawn loaded when its load is gone, a driverless car that '
      + 'drives off, a hitch in the frame rate with a full release.',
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
    id: 'nextgen1',
    added: '2026-12-08',
    name: 'Next Gen Cup car: the Naffcar Chevvy Camarro ZL1 (Chevrolet Camaro ZL1)',
    where: 'Test link + &nextgen1=1: pick it in the garage (OVAL / Naffcar); a race on Dieatona',
    try: 'Look at it in the garage and in a race (top view): its nose, grille and tail against the '
      + 'other Naffcars; a mixed Naffcar field on the oval; drive it; a crash for its parts.',
    wrong: 'Looks like the other Naffcars, a different speed from them (they share one spec), a '
      + 'part that is missing or wrong in a crash.',
  },
  {
    id: 'nextgen2',
    added: '2026-12-08',
    name: 'Next Gen Cup car: the Naffcar Fjord Mustung Dark Hoarse (Ford Mustang Dark Horse)',
    where: 'Test link + &nextgen2=1: pick it in the garage (OVAL / Naffcar); a race on Dieatona',
    try: 'Look at it in the garage and in a race (top view): its nose, grille and tail against the '
      + 'other Naffcars; a mixed Naffcar field on the oval; drive it; a crash for its parts.',
    wrong: 'Looks like the other Naffcars, a different speed from them (they share one spec), a '
      + 'part that is missing or wrong in a crash.',
  },
  {
    id: 'nextgen3',
    added: '2026-12-08',
    name: 'Next Gen Cup car: the Naffcar Toyoter Camree XSE (Toyota Camry XSE)',
    where: 'Test link + &nextgen3=1: pick it in the garage (OVAL / Naffcar); a race on Dieatona',
    try: 'Look at it in the garage and in a race (top view): its nose, grille and tail against the '
      + 'other Naffcars; a mixed Naffcar field on the oval; drive it; a crash for its parts.',
    wrong: 'Looks like the other Naffcars, a different speed from them (they share one spec), a '
      + 'part that is missing or wrong in a crash.',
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
    id: 'aisqueal',
    added: '2026-12-07',
    name: 'Other cars squeal, quieter menu race, silence when the page is left',
    where: 'Any race; the menu',
    try: 'In a race, drive close to other cars through a corner or at the start: the nearest two '
      + 'or three that squeal should be heard, louder as you get near, gone beyond about 40 m. '
      + 'Behind the menu: the race should sit clearly under the menu clicks. Switch to another tab '
      + 'or app: all sound should stop; come back and tap: it returns.',
    wrong: 'A squeal from a far car or from a car that is not sliding, one that cuts in and out '
      + 'while the car keeps sliding, the menu race still too loud, sound from the game while '
      + 'its tab is hidden, no sound after coming back and tapping.',
  },
  {
    id: 'soundwake',
    added: '2026-12-07',
    name: 'Sound after leaving the game, and the button sounds (menus and in-race HUD)',
    where: 'Any link',
    try: 'Leave the game for another app (or lock the phone) and come back, with the menu up and '
      + 'in a race: tap once, the sound should be back. Then tap every kind of button: menu '
      + 'buttons, tabs, arrows, sliders (a tick when you let go), the stat rows, the walkthrough '
      + 'NEXT / SKIP, and in a race RESTART, RESET, the pause II, the volume chip, LIGHTS and '
      + 'the steer arrows, the speed readout (units). BACK and CLOSE should sound different '
      + 'from RESUME and LAUNCH.',
    wrong: 'No sound after coming back (even after a tap), a button or slider that is silent, '
      + 'the first tap after a page load silent, a held pedal that clicks.',
  },
  {
    id: 'fairstages',
    added: '2026-12-07',
    name: 'Fair hairpins: stones, posts, tape and ground on every stage with tape (now default)',
    where: 'Spikes Peak, the rally stages and the rallycross levels (no switch: always on)',
    try: 'Drive Spikes Peak and the hairpins of other stages: no boulder-size loose stone within '
      + '1.2 m of the road edge, drop posts 1.6 m out and none through a tight bend, and no tape '
      + 'on bends tighter than 12 m radius, and no climb inside a hairpin (the two legs meet at '
      + 'one height: a 10-20 m cliff across the apex stopped the demo driver at Spikes Peak and '
      + 'Turini).',
    wrong: 'A heavy stone or a cluster of posts or tape a car stops dead in on a hairpin; a '
      + 'corner that looks bare because its tape is gone.',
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
    where: 'Add ?sst=1 to the address (and &sst1=1&sst2=1 for the two trucks); TEST MODE > SUPER '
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
    id: 'sst1',
    added: '2026-12-07',
    name: 'The Stadium Super Trucks: the Stadyum Supa Truck SST-1 and SST-2 Lite',
    where: 'Test link + &sst1=1 and/or &sst2=1 (and &sst=1 for the tracks): pick it in the '
      + 'garage (OFF-ROAD / Super truck); L.A. Lively SST with the three ramps',
    try: 'Look at both in the garage and in a race (top view); drive them over the ramps: the '
      + 'SST-1 is the series spec (225 km/h, 1,315 kg), the SST-2 lighter and twitchier (202 '
      + 'km/h, 1,200 kg); a crash for its parts; a roll.',
    wrong: 'Looks unlike a stadium truck, a ramp landing that bounces or rolls it, too fast or '
      + 'too slow for the series, a part that is missing or wrong in a crash.',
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
    id: 'soundpolish',
    added: '2026-12-06',
    name: 'Sound polish: crashes duck the engine and loops; levels rebalanced; no clicks',
    where: 'Any race; crash into a wall at low, medium and high speed; drive on a kerb, in rain, '
      + 'shift gears at full throttle',
    try: 'A medium or heavy crash dips the engine, road and rain for a moment (about 6 dB, a '
      + 'quarter second) so the crash cuts through. Heavy is louder than medium, medium than '
      + 'light. A tyre burst, the kerb thumps and the rain are quieter than before; the gear '
      + 'thunk, a bumper pushed along and the five-cylinder at high revs are louder.',
    wrong: 'A click when a sound starts or stops, a crash that is not louder than the engine, '
      + 'the engine staying ducked after a crash, a crash that is itself ducked.',
  },
  {
    id: 'hylux',
    added: '2026-12-06',
    name: 'Car batch 7: the Toyoter Hylux 2.8 D-4D (Toyota Hilux, a 4x4 diesel pickup)',
    where: 'Test link + &hylux=1: pick it in the garage '
      + '(ROAD / SUV over 2.0 L); its low-range lever; a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'discoverer',
    added: '2026-12-06',
    name: 'Car batch 7: the Lend Rover Discoverer 300Tdi (Land Rover Discovery 1)',
    where: 'Test link + &discoverer=1: pick it in the garage '
      + '(OFF-ROAD / 4x4); its low-range lever; a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'patroll',
    added: '2026-12-06',
    name: 'Car batch 7: the Nissun Patroll Y61 3.0 Di (Nissan Patrol GR)',
    where: 'Test link + &patroll=1: pick it in the garage '
      + '(OFF-ROAD / 4x4); its low-range lever; a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'p405',
    added: '2026-12-06',
    name: 'Car batch 7: the Pugoat 405 Mi16 (Peugeot 405 Mi16)',
    where: 'Test link + &p405=1: pick it in the garage '
      + '(ROAD / Saloon 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'zx16v',
    added: '2026-12-06',
    name: 'Car batch 7: the Citrone Zee-Ex 16V (Citroen ZX 16V)',
    where: 'Test link + &zx16v=1: pick it in the garage '
      + '(ROAD / Hatch 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'countryman',
    added: '2026-12-06',
    name: 'Car batch 7: the Minnie Countryman Cooped S ALL4 (Mini Countryman)',
    where: 'Test link + &countryman=1: pick it in the garage '
      + '(ROAD / SUV 1.5-1.6 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'kamass',
    added: '2026-12-06',
    name: 'Car batch 7: the Kamass 4326 (KamAZ-4326 4x4 truck)',
    where: 'Test link + &kamass=1: pick it in the garage '
      + '(ROAD / Truck); its low-range lever; a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'unimug',
    added: '2026-12-06',
    name: 'Car batch 7: the Mershady Unimug U1300 L (Mercedes Unimog)',
    where: 'Test link + &unimug=1: pick it in the garage '
      + '(ROAD / Truck); its low-range lever; a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'menusound',
    added: '2026-12-06',
    name: 'Sound in the menu race: the car behind the menu has its engine, road sounds, '
      + 'crashes and rain, quieter than a race',
    where: 'Open the game to the main menu, then tap anywhere once',
    try: 'After your first tap in the menu the race behind it has sound: the engine of the car the '
      + 'camera follows, tyres, a crash if one happens, rain on a wet track. It is clearly quieter '
      + 'than in a race. Start a race: it comes up to full level with no click. Go back to the '
      + 'menu: it goes quiet again. The SOUND screen volume and MUTE still work.',
    wrong: 'Silence after a tap, sound before any tap (impossible on a phone), a click or a stuck '
      + 'engine when switching, the stadium start cheer in the menu, a menu race as loud as a '
      + 'race.',
  },
  {
    id: 'aiupgrades',
    added: '2026-12-02',
    name: 'The AI vary their upgrades only in an event with a spec: none yet, so all stock',
    where: 'Test link + &aiupgrades=1: TEST MODE > a track > VS AI',
    try: 'Race VS AI: every AI car is at its stock (no upgraded parts on them, the pace as '
      + 'without the switch), and the setup has no AI UPGRADES row.',
    wrong: 'An AI car with upgraded parts or a different pace, or an AI UPGRADES row in the '
      + 'setup.',
  },

];
