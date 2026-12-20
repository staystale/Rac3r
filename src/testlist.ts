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
    id: 'wideline',
    added: '2026-12-20',
    name: 'Wide lines and later, lighter braking for the AI (circuits and stages)',
    where: 'Test link + &wideline=1: Sillystone from the grid (the pole car down the start '
      + 'straight into the left bend at its end), then Thruston, Moanaco and a tarmac stage, '
      + 'with a full field',
    try: 'Watch the cars through the tight and medium corners: they should use more of the '
      + 'road (out, in at the apex, out), carry a little more speed through the bend, and '
      + 'brake later and for less distance. The Sillystone start straight: the pole car still '
      + 'brakes for the left bend, a little later and not lighter (a lighter brake is not '
      + 'built: see docs/specs/ai-tuning.md step 8). Laps are about 1 to 2 % quicker.',
    wrong: 'Cars running wide off the road edge more than before, cars spinning at corner '
      + 'exit, late braking that locks up or overshoots a corner, more contact in packs '
      + 'through a bend, the highway lanes or a drift event looking different, anything '
      + 'different with the switch off.',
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
      + 'FOLLOW THE ROAD AHEAD AND KEEP LEFT at the start, then TAKE THE FIRST ROAD ON THE RIGHT '
      + '(the road out of the forecourt, past the turning circle: go round the circle or straight '
      + 'across, both count), then AT THE END OF THE ROAD, TURN LEFT, AT THE ROUNDABOUT TAKE THE '
      + 'SECOND EXIT and so on, and goes when the junction is done. TRY A WRONG TURN (miss the '
      + 'first road, or take the little side road on the right before the T): after a few '
      + 'seconds he says THAT IS NOT THE WAY I ASKED, TURN ROUND AND GO BACK TO THE JUNCTION, and '
      + 'the test carries on when you are back on the way. SIGNALLING: use the arrow buttons (or '
      + 'Q / E) before each turn, before leaving a roundabout, before pulling up and before '
      + 'moving off, the right way: forgetting, or the wrong side, is a minor on the sheet (NO '
      + 'SIGNAL BEFORE ..., one per manoeuvre; five minors fail). If a turn is near and no '
      + 'signal is on the box says REMEMBER TO SIGNAL, once per turn; over 30 mph it says WATCH '
      + 'YOUR SPEED, once per spell. Keep left: over the centre line for over a second is a '
      + 'minor; the whole car on the wrong side for 3 seconds, or the wrong way round a '
      + 'roundabout for 1.5 seconds, fails. Mission 2 teaches keeping left first.',
    wrong: 'A line that names two possible junctions at once, a turn you took as told that never '
      + 'counts (the test stuck), silence after a wrong turn, a signal minor when you did signal '
      + 'the right way in good time, a reminder that shows again and again, the box covering the '
      + 'road ahead or a control, a keep-left minor you did not earn, or anything different with '
      + 'the switch off.',
  },
];
