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
    id: 'rollgrid',
    added: '2026-12-05',
    name: 'A rolling start: the grid rolls as one block, 3-2-1-GO, all released together',
    where: 'Test link + &rollgrid=1: VS AI at Dieatona or Old Wobbly, and a HIGHWAY race VS AI',
    try: 'The whole grid, yours too, rolls up behind the pole in its places; ROLLING START, then '
      + 'the reds light 3-2-1 and GO as the front crosses the line; every car is level at the '
      + 'green and all go together; you take over at once. On the highway the field is already at '
      + '90 km/h from the start (a flying start).',
    wrong: 'Any car ahead of or behind its place at the green, a lurch or wheelspin at the '
      + 'release, a car released early or late, or no countdown.',
  },
  {
    id: 'rollspeed',
    added: '2026-12-02',
    name: 'Highway race: a rolling start at speed, green as the pole crosses a line',
    where: 'Test link + &rollspeed=1: HIGHWAY VS AI (try an upgraded car and a stock one)',
    try: 'The field rolls up to about 90 km/h in formation, then goes green; the start should '
      + 'feel like a rolling start, not a drag race from walking pace.',
    wrong: 'Cars bumping or into traffic before the green, the green never coming, or the '
      + 'formation falling apart.',
  },
  {
    id: 'aipuffs',
    added: '2026-12-05',
    name: 'Smoke, exhaust and dust trails no longer cut out: AI smoke only near the screen',
    where: 'Test link + &aipuffs=1: a race VS AI with a full field, cold weather; also a gravel '
      + 'run-off',
    try: 'Smoke, exhaust and dust trails stay whole; AI cars coming into view already trail their '
      + 'exhaust.',
    wrong: 'Any trail cutting out or vanishing mid-air, the exhaust of an AI car '
      + 'starting only once it is on screen.',
  },
  {
    id: 'fadesteps',
    added: '2026-12-05',
    name: 'Smoke puffs fade out smoothly at the end, no pop',
    where: 'Test link + &fadesteps=1: anywhere with smoke (spin the tyres, a damaged engine)',
    try: 'Puffs fade out smoothly at the end.',
    wrong: 'A puff popping out, or the smoke looking less like the pixel style than before.',
  },
  {
    id: 'nodrips',
    added: '2026-12-05',
    name: 'A leaking car drips only on the ground: no blue or purple puffs',
    where: 'Test link + &nodrips=1: a race VS AI; get a leak, or hit a wall',
    try: 'Watch a leaking car: only white-grey steam or grey-black smoke, and the wet and oil '
      + 'patches on the road behind it; a crash into a wall still spills oil.',
    wrong: 'Any blue, purple or other coloured puff, or the wet and oil patches missing.',
  },
  {
    id: 'pitafterline',
    added: '2026-12-05',
    name: 'No AI pit stop before the car has crossed the start-finish line once',
    where: 'Test link + &pitafterline=1: a pit-stop race VS AI (3 laps; and a 5-lap fuel race)',
    try: 'Watch the first lap from the grid: nobody turns into the pit lane before the line.',
    wrong: 'Any AI car turning into the pits before it has crossed the line once.',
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
