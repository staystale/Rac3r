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
    id: 'liftfirst',
    added: '2026-12-02',
    name: 'AI held up behind a slower car lift first, brake only if still closing',
    where: 'Test link + &liftfirst=1: a race VS AI at Dongington, wet and dry; sit in the pack',
    try: 'Watch the brake lights of cars stuck behind slower ones: fewer flickers, the same gaps.',
    wrong: 'Cars running into the car ahead, gaps opening wide, or more brake lights than before.',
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
  {
    id: 'testreset',
    added: '2026-12-01',
    name: 'Every test-garage upgrade goes back to stock when you leave the race',
    where: 'Test link + &testreset=1: GARAGE, TRY levels on two cars, then race one of them',
    try: 'Drive it: the car has the level. RESTART: still has it. Exit to the menu, open the '
      + 'GARAGE: both cars are back at their stock levels.',
    wrong: 'The level is missing in the run, lost on a restart, or any car still upgraded after '
      + 'you leave.',
  },





];
