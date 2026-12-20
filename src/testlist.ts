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
    id: 'loosesurf',
    added: '2026-12-20',
    name: 'Loose objects feel the ground: ice slides far, sand stops, puddles drag, hills pull',
    where: 'Test link + &loosesurf=1: the Lab ice and sand, a wet race, a snow stage, a hill climb',
    try: 'Hit cones, tyres and bales and watch how far they slide: on tarmac as before, much '
      + 'farther on ice, short on sand, grass, gravel and snow, a little short in a puddle, a '
      + 'little farther on wet tarmac. On a hill a knocked cone keeps going downhill and '
      + 'slows going up; cones standing on a hill stay put.',
    wrong: 'Cones sliding on their own, anything that moves without being hit, a cone that '
      + 'never stops on ice or hangs on a steep hill, tarmac that feels different, the frame '
      + 'rate down in a cone lane, anything different with the switch off.',
  },
  {
    id: 'loadall',
    added: '2026-12-20',
    name: 'Loading screen: everything loads behind it, the bar tells the truth',
    where: 'Test link + &loadall=1 (add &tracks=1&linevary=1 for the earlier cars\' marks): '
      + 'start a rally stage (Sweaty Lamb, Dakar 1), a circuit, a hill climb, the highway; '
      + 'also RESTART',
    try: 'Watch the bar: it should move all the way with the work, never go back, never sit full '
      + 'before the screen goes. Then the fly-in: the earlier cars\' tyre marks on a stage should '
      + 'already be on the ground from the first picture, nothing popping in; the first seconds '
      + 'of the race should not hitch. Optional &tipms=N keeps the screen up N ms at the least '
      + '(to read the tip): tell me what N reads well.',
    wrong: 'A bar that stalls for seconds, jumps, or goes back; marks appearing during the '
      + 'fly-in; a hitch in the first seconds of the race; a loading screen that is clearly '
      + 'longer than without &loadall=1.',
  },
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
    id: 'gateblind',
    added: '2026-12-20',
    name: 'Gate by gate: the AI knows only the next gate, so they no longer all drive one line',
    where: 'Test link + &gateblind=1 (add &tracks=1&linevary=1 for the earlier cars\' marks): '
      + 'any Dakar stage, a full field, you started near the back',
    try: 'Watch the cars ahead and their tracks between two gates: each car drives straight at a '
      + 'point of its own in the next gate (some by the door, some out toward the end flags) and '
      + 'turns toward the following one only after it passes the gate, so the field spreads '
      + 'across the open ground and bends at the gates. The marks on the ground match. You, the '
      + 'compass, the gates and the map are as without the switch. MEASURED: the field is far '
      + 'slower (the salt lake +160 %, the others hardly finish) with many put-backs.',
    wrong: 'A car circling or stopped at a gate, a car missing a gate, cars all still on one '
      + 'line, a field that crashes much more or is far slower, marks that do not match where '
      + 'the cars drive, anything different for you.',
  },
  {
    id: 'linevary',
    added: '2026-12-17',
    name: 'Laid tracks follow where the AI really drives: a few close lines and the odd off, and '
      + 'they are in place before the fly-in',
    where: 'Test link + &tracks=1&linevary=1: a Dakar stage (the salt lake, Dakar 6), Ouninpohja, '
      + 'with a full field and you near the back',
    try: 'On the loading screen the bar now also covers the tracks. Watch the fly-in: the earlier '
      + 'cars\' tracks are already on the ground, nothing pops in. On the stage: the tracks run '
      + 'in a few close, steady lines like the real field, here and there one car\'s track '
      + 'swings out wide and back smoothly (an off). Live driving is as without the switch.',
    wrong: 'Tracks arching or swerving like chicanes, loops, every track exactly the same, '
      + 'marks appearing late as you arrive, a clearly longer loading screen, anything different '
      + 'in how the cars drive, tracks on a circuit.',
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
