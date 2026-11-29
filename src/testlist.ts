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
  {
    id: 'nanguard',
    added: '2026-11-29',
    name: 'Highway freeze fix: the climbing highway\'s ground off the road, and no broken car '
      + 'freezes the game',
    where: 'Test link + &hillgrade=1&nanguard=1: HIGHWAY free drive and VS AI, any car, with '
      + 'traffic, every road and scenery',
    try: 'Crash a lot, into the traffic and off the road into the fields, at speed, for several '
      + 'minutes; look at the ground beside the road as it climbs.',
    wrong: 'The picture freezing, your car reset without you asking, traffic cars jumping, or a '
      + 'step, wall or cliff in the ground beside the road.',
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
    id: 'shelsley',
    added: '2026-11-23',
    name: 'SHELSLEY SQUALLS: the English hill climb, 912 m and 103 m up, solo against the clock',
    where: 'Test link + &shelsley=1&climbshade=1: TEST MODE, HILL CLIMBS, Shelsley Squalls',
    try: 'Run it in a cheap car: the lefts, then brake for the S and power up the right.',
    wrong: 'Too wide or too narrow a lane, a tree on the road, no climb felt, or a stutter.',
  },





];
