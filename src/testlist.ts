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
    id: 'classes2',
    added: '2026-11-29',
    name: 'Car classes by type and engine band: VS AI races only your class',
    where: 'Test link + &classes2=1: TEST MODE, any track, VS AI with AI cars = CLASS; the garage',
    try: 'Pick cars from different classes (a 1.2 hatch, a 2.0 hatch, a van, a rally car) and '
      + 'race VS AI; look at the CLASS line and the TYPE filter in the garage.',
    wrong: 'An AI car out of your class (a Polo racing a Type R, a truck racing a tractor), a '
      + 'class whose cars clearly differ in pace, or a label cut off.',
  },
  {
    id: 'tunnelskew',
    added: '2026-11-29',
    name: 'Tunnels cut to their crossing: the portal lies along the road above it',
    where: 'Test link + &tunnelskew=1: Crossover Cross, Wobbly, Stade de Prance, The Birds Mess, '
      + 'X Gayms, Snoozuka, Brands Snatch, Yass Marina (its pit tunnel)',
    try: 'Drive down into each cut and under the road over it; look at the portal from the track.',
    wrong: 'A portal or a dark corner of its cut sticking out onto the grass, its lintel not along '
      + 'the road above, a wall crossing the road, or a square one (X Gayms) looking different.',
  },
  {
    id: 'climbends',
    added: '2026-11-29',
    name: 'Hill climbs: the road runs on 1.5 km past the finish and behind the start',
    where: 'Test link + &climbends=1 (with &shelsley=1 for Shelsley): '
      + 'Shelsley Squalls, Prescot Free, Spikes Peak',
    try: 'Finish a run and drive on, or reverse from the start: the road keeps going, in the woods '
      + 'and on the hillside, as far as you would normally go.',
    wrong: 'The road ending where you can reach it, the timed run changed, bare ground or no woods '
      + 'along the ends, or a slower frame rate.',
  },





];
