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
    id: 'cinq',
    added: '2026-11-23',
    name: 'Car batch 2: the Renolt Cinq GT Turbo (Renault 5 GT Turbo), ROAD / Hatch',
    where: 'Test link + &cinq=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: the tiny 80s turbo hatch (~201 km/h, 0-100 ~8 s), front drive, no ABS; the '
      + 'turbo boost arrives all at once. Crash it - its own parts come off. In the '
      + 'traffic at its real share (~1 in 150,000).',
    wrong: 'It looks like the Novice, the 205 or another car, is far quicker or slower, or loses '
      + 'wrong parts.',
  },
  {
    id: 'pugoat205',
    added: '2026-11-23',
    name: 'Car batch 2: the Pugoat 205 GTEye (Peugeot 205 GTI 1.9), ROAD / Hatch',
    where: 'Test link + &pugoat205=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: the light 80s hot hatch (~208 km/h, 0-100 ~7.8 s), front drive, no ABS, '
      + 'lively on a lift; crash it - its own parts come off. In the traffic at its real share '
      + '(~1 in 34,000).',
    wrong: 'It looks like the Pugoat 106 or another car, is far quicker or slower, or loses '
      + 'wrong parts.',
  },
  {
    id: 'sierrah',
    added: '2026-11-23',
    name: 'Car batch 2: the Fjord Sierrah RS Cossie (Ford Sierra RS Cosworth), ROAD / Hatch',
    where: 'Test link + &sierrah=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: the 80s turbo hero (~240 km/h, 0-100 ~6.8 s), rear drive, the big wing; '
      + 'the turbo boost comes late. Crash it - its own parts come off. In the traffic '
      + 'at its real share (~1 in 59,000).',
    wrong: 'It looks like another car, is far quicker or slower, snaps round on tarmac, or loses '
      + 'wrong parts.',
  },
  {
    id: 'silica',
    added: '2026-11-23',
    name: 'Car batch 2: the Toyoter Silica GT-Fore (Toyota Celica GT-Four ST205), ROAD / Sports',
    where: 'Test link + &silica=1: TEST MODE, pick it in ROAD / Sports',
    try: 'Drive it: the 90s rally homologation coupe (~240 km/h, 0-100 ~6 s), four-wheel drive, '
      + 'a turbo; crash it - its own parts come off. At its real share it all but never shows '
      + 'in the traffic (~1 in 1.3 million).',
    wrong: 'It looks like another car (the WRZ, the rally car), is far quicker or slower, or '
      + 'loses wrong parts.',
  },
  {
    id: 'escourt',
    added: '2026-11-23',
    name: 'Car batch 2: the Fjord Escourt RS2000 (Ford Escort Mk2 RS2000), ROAD / Saloon',
    where: 'Test link + &escourt=1: TEST MODE, pick it in ROAD / Saloon',
    try: 'Drive it: a light 70s rear-drive saloon (~177 km/h, 0-100 ~9 s), four gears, no ABS, '
      + 'the tail easy to swing on gravel; crash it - its own parts come off. In the traffic at '
      + 'its real share (~1 in 75,000).',
    wrong: 'It looks like another car, is far quicker or slower, snaps round on tarmac, or '
      + 'loses wrong parts.',
  },
  {
    id: 'gulfmk2',
    added: '2026-11-23',
    name: 'Car batch 2: the Folksvagon Gulf GTEye Mk2 (VW Golf GTI Mk2 8v), ROAD / Hatch',
    where: 'Test link + &gulfmk2=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: the boxy 80s hot hatch (~191 km/h, 0-100 ~9 s), front drive, no ABS; '
      + 'crash it - its own parts come off. In the traffic at its real share (~1 in 34,000).',
    wrong: 'It looks like the modern Gulf GTEye or another car, is far quicker or slower, or '
      + 'loses wrong parts.',
  },
  {
    id: 'novice',
    added: '2026-11-23',
    name: 'Car batch 2: the Vaxhaul Novice (Vauxhall Nova GSi / GTE 1.6), ROAD / Hatch',
    where: 'Test link + &novice=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: a light, boxy front-drive hatch (~188 km/h, 0-100 ~9 s) with no ABS; crash '
      + 'it - its own parts come off. In the traffic at its real share (~1 vehicle in 70,000).',
    wrong: 'It looks like the Pugoat 106 or another car, is far quicker or slower, or loses '
      + 'wrong parts.',
  },
  {
    id: 'resetdriven',
    added: '2026-11-23',
    name: 'RESET only back onto road you have driven this lap - never ahead, never the other leg',
    where: 'Test link + &resetdriven=1: Nitrous Nook (RALLYCROSS), Crossover Cross, Thruston',
    try: 'Cut across the infield and RESET; RESET on and under the crossover, at the jump crossing '
      + 'on the ground, and on the joker.',
    wrong: 'Put on the bit you cut to, on the other leg of a crossing, or behind by far too much.',
  },
  {
    id: 'resetfollow',
    added: '2026-11-28',
    name: 'RESET never far back: the reset spot follows you through every corner',
    where: 'Test link + &resetdriven=1&resetfollow=1: Snotterton (the biggest), Brands Snatch, '
      + 'Moanaco - any track with a tight hairpin',
    try: 'Race a few laps taking hairpins tight, then RESET anywhere: you land a few metres back. '
      + 'Cut across onto a stretch you have not raced yet (Moanaco, Snotterton), drive on it, '
      + 'RESET: back where you left the road.',
    wrong: 'A RESET that puts you far back (a corner or more), or onto the bit you cut to.',
  },
  {
    id: 'fuelgauge',
    added: '2026-11-29',
    name: 'Fuel gauge reads a usable tank: ~2 % now shows ~20 % (the same fuel, the same use)',
    where: 'Test link + &fuel=1&fuelstart=1&fuelgauge=1: a race with PIT STOPS long enough to need '
      + 'a stop (a GT3 at Le Manky, 9 laps)',
    try: 'Watch FUEL from the start to your stop, the PIT STOP menu FUEL, then to the end.',
    wrong: 'The gauge stuck at 100 % or 0 %, the menu and the gauge disagreeing, or the car '
      + 'running dry at a different point than before.',
  },
  {
    id: 'flowtraffic',
    added: '2026-11-29',
    name: 'Highway racers flow through traffic: no waiting, into the space between or a clear lane',
    where: 'Test link + &flowtraffic=1: HIGHWAY racing VS AI (motorway, dual, single lane, Deaf '
      + 'Valley), and free drive (the speeders)',
    try: 'Watch the racers in traffic: they should weave through gaps, sit between lanes when that '
      + 'is the way through, and not queue behind a slow car with room beside it.',
    wrong: 'A racer waiting behind traffic with a gap open, snapping lane to lane, cutting across '
      + 'a car beside it, or more crashes with the traffic.',
  },
  {
    id: 'fuelstart',
    added: '2026-11-23',
    name: 'Fuel on wherever pit stops are; a race over 3 laps starts on half its fuel',
    where: 'Test link + &fuelstart=1: TEST MODE, a race with PIT STOPS on: 3 laps, then 4+ laps',
    try: 'A 3-lap race: the fuel lasts, no stop needed. Over 3 laps: the gauge shows, about half '
      + 'the race in the tank - one stop to refuel; the AI stop for fuel too, nobody runs dry.',
    wrong: 'No gauge on a 4+ lap pit race, a short race running dry, a car running dry before its '
      + 'stop, or the AI never stopping.',
  },
  {
    id: 'shelsley',
    added: '2026-11-23',
    name: 'SHELSLEY SQUALLS: the English hill climb, 912 m and 103 m up, solo against the clock',
    where: 'Test link + &shelsley=1&climbshade=1: TEST MODE, HILL CLIMBS, Shelsley Squalls',
    try: 'Run it in a cheap car: the lefts, then brake for the S and power up the right.',
    wrong: 'Too wide or too narrow a lane, a tree on the road, no climb felt, or a stutter.',
  },
  {
    id: 'fuel',
    added: '2026-11-22',
    name: 'Fuel (pit stops step 3): use, weight, REFUEL, the gauge, the AI refuelling',
    where: 'Test link + &fuel=1, PIT STOPS on: a GT (Porch 911 GT3 Arr) VS AI at Le Manky, 8+ laps '
      + '(only long races or long laps need fuel)',
    try: 'The FUEL gauge (portrait: right, under FPS; landscape: left, under the minimap) goes '
      + 'down; amber when you need a stop. Pit, pick REFUEL (TO THE END / FULL): the stop takes '
      + 'longer. The AI stop for fuel too. Run dry: the engine dies; RESET gives a splash, +15 s.',
    wrong: 'No gauge in a long race, a gauge in a short one, fuel never running out, the AI '
      + 'running dry, or the gauge over other HUD.',
  },





];
