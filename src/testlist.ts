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
    id: 'hwsolofix',
    added: '2026-12-20',
    name: 'Highway runs with a finish: one start line, one finish line, solo too',
    where: 'Test mode > an endless road, AI 0 (and again with AI), FINISH 5 KM or 3 MIN',
    try: 'Solo 5 KM: wait behind the lights through the rolling start. TO GO must stay at 5.00 '
      + 'KM until the green, then count down from there. At 5 km the chequered line comes and '
      + 'the RESULTS show your time. Solo 3 MIN: TIME LEFT starts at the green, the results '
      + 'show at 0 with the distance. With AI: the same line for everyone.',
    wrong: 'The counter moving before the green, the finish never firing solo, no results '
      + 'screen, the chequered line not where the counter reaches 0, an endless solo run '
      + 'getting lights or a finish.',
  },
  {
    id: 'hwlorries',
    added: '2026-12-20',
    name: 'Highway lorries: a dial, ?hwlorries=3 or 5 is that per cent of the vehicles you see',
    where: 'Test link + &hwlorries=5 (or 3): any endless road, any scenery, traffic 100 %',
    try: 'Drive each road type (motorway, interstate, dual, walled, single lane) for a few '
      + 'minutes and count: about one vehicle in twenty ahead of, behind and beside you should '
      + 'be a rig. Traffic should still flow.',
    wrong: 'Far more or fewer lorries than the dial, a lorry on top of a car, a queue that '
      + 'never clears, a lorry stuck in a lane, the frame rate down, anything different with '
      + 'the switch off.',
  },
  {
    id: 'picload',
    added: '2026-12-20',
    name: 'Pictures at load: the hand-made pictures are read during the opening loading screen',
    where: 'Test link + &picload=1, ideally on a slow connection: TEST MODE > ENDLESS ROADS',
    try: 'Open the game cold (clear the site data) and watch the loading bar, then TEST MODE > '
      + 'ENDLESS ROADS: the scenery cards must show their pictures from the first frame, never '
      + 'the painted card first. Also look at the track list.',
    wrong: 'A scenery card that shows the code-painted picture for a moment, a loading screen '
      + 'that takes much longer, a picture missing, anything different with the switch off.',
  },
  {
    id: 'linevary',
    added: '2026-12-17',
    name: 'Dakar line variety: each AI driver picks its own line within the open ground',
    where: 'Test link + &linevary=1 (with &tracks=1 for the laid tracks): a Dakar stage, an '
      + 'Ouninpohja-style gravel stage, then a tarmac circuit, with a full field',
    try: 'Watch the field on a straight or in open desert: the cars spread over a few close '
      + 'lines (a metre or two), mostly overlapping, and draw together into the corners. With '
      + '&tracks=1 the tracks of the cars ahead run in several close lines and match how the '
      + 'cars drive. Then a circuit: nothing should look different.',
    wrong: 'Every car still on one line on Dakar, cars strung wide across a narrow road, a '
      + 'driver slower or off more often than before, a circuit that drives differently, laid '
      + 'tracks that do not match the cars, anything different with the switch off.',
  },
  {
    id: 'tracks',
    added: '2026-12-17',
    name: 'Tyre tracks as one system: every car\'s tracks are there when you arrive and change '
      + 'the ground',
    where: 'Test link + &tracks=1: any rally stage (Ouninpohja, a Dakar stage) as a stage with '
      + 'cars started before you',
    try: 'Drive the stage. Ruts of the cars ahead are on the road far ahead as well as near, '
      + 'where they drove; the ground there is already worn (ruts, swept gravel, Dakar salt '
      + 'turned to mud); the older the car, the fainter its marks (oldest first); a car '
      + 'started 5 or more starts (30 s) before you still shows its tracks: ruts in loose ground '
      + 'last about 20 minutes, rubber on tarmac about 7; a car still on the stage lays marks '
      + 'live. Reset behind a far car: its marks are there. Try a small '
      + 'screen and a wide one.',
    wrong: 'Road ahead bare of any earlier car\'s tracks, marks that all vanish together, tracks '
      + 'that never fade or pile up grey, a worn line only '
      + 'where cars are now, a stutter as you near the cars, a rut that behaves '
      + 'differently from your own, or anything different with the switch off.',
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
    id: 'tyres2',
    added: '2026-12-19',
    name: 'Tyres round 2: ten more tyres (mud, sand, studded, all-terrain, rally), RELIABILITY, '
      + 'wet loose ground and a sand paddle',
    where: 'Test link + &tyres2=1: Garage > TYRES (RELIABILITY in the shop and stats), then '
      + 'the Surface Sandbox or a hill in the rain',
    try: 'Fit the cheap LINGLUNG Slop Hog, the TOYOH Mud Claw, the FALKIN Dune Paddle (an '
      + 'off-road car), the WESTLEAK Beach Bum and the MISHLIN Ice Claw, and drive the mud, sand, '
      + 'snow and ice sections and a damp grass hill: a better tyre climbs a steeper hill than '
      + 'Pre-Spun; on damp grass a mud tyre grips more and a road tyre less. Cheap tyres wear out '
      + 'and puncture more (RELIABILITY LOW), premium ones less (HIGH).',
    wrong: 'A new tyre that beats a dearer one on its home ground by more than its price says, a '
      + 'tyre that does not fit the car or rim it should, a missing RELIABILITY line, a shop line '
      + 'overlapping, cheap tyres that never puncture, or anything different with the switch off.',
  },
];
