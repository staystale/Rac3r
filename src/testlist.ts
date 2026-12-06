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
    id: 'crowdwind',
    added: '2026-12-06',
    name: 'Crowd at a stadium start and beside rally spectators; wind above 100 mph',
    where: 'Test link + &crowdwind=1: a circuit with grandstands (Thruston, Spa) from the menu; '
      + 'a rally stage; a fast car on a long straight',
    try: 'Start a race at a circuit: cheering from the zoom-in through the lights, fading out '
      + 'over 2 s after green. On a rally stage drive past a crowd at a corner or jump: a quiet '
      + 'cheer that rises as you near it and fades by 40 m. Above 161 km/h (100 mph) a wind '
      + 'rises, full by 250 km/h, its pitch a little up with speed.',
    wrong: 'Crowd anywhere else (mid-race on a circuit, in the menu), too loud, a loop that '
      + 'clicks, wind below 100 mph, wind that jumps in, no sound at all.',
  },
  {
    id: 'roadsfx',
    added: '2026-12-06',
    name: 'Real road sounds: tyre squeal by kind of slide, gravel / grass rolling, tarmac '
      + 'roll, rain, kerb and bump thumps',
    where: 'Test link + &roadsfx=1 (off: the old noise voices); any circuit with kerbs, '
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
