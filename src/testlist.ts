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
    id: 'nowhoosh',
    added: '2026-12-08',
    name: 'No whoosh lines over a rolling car',
    where: 'Any link: roll any car or lorry',
    try: 'Roll it: the body turns over as before (with its slight blur when it spins fast), '
      + 'with no pale lines drawn across it.',
    wrong: 'Any thin pale lines over a rolling car or truck.',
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
