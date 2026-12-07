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
    id: 'barelimbs',
    added: '2026-12-08',
    name: 'Bare winter trees with connected branches',
    where: 'Test link + &barelimbs=1: any stage with trees, in winter weather',
    try: 'Look at the leafless trees: a trunk with limbs that fork out from it, and a shadow '
      + 'that follows them. Firs keep their needles in winter, so a mix is normal.',
    wrong: 'Limbs that float apart, a tree that does not read as a tree, a bare tree in summer.',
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
    id: 'surfacevar',
    added: '2026-12-07',
    name: 'Surface sounds that do not repeat (gravel, grass, snow), quieter tyre hisses',
    where: 'Test link + &surfacevar=1',
    try: 'Drive on gravel, then grass, dirt, sand and snow at a steady speed for a minute: the '
      + 'rolling sound should drift and change slowly, never sound like the same loop going '
      + 'round. Puncture a tyre (hit something hard), let one leak: the hiss should sit just '
      + 'audible under the engine.',
    wrong: 'A click or jump when the sound changes, a level that pumps up and down, a sound '
      + 'that still loops obviously, a surface that goes silent, a hiss you cannot hear at all.',
  },
  {
    id: 'aisqueal',
    added: '2026-12-07',
    name: 'Other cars squeal, quieter menu race, silence when the page is left',
    where: 'Test link + &aisqueal=1',
    try: 'In a race, drive close to other cars through a corner or at the start: the nearest two '
      + 'or three that squeal should be heard, louder as you get near, gone beyond about 40 m. '
      + 'Behind the menu: the race should sit clearly under the menu clicks. Switch to another tab '
      + 'or app: all sound should stop; come back and tap: it returns.',
    wrong: 'A squeal from a far car or from a car that is not sliding, one that cuts in and out '
      + 'while the car keeps sliding, the menu race still too loud, sound from the game while '
      + 'its tab is hidden, no sound after coming back and tapping.',
  },
  {
    id: 'break306',
    added: '2026-12-08',
    name: 'Car batch 11: the Pugoat 306 Break 1.6',
    where: 'Test link + &break306=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'passatt',
    added: '2026-12-08',
    name: 'Car batch 11: the Folksvagon Passatt Variant 2.0 20v',
    where: 'Test link + &passatt=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'mondayoest',
    added: '2026-12-08',
    name: 'Car batch 11: the Fjord Mondayo Estate 2.0',
    where: 'Test link + &mondayoest=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'rs4',
    added: '2026-12-08',
    name: 'Car batch 11: the Ordi Arr-Ess4 Avant',
    where: 'Test link + &rs4=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'eleven',
    added: '2026-12-08',
    name: 'Car batch 11: the Lotuss Too-Eleven',
    where: 'Test link + &eleven=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'monno',
    added: '2026-12-08',
    name: 'Car batch 11: the Bak Monno',
    where: 'Test link + &monno=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'diabolo',
    added: '2026-12-08',
    name: 'Car batch 11: the Lamburghini Diabolo VT',
    where: 'Test link + &diabolo=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'f355',
    added: '2026-12-08',
    name: 'Car batch 11: the Freeari F355 Berlinetta',
    where: 'Test link + &f355=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'challenga',
    added: '2026-12-08',
    name: 'Car batch 11: the Doge Challenga R/T 383',
    where: 'Test link + &challenga=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'eks5',
    added: '2026-12-08',
    name: 'Car batch 11: the BMV Eks5 3.0d',
    where: 'Test link + &eks5=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'soundwake',
    added: '2026-12-07',
    name: 'Sound after leaving the game, and the button sounds (menus and in-race HUD)',
    where: 'Test link + &limiter=1',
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
    id: 'beetel',
    added: '2026-12-08',
    name: 'Car batch 10: the Folksvagon Beetel 1200',
    where: 'Test link + &beetel=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'uno',
    added: '2026-12-08',
    name: 'Car batch 10: the Fyat Uno 1.1',
    where: 'Test link + &uno=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'cleo12',
    added: '2026-12-08',
    name: 'Car batch 10: the Renolt Cleo 1.2 RN',
    where: 'Test link + &cleo12=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'pandah',
    added: '2026-12-08',
    name: 'Car batch 10: the Fyat Pandah 4x4',
    where: 'Test link + &pandah=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'aygoh',
    added: '2026-12-08',
    name: 'Car batch 10: the Toyoter Aygoh 1.0',
    where: 'Test link + &aygoh=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'mikra13',
    added: '2026-12-08',
    name: 'Car batch 10: the Nissun Mikra 1.3 (K11)',
    where: 'Test link + &mikra13=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'fiestah',
    added: '2026-12-08',
    name: 'Car batch 10: the Fjord Fiestah 1.25 Zetec',
    where: 'Test link + &fiestah=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'fokuss',
    added: '2026-12-08',
    name: 'Car batch 10: the Fjord Fokuss 1.6 Zetec',
    where: 'Test link + &fokuss=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'crex',
    added: '2026-12-08',
    name: 'Car batch 10: the Honder CRX 1.6 VTi',
    where: 'Test link + &crex=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'pulsah',
    added: '2026-12-08',
    name: 'Car batch 10: the Nissun Pulsah GTi-Arr',
    where: 'Test link + &pulsah=1: pick it in the garage '
      + '(see its class in the garage); a race in its class',
    try: 'Look at it in the garage and in a race (top view): does it read as its own car '
      + 'beside the other small hatches; drive it; its size, weight, power and sound against '
      + 'the real car; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '
      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',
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
    id: 'transporta',
    added: '2026-12-08',
    name: 'Car batch 8: the Volkswagon Transporta T5 2.5 TDI (VW Transporter T5)',
    where: 'Test link + &transporta=1: pick it in the garage '
      + '(ROAD / Van); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real one; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'berlingoh',
    added: '2026-12-08',
    name: 'Car batch 8: the Citrone Berlingoh 1.6 HDi (Citroen Berlingo)',
    where: 'Test link + &berlingoh=1: pick it in the garage '
      + '(ROAD / Van); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real one; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'vivarro',
    added: '2026-12-08',
    name: 'Car batch 8: the Vaxhaul Vivarro 2.0 CDTi (Vauxhall Vivaro)',
    where: 'Test link + &vivarro=1: pick it in the garage '
      + '(ROAD / Van); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real one; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'connectt',
    added: '2026-12-08',
    name: 'Car batch 8: the Fjord Transfit Connectt 1.8 TDCi (Ford Transit Connect)',
    where: 'Test link + &connectt=1: pick it in the garage '
      + '(ROAD / Van); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real one; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'monsta',
    added: '2026-12-08',
    name: 'Car batch 8: the Gravedigga Monsta Truck (a Grave Digger-class monster truck)',
    where: 'Test link + &monsta=1: pick it in the garage '
      + '(OFF-ROAD / Monster truck); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real one; a crash for its parts; a roll.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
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
    name: 'Stadium Super Trucks, four tracks: L.A. Lively SST, Nitrous Nook SST, Wobbly Stadium '
      + 'SST, The Birds Mess SST (jump ramps, no joker)',
    where: 'Add ?sst=1 to the address (and &sst1=1&sst2=1 for the two trucks); TEST MODE > SUPER '
      + 'TRUCKS: choosing a track there selects a Super truck when you have one, and the AI '
      + 'field is the trucks',
    try: 'Ramps with a red lip (L.A. Lively 3, Nitrous Nook 4 beside its own gap jump, Wobbly 2, '
      + 'Birds Mess 3 on its sweepers): a JUMP board and a crowd by each. '
      + 'Take each at slow and at full speed: you fly 4-32 m and land on clear road. '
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
    id: 'kwattro',
    added: '2026-12-07',
    name: 'Car batch 9: the Ordi Kwattro 2.1 Turbo (Audi Quattro)',
    where: 'Test link + &kwattro=1: pick it in the garage '
      + '(ROAD / Sports over 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'metro',
    added: '2026-12-07',
    name: 'Car batch 9: the Em-Gee Metrow Turbo (MG Metro Turbo)',
    where: 'Test link + &metro=1: pick it in the garage '
      + '(ROAD / Hatch 1.3-1.4 L Sport); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'rs200',
    added: '2026-12-07',
    name: 'Car batch 9: the Fjord Arr-Ess 200 (Ford RS200, road car)',
    where: 'Test link + &rs200=1: pick it in the garage '
      + '(ROAD / Sports over 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'em3e30',
    added: '2026-12-07',
    name: 'Car batch 9: the BMV Em3 E30 (BMW M3 E30)',
    where: 'Test link + &em3e30=1: pick it in the garage '
      + '(ROAD / Saloon over 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'alfa155',
    added: '2026-12-07',
    name: 'Car batch 9: the Alpha Romero 155 Twin Spark (Alfa Romeo 155)',
    where: 'Test link + &alfa155=1: pick it in the garage '
      + '(ROAD / Saloon 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'accord',
    added: '2026-12-07',
    name: 'Car batch 9: the Honder Accorde 2.0i (Honda Accord 6th gen)',
    where: 'Test link + &accord=1: pick it in the garage '
      + '(ROAD / Saloon 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'primerah',
    added: '2026-12-07',
    name: 'Car batch 9: the Nissun Primerah 2.0 GT (Nissan Primera P10)',
    where: 'Test link + &primerah=1: pick it in the garage '
      + '(ROAD / Saloon 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'vectrah',
    added: '2026-12-07',
    name: 'Car batch 9: the Vaxhaul Vectrah 2.0 (Vauxhall Vectra B)',
    where: 'Test link + &vectrah=1: pick it in the garage '
      + '(ROAD / Saloon 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'lagoona',
    added: '2026-12-07',
    name: 'Car batch 9: the Renolt Lagoona 2.0 16V (Renault Laguna I)',
    where: 'Test link + &lagoona=1: pick it in the garage '
      + '(ROAD / Hatch 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'xsarah',
    added: '2026-12-07',
    name: 'Car batch 9: the Citrone Xsarah VTS (Citroen Xsara VTS)',
    where: 'Test link + &xsarah=1: pick it in the garage '
      + '(ROAD / Hatch 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real car; a crash for its parts.',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'limiter',
    added: '2026-12-07',
    name: 'Master limiter (final sound pass): no clipping in the loudest moments',
    where: 'Add ?limiter=1 to the address, set the SOUND volume to 100%',
    try: 'A 20-car grid start, a heavy crash at full throttle in heavy rain, the finish, a '
      + 'police chase, a pit stop. Everyday driving should sound the same as without it.',
    wrong: 'Crackle or harsh distortion in the loudest moments (that is clipping: without '
      + '?limiter=1 it happens at 100% volume), the whole mix dipping or pumping, '
      + 'everyday sound louder or quieter than without it.',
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
    where: 'Test link + &aiupgrades=1&upgradelooks=1: TEST MODE > a track > VS AI',
    try: 'Race VS AI: every AI car is at its stock (no upgraded parts on them, the pace as '
      + 'without the switch), and the setup has no AI UPGRADES row.',
    wrong: 'An AI car with upgraded parts or a different pace, or an AI UPGRADES row in the '
      + 'setup.',
  },

];
