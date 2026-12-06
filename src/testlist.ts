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
