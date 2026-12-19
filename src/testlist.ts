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
    id: 'axlegrip',
    added: '2026-12-19',
    name: 'Grip per axle: each axle grips by the ground under its OWN two wheels (a front-wheel-'
      + 'drive car\'s front used the rear\'s ground)',
    where: 'Test link + &axlegrip=1: the Surface Sandbox or a rally stage, with a front-drive car '
      + '(hatch, mini) and a rear-wheel-drive one',
    try: 'Drive from tarmac onto gravel, ice or snow and back, straight and in a bend; put one '
      + 'side on the grass at speed. A front-drive car now loses its pull the moment its FRONT '
      + 'wheels reach the loose ground (before, only when its rear did), a rear-drive one when its '
      + 'rear does; the front washes out first on the way in in a bend. Plough drag on gravel '
      + 'starts at the front wheels.',
    wrong: 'Anything that looks like the car grips by the wrong end, a lurch or a twitch at the '
      + 'edge of a surface, one side of an axle behaving as if both were on the same ground, '
      + 'tyres wearing or heating oddly, or anything different with the switch off.',
  },
  {
    id: 'enginelevel',
    added: '2026-12-19',
    name: 'Engine loudness: every engine about as loud as the rest, no dip in the rev range',
    where: 'Test link + &enginelevel=1: any race; try the Nova (fyat-500f), a hatch, a diesel, '
      + 'a V8 and the five (Volvoh C30)',
    try: 'Rev each car up through its whole range at full throttle, then lift off, then idle. '
      + 'Compare cars: the Nova is no longer far under the others; a bigger engine is a little '
      + 'deeper and a touch louder, a twin or a three a touch quieter.',
    wrong: 'A moment in the rev range where the engine suddenly drops in volume and comes '
      + 'back (the old dip around 4500-5400 rpm on a four), a car clearly quieter or louder '
      + 'than the rest, a click or warble at the crossfade, the idle drowned out or too loud.',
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
    id: 'racegrip',
    added: '2026-12-14',
    name: 'Race tyres and downforce for race builds: a road car at its race levels runs its '
      + 'series tyre and has its race car\'s aero',
    where: 'Test link + &racegrip=1&buildlist=1: pick a build from its series page (GT3, BTCC, '
      + 'Group B, Kit car, '
      + 'Super 1600, RX Supercar ...), open TYRES (the series tyre is offered there: GT3 Slick, '
      + 'BTCC Slick, Gravel, RX Mixed; picking the build fits nothing, you fit it), race its '
      + 'class',
    try: 'Build against the purpose-built cars of its series on a circuit (GT3, BTCC), a gravel '
      + 'stage (rally cars) or an RX track; change tyres in TYRES as always; the same build at '
      + 'road levels.',
    wrong: 'A build clearly slower or faster than its series (more than a few %), a road car or a '
      + 'car below its race levels any different, the series tyre missing from TYRES, the fitted '
      + 'tyre changing by itself (pick, upgrade, '
      + 'race), a purpose-built racer changed, anything different with the switch off.',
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
    id: 'buildlist',
    added: '2026-12-14',
    name: 'Race series list their eligible road cars; the Test garage upgrades like any',
    where: 'Test link + &buildlist=1: TEST MODE > GARAGE, the CLASS and '
      + 'TYPE arrows (TOURING > BTCC, GT > GT3, RALLY > GROUP B)',
    try: 'A race series page lists its own cars and the road cars eligible for it at race spec '
      + 'under their race names (Vaxhaul Ashtray BTCC beside the Civvic and Corolla). Picking one '
      + 'shows its race look and levels; the same car is still in its road class (Hatch '
      + '1.5-1.6 L) at stock. ALL still counts 198. The UPGRADE buttons open; '
      + 'upgrade a build further, it stays its build; upgrade a ROAD car to the max on every '
      + 'stat, it stays its road car (road name, its road class, not listed in the series) - the '
      + 'version is the one you picked, never worked out from the levels. Picking the other '
      + 'version '
      + 'sets its levels (build: race levels; road: stock), never its tyres. Paint, rims and '
      + 'tyres work. Race '
      + 'with a series car: the AI field has the builds '
      + 'too.',
    wrong: 'A car twice in one list, ALL not 198, a build with its road name or look, an '
      + 'upgrade button greyed or hidden, paint locked, a road car left at race spec in its road '
      + 'class, a maxed road car turning into the build (or the reverse), or anything different '
      + 'with '
      + 'the switch off.',
  },
  {
    id: 'tyres2',
    added: '2026-12-19',
    name: 'Tyres round 2: ten more tyres (mud, sand, studded, all-terrain, rally), RELIABILITY, '
      + 'wet loose ground and a sand paddle',
    where: 'Test link + &tyres2=1: Garage > TYRES (RELIABILITY row in the shop and the stats), then '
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
