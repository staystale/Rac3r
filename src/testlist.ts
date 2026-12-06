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
    id: 'wheels',
    added: '2026-12-06',
    name: 'Both sides of every car: the tyres stick out the same on the left and the right',
    where: 'Any race, any car, zoomed in',
    try: 'Look at your car and others from every angle: the tyres on the right of the car sit as '
      + 'far out as those on its left.',
    wrong: 'Tyres further out on one side, a wheel off its arm or shaft, a gap between them.',
  },
  {
    id: 'crashparts',
    added: '2026-12-06',
    name: 'Crash sounds fade out; tyre walls thud; parts knock as they come off, hit and are '
      + 'driven over, and scrape quietly as they slide',
    where: 'Any race: a tyre wall, a hard crash that throws parts, then drive over them',
    try: 'Hit a tyre wall at different speeds: a thud each time. Crash hard: the crash rings '
      + 'out and fades. Parts that fly off knock, scrape quietly as they slide, and knock '
      + 'softly when you drive over them.',
    wrong: 'A silent tyre wall, a crash that cuts off, a machine-gun of knocks, parts loud '
      + 'over the crash.',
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
