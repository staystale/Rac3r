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
    id: 'looseline',
    added: '2026-11-29',
    name: 'The AI keeps off the edge on loose ground - more room the less skilled (every level)',
    where: 'Test link + &looseline=1: any RX, stadium, oval or rally stage, VS AI, any difficulty',
    try: 'Watch the AI on gravel, dirt and grass: fewer slides off the road into the bales; the '
      + 'weaker drivers wider of the edge, the best close to it; lap times as before.',
    wrong: 'The AI slower, cutting corners oddly, or the fast drivers off the road more.',
  },
  {
    id: 'drycoats',
    added: '2026-11-29',
    name: 'Dry days stay dry: no track getting wet on a dry, warm day',
    where: 'Test link + &drycoats=1: TEST MODE, any track (and the highway), the weather DRY or '
      + 'HOT, daytime',
    try: 'Drive 10 minutes or more on a dry day; then a rainy one, and the Test Track or the '
      + 'Surface Bowling Alley (their snow and ice still melt).',
    wrong: 'The track looking wet, wet tyre marks or spray, or less grip on a dry day; rain not '
      + 'wetting the track; the snow and ice of the Test Track not melting.',
  },
  {
    id: 'hillflat',
    added: '2026-11-29',
    name: 'Climbing highway: no stutter - the ground beside the road level across, rising with it',
    where: 'Test link + &hillgrade=1&hillflat=1: HIGHWAY free drive, at top speed, any road',
    try: 'Drive flat out for several minutes; leave the road into the fields now and then.',
    wrong: 'A stutter every 10 s or so, a step, wall or cliff in the ground beside the road, or '
      + 'the car stopping dead off the road.',
  },
  {
    id: 'wallmoves',
    added: '2026-11-29',
    name: 'Highway rivals held up by traffic flash it to move over (step 1 of the wall moves)',
    where: 'Test link + &flowtraffic=1&wallmoves=1: HIGHWAY racing VS AI with traffic',
    try: 'Watch a rival stuck behind traffic: after a few seconds it flashes its lights; the car '
      + 'ahead sometimes moves over. Flashed three times, a car gets angry and goes after it.',
    wrong: 'Racers sitting behind traffic without trying, flashing that looks wrong, or crash '
      + 'chaos.',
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
