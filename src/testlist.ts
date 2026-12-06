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
    id: 'sounddist',
    added: '2026-12-06',
    name: 'One distance law for the sounds: louder sounds travel further (siren, crashes and '
      + 'scrapes of other cars, the crowd)',
    where: 'Test link + &sounddist=1 (&crashsfx=1 &siren=1 &crowdwind=1 to hear each); a race '
      + 'with AI, or the highway with police',
    try: 'A heavy crash by another car carries far (a few hundred metres), a light tap only a '
      + 'few; the siren fades with distance and gets duller; a rally crowd is full close in and '
      + 'gone by 40 m. Compare with the link without &sounddist=1.',
    wrong: 'A far crash as loud as a near one, a sound that cuts off with a click, a light tap '
      + 'heard across the track, a sound lost too near.',
  },
  {
    id: 'aiengines',
    added: '2026-12-06',
    name: 'Engines of other cars: heard by distance, hard on the throttle, pitch changing as they '
      + 'pass',
    where: 'Test link + &aiengines=1 (&sounddist=1 for the new distance law elsewhere); a race '
      + 'with AI on the grid, or the highway',
    try: 'On the grid the cars around you idle. Let a car overtake you and pass one: its pitch '
      + 'rises as it comes and drops once it has gone. A car accelerating hard sounds fuller and '
      + 'rises in revs, then thins on a lift. Cars far off are silent (65 m); a parked car by the '
      + 'road idles quietly as you pass.',
    wrong: 'No sound, an engine cutting in or out with a click, a pitch that jumps at the pass, '
      + 'engines too loud over yours, a stutter or crackle on a crowded start.',
  },
  {
    id: 'soundback',
    added: '2026-12-06',
    name: 'Sound comes back after you leave the page and return',
    where: 'Any race, on the phone',
    try: 'Mid-race switch to another app or tab (or lock the phone), come back, tap the screen '
      + 'once: the engine and the rest are heard again.',
    wrong: 'Silence after coming back, even after a tap, with nothing muted.',
  },
  {
    id: 'crowdwind',
    added: '2026-12-06',
    name: 'Crowd at a stadium start and near any crowd or grandstand; wind above 100 mph',
    where: 'Test link + &crowdwind=1: a circuit with grandstands (Thruston, Spa) from the menu; '
      + 'a rally stage; a fast car on a long straight',
    try: 'Start a race at a circuit: cheering from the zoom-in through the lights, fading out '
      + 'over 2 s after green. Then, in the race, drive past a grandstand and past a rally '
      + 'crowd (a corner or a jump): the cheer fades in as you near it (full within 20 m) and '
      + 'out by 40 m. Above 161 km/h (100 mph) a wind rises, full by 250 km/h, its pitch a '
      + 'little up with speed. The pass-by crowd and the wind levels are picked by ear '
      + '(PASS_GAIN, WIND_GAIN in audiocrowdwind.ts).',
    wrong: 'Crowd far from any crowd or stand (mid-race), in the menu, too loud or too quiet, '
      + 'a loop that clicks, wind below 100 mph, wind that jumps in, no sound at all.',
  },
  {
    id: 'crashsfx',
    added: '2026-12-06',
    name: 'Crash sounds: light, medium and heavy hits, the tyre wall thump, a scrape while sliding '
      + 'on something hard',
    where: 'Test link + &crashsfx=1: any race with other cars; a tyre wall; a wall or a rail',
    try: 'Tap a wall, hit it harder, hit it hard: three different crashes, bigger = louder and a '
      + 'little lower. Hit a tyre wall: a thump only. Slide along a wall, a rail, a lamppost or '
      + 'another car: a grinding scrape while you slide, gone a moment after. Watch another '
      + 'car crash: you hear it from near, hardly from far.',
    wrong: 'A scrape on a tyre wall or a hay bale, a scrape that carries on after you stop '
      + 'touching, no sound for a hit, a crash far away as loud as one beside you, a crash '
      + 'that is too quiet or too loud.',
  },
  {
    id: 'families',
    added: '2026-12-06',
    name: 'Engine sounds for every car: six, V10, five, three, twin, two-stroke (Trabant) and the '
      + 'electric car',
    where: 'Any race: a 6-cylinder car (E46, GT-R), the V10 cars, a Volvo 850, a 3-cylinder car, '
      + 'the 2CV, the Trabant, the Teslur',
    try: 'Drive each and listen: smooth six, hard V10 wail, the warble of the five, the thrum of '
      + 'the three, a light putt-putt, the Trabant buzz, the electric whine rising with speed.',
    wrong: 'A car with no engine sound, a thin or whiny or irritating one, an electric car with '
      + 'gear clunks or pops, a loop that clicks.',
  },
  {
    id: 'soundmenu',
    added: '2026-12-06',
    name: 'One SOUND screen (master + MUTE, CAR, WORLD, MENU) from SETTINGS and the pause menu; '
      + 'SETTINGS > CREDITS lists every recording',
    where: 'Main menu > SETTINGS > SOUND and CREDITS; pause > SOUND (and SETTINGS)',
    try: 'Change the volume or tap MUTE in the pause menu SOUND, then look at the main menu '
      + 'SETTINGS > SOUND: the same values. The CREDITS list scrolls and reads clearly.',
    wrong: 'Two sound screens that disagree, a button too small to hit, credits text cut off '
      + 'or overlapping.',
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
