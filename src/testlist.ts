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
    id: 'tyreliquid',
    added: '2026-12-06',
    name: 'Tyre and liquid sounds: blow-out, puncture, slow puncture, oil spill, radiator, leaks',
    where: 'Test link + &tyreliquid=1: a car with upgrades / faults on (slow punctures, leaks), a '
      + 'hard crash into a wall, a stinger or a big hit for a tyre; AI cars crashing near you',
    try: 'A tyre bursting from heat or a stinger: a short bang-and-hiss, flat in half a second. '
      + 'A hard hit that punctures a tyre: an air blast and a short hiss. A slow puncture '
      + '(debris, nails, a fault): a quiet blast, then a quiet hiss while the tyre has air, '
      + 'fading as it empties. A hard crash that spills oil: a splash a moment after the hit. '
      + 'A front hit that cracks the radiator: a steam burst, then a quiet trickle while it '
      + 'leaks (louder for a faster leak); a cracked sump: the same trickle, quieter. Other '
      + 'cars: the same, softer with distance (as their crashes). Nothing when no oil lands '
      + 'or no leak runs.',
    wrong: 'A sound with nothing leaking, a loop that carries on after the leak is mended '
      + '(RESET) or the tyre / radiator is empty, too loud or too quiet, a click at a loop, more '
      + 'than two hisses at once, no sound at all.',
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
