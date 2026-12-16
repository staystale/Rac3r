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
    id: 'racegrip',
    added: '2026-12-14',
    name: 'Race tyres and downforce for race builds: a road car at its race levels runs its '
      + 'series tyre and has its race car\'s aero',
    where: 'Test link + &racegrip=1&buildlist=1: pick a build from its series page (GT3, BTCC, '
      + 'Group B, Kit car, '
      + 'Super 1600, RX Supercar ...), open TYRES (the series tyre is fitted free: GT3 Slick, '
      + 'BTCC Slick, Gravel, RX Mixed), race its class',
    try: 'Build against the purpose-built cars of its series on a circuit (GT3, BTCC), a gravel '
      + 'stage (rally cars) or an RX track; change tyres in TYRES as always; the same build at '
      + 'road levels.',
    wrong: 'A build clearly slower or faster than its series (more than a few %), a road car or a '
      + 'car below its race levels any different, the series tyre missing from TYRES, a '
      + 'purpose-built racer changed, anything different with the switch off.',
  },
  {
    id: 'tcmissions2',
    added: '2026-12-16',
    name: 'Test Centre: the missions get harder, and the full TEST (mission 5)',
    where: 'Test link + &tcmissions2=1: TEST GROUNDS, TEST CENTRE, MISSIONS',
    try: 'The list is now 1 pull away, 2 the lap, 3 the cone slalom, 4 parking, 5 THE TEST. '
      + 'Mission 3: only cones, no painted line: weave one side, then the other, then drive '
      + 'forward and stop in the painted box (no reversing). Mission 5: follow the blue signs '
      + 'at every turn (right out of the forecourt, left at the T, over the zebra slowly, the '
      + '2nd exit at the roundabout, stop in the hill box and pull away, the 3rd exit at the next '
      + 'roundabout, right into Park Street, reverse into the marked bay, back by the spine '
      + 'and the 1st exit, right to the office, stop in its box). A hit, RESET, a knocked cone, '
      + 'over 35 mph for a second or off the road fails at once; five minor faults (over 30 mph, '
      + 'a roundabout or the zebra taken fast, rolling back on the hill, a brushed cone, a '
      + 'crooked park) fail it. Fail 5 and you resit 5 only. Do the signs tell you where to go?',
    wrong: 'Not knowing where to turn, a sign in the road, a minor listed that you did not '
      + 'commit, a fail with the wrong reason on the sheet, the sheet text overlapping or cut '
      + 'off, or anything different with the switch off.',
  },
  {
    id: 'tcexaminer',
    added: '2026-12-16',
    name: 'Test Centre: the examiner speaks, UK road paint, and keeping left is tested',
    where: 'Test link + &tcmissions2=1&tcexaminer=1: TEST GROUNDS, '
      + 'TEST CENTRE, MISSIONS, 5 (THE TEST)',
    try: 'Mission 5: no blue boards now. A box (the walkthrough\'s own look, titled EXAMINER) says '
      + 'FOLLOW THE ROAD AHEAD AND KEEP LEFT at the start, then a few seconds before each junction '
      + 'TAKE THE NEXT RIGHT, AT THE END OF THE ROAD TURN LEFT, AT THE ROUNDABOUT TAKE THE SECOND '
      + 'EXIT and so on, and goes when the junction is done. Look at the road: arrows and give-way '
      + 'triangles on the side-road approaches, a painted island with a blue keep-left bollard in '
      + 'front of each roundabout entry. Keep left: over the centre line for over a second is a '
      + 'minor fault on the sheet; the whole car on the wrong side for 3 seconds, or the wrong way '
      + 'round a roundabout for 1.5 seconds, fails (YOU DROVE ON THE WRONG SIDE OF THE ROAD). '
      + 'Passing a parked or standing car over the line is fine. Mission 2 teaches it first.',
    wrong: 'The box covering the road ahead or a control, saying the wrong thing at a junction, '
      + 'staying up after it, a keep-left minor you did not earn (turning at a junction, '
      + 'overtaking a parked car), paint that is heavy or in the wrong place, the bollard on the '
      + 'road you drive, or anything different with the switch off.',
  },
  {
    id: 'tcbusy',
    added: '2026-12-16',
    name: 'Test Centre: a busy site at the top of the TRAFFIC slider',
    where: 'Test link + &parkedsys=1&tcbusy=1: TRACK SELECT, TEST GROUNDS, '
      + 'TEST CENTRE, setup TRAFFIC slider at 100 %',
    try: 'Start with TRAFFIC at 100 %: about a dozen learner cars should be on the '
      + 'move from the first seconds (not building up over minutes), and more than half of the '
      + 'car park bays filled. Drive round: you should meet cars at most junctions, car parks '
      + 'with cars pulling in and out, and two cars meeting nose to nose should sort it out (one '
      + 'backs off a little). Then 50 %: it should look as it did before. 25 %: quiet.',
    wrong: 'A jam that does not clear (cars stood still for a minute or more), cars driving '
      + 'through each other, a car that appears out of nowhere in front of you, a slow frame '
      + 'rate, a busier site at 50 % or less than before, or anything different with the '
      + 'switch off.',
  },
  {
    id: 'tcrules',
    added: '2026-12-16',
    name: 'Test Centre: the learner cars follow the rules of the road',
    where: 'Test link + &parkedsys=1&tcbusy=1&tcrules=1: TRACK SELECT, TEST GROUNDS, '
      + 'TEST CENTRE, setup TRAFFIC slider at 100 %',
    try: 'Watch the other cars at the junctions. On a roundabout they keep to the outer (left) '
      + 'lane, go round clockwise, and wait at the entry for a car already on the circle '
      + 'coming from the right. A car coming out of a side road, or off a slip road, waits '
      + 'for the main road. A car turning right off a road waits for the oncoming cars. '
      + 'At 100 % there should be many more cars on the move than before (20 to 30 over the '
      + 'whole site), with the car parks still not full.',
    wrong: 'A car that drives the middle of a roundabout, goes round it the wrong way, drives '
      + 'out in front of you from a side road or a roundabout, two cars waiting for each other '
      + 'for good, a queue that does not clear, cars driving through each other, a slow frame '
      + 'rate, or anything different with the switch off.',
  },
  {
    id: 'buildlist',
    added: '2026-12-14',
    name: 'Race series list their eligible road cars; the Test garage upgrades like any',
    where: 'Test link + &buildlist=1: TEST MODE > GARAGE, the CLASS and '
      + 'TYPE arrows (TOURING > BTCC, GT > GT3, RALLY > GROUP B)',
    try: 'A race series page lists its own cars and the road cars eligible for it at race spec '
      + 'under their race names (Vaxhaul Ashtray BTCC beside the Civvic and Corolla). Picking one '
      + 'shows its race look and levels; the same car is still in its road class (Hatch '
      + '1.5-1.6 L) at stock. ALL still counts 198. The UPGRADE buttons open; '
      + 'upgrade a build further, it stays its build. Paint, rims and tyres still work. Race '
      + 'with a series car: the AI field has the builds '
      + 'too.',
    wrong: 'A car twice in one list, ALL not 198, a build with its road name or look, an '
      + 'upgrade button greyed or hidden, paint locked, a road car left at race spec in its road '
      + 'class, or anything different with the switch off.',
  },
];
