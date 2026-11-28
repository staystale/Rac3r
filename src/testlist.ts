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
    id: 'venuegrid',
    added: '2026-11-23',
    name: 'Circuits load sooner (Spa, Sillystone, Snoozuka the most): nothing else changes',
    where: 'Test link + &venuegrid=1: open Spa, Sillystone, Snoozuka, Brands (a fresh start each)',
    try: 'Time the load from the tap to driving, with and without the switch; look round the lap.',
    wrong: 'Any tree, bush, barrier, road or kerb in a different place, or a slower load.',
  },
  {
    id: 'understeer',
    added: '2026-11-23',
    name: 'AI rework D: no brake lights at nothing - a sliding front lifts, it does not brake',
    where: 'Test link + &understeer=1 (with &aispeed=1&aiexit=1&aipedals=1): a race VS AI, '
      + 'any circuit; watch the brake lights on the straights and as they go round each other',
    try: 'Follow the field: brake lights only for corners and for cars really in the way; no '
      + 'flash of brake lights as a car swerves round another or mid-corner.',
    wrong: 'AI running wide or off at hairpins (Moanaco), more crashes, or brake lights still '
      + 'flashing at nothing.',
  },
  {
    id: 'pitentry',
    added: '2026-11-23',
    name: 'AI pit entry: the AI brake for their box before the pit lane and make their stops',
    where: 'Test link + &pitentry=1&pitmouth=1: a race VS AI with pit stops at Dieatona (or '
      + 'Bathurst, Castle Kum)',
    try: 'Watch the AI on their stop lap: they slow before the pit entry, stop in their box and '
      + 'rejoin; none gets the 30 s missed-stop penalty in the results.',
    wrong: 'An AI slowing on the track without pitting, running past its box, stuck in the pit '
      + 'lane, or a missed-stop penalty.',
  },
  {
    id: 'cinq',
    added: '2026-11-23',
    name: 'Car batch 2: the Renolt Cinq GT Turbo (Renault 5 GT Turbo), ROAD / Hatch',
    where: 'Test link + &cinq=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: the tiny 80s turbo hatch (~201 km/h, 0-100 ~8 s), front drive, no ABS; the '
      + 'turbo boost arrives all at once. Crash it - its own parts come off. In the '
      + 'traffic at its real share (~1 in 150,000).',
    wrong: 'It looks like the Novice, the 205 or another car, is far quicker or slower, or loses '
      + 'wrong parts.',
  },
  {
    id: 'pugoat205',
    added: '2026-11-23',
    name: 'Car batch 2: the Pugoat 205 GTEye (Peugeot 205 GTI 1.9), ROAD / Hatch',
    where: 'Test link + &pugoat205=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: the light 80s hot hatch (~208 km/h, 0-100 ~7.8 s), front drive, no ABS, '
      + 'lively on a lift; crash it - its own parts come off. In the traffic at its real share '
      + '(~1 in 34,000).',
    wrong: 'It looks like the Pugoat 106 or another car, is far quicker or slower, or loses '
      + 'wrong parts.',
  },
  {
    id: 'sierrah',
    added: '2026-11-23',
    name: 'Car batch 2: the Fjord Sierrah RS Cossie (Ford Sierra RS Cosworth), ROAD / Hatch',
    where: 'Test link + &sierrah=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: the 80s turbo hero (~240 km/h, 0-100 ~6.8 s), rear drive, the big wing; '
      + 'the turbo boost comes late. Crash it - its own parts come off. In the traffic '
      + 'at its real share (~1 in 59,000).',
    wrong: 'It looks like another car, is far quicker or slower, snaps round on tarmac, or loses '
      + 'wrong parts.',
  },
  {
    id: 'silica',
    added: '2026-11-23',
    name: 'Car batch 2: the Toyoter Silica GT-Fore (Toyota Celica GT-Four ST205), ROAD / Sports',
    where: 'Test link + &silica=1: TEST MODE, pick it in ROAD / Sports',
    try: 'Drive it: the 90s rally homologation coupe (~240 km/h, 0-100 ~6 s), four-wheel drive, '
      + 'a turbo; crash it - its own parts come off. At its real share it all but never shows '
      + 'in the traffic (~1 in 1.3 million).',
    wrong: 'It looks like another car (the WRZ, the rally car), is far quicker or slower, or '
      + 'loses wrong parts.',
  },
  {
    id: 'aipedals',
    added: '2026-11-23',
    name: 'AI rework D: one foot on the pedals - no more brake / throttle dabbing',
    where: 'Test link + &aipedals=1 (with &aispeed=1&aiexit=1 too): a race VS AI, any circuit; '
      + 'the F1 field at Thruston shows it most',
    try: 'Follow the AI into corners and along the straights: the brake lights come on once per '
      + 'corner and stay on, not flickering; they hold their speed mid-corner without dabbing.',
    wrong: 'Brake lights flickering on the straights or mid-corner, AI coasting slower than '
      + 'before, or more cars going off.',
  },
  {
    id: 'escourt',
    added: '2026-11-23',
    name: 'Car batch 2: the Fjord Escourt RS2000 (Ford Escort Mk2 RS2000), ROAD / Saloon',
    where: 'Test link + &escourt=1: TEST MODE, pick it in ROAD / Saloon',
    try: 'Drive it: a light 70s rear-drive saloon (~177 km/h, 0-100 ~9 s), four gears, no ABS, '
      + 'the tail easy to swing on gravel; crash it - its own parts come off. In the traffic at '
      + 'its real share (~1 in 75,000).',
    wrong: 'It looks like another car, is far quicker or slower, snaps round on tarmac, or '
      + 'loses wrong parts.',
  },
  {
    id: 'gulfmk2',
    added: '2026-11-23',
    name: 'Car batch 2: the Folksvagon Gulf GTEye Mk2 (VW Golf GTI Mk2 8v), ROAD / Hatch',
    where: 'Test link + &gulfmk2=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: the boxy 80s hot hatch (~191 km/h, 0-100 ~9 s), front drive, no ABS; '
      + 'crash it - its own parts come off. In the traffic at its real share (~1 in 34,000).',
    wrong: 'It looks like the modern Gulf GTEye or another car, is far quicker or slower, or '
      + 'loses wrong parts.',
  },
  {
    id: 'novice',
    added: '2026-11-23',
    name: 'Car batch 2: the Vaxhaul Novice (Vauxhall Nova GSi / GTE 1.6), ROAD / Hatch',
    where: 'Test link + &novice=1: TEST MODE, pick it in ROAD / Hatch',
    try: 'Drive it: a light, boxy front-drive hatch (~188 km/h, 0-100 ~9 s) with no ABS; crash '
      + 'it - its own parts come off. In the traffic at its real share (~1 vehicle in 70,000).',
    wrong: 'It looks like the Pugoat 106 or another car, is far quicker or slower, or loses '
      + 'wrong parts.',
  },
  {
    id: 'prescot',
    added: '2026-11-23',
    name: 'PRESCOT FREE: the Prescott long course, 1,028 m and 44 m up, solo against the clock',
    where: 'Test link + &prescot=1&climbshade=1: TEST MODE, HILL CLIMBS, Prescot Free',
    try: 'Climb it: Orchard, the loop at Ettores, the Pardon hairpin, the Esses, the long right.',
    wrong: 'A kinked corner, the loop wrong or two roads touching, a tree on the road, a stutter.',
  },
  {
    id: 'aispeed',
    added: '2026-11-23',
    name: 'AI rework A + C: faster AI through hairpins, the throttle eased on the exit',
    where: 'Test link + &aispeed=1&aiexit=1 (each works alone too): a race VS AI, a twisty '
      + 'circuit (Moanaco, Oulton Pork, Brands Snatch)',
    try: 'Follow the AI through the hairpins: they carry more speed in and power out as the '
      + 'wheel straightens. Compare a race with the link as before.',
    wrong: 'AI spinning or sliding wide on hairpin exits, piling up in the first corners, or '
      + 'slower than before.',
  },
  {
    id: 'shelsleywoods',
    added: '2026-11-23',
    name: 'SHELSLEY SQUALLS: woods across the whole map; the road on out of sight at both ends',
    where: 'Test link + &shelsley=1&shelsleywoods=1: HILL CLIMBS, Shelsley Squalls',
    try: 'Look out from the start and the finish, and off the road into the woods; watch the fps.',
    wrong: 'Bare grass past the trees, the road ending in view, a tree on the road, or a stutter.',
  },
  {
    id: 'stonesolid',
    added: '2026-11-23',
    name: 'SPIKES PEAK: the stones beside the road (and the boulders by the drops) shoved when hit',
    where: 'Test link + &spikespeak=1&spikestones=1&stonesolid=1: HILL CLIMBS, Spikes Peak',
    try: 'Drive into the stones off the road, small, middle and big: each hit, shoved its own way.',
    wrong: 'A stone driven through untouched, one fixed like a wall, a boulder flung, a stutter.',
  },
  {
    id: 'nnarmco',
    added: '2026-11-23',
    name: 'NITROUS NOOK: the barriers tidied - no Armco stub, no fold, no end into the joker',
    where: 'Test link + &nitrousnook=1&nnarmco=1: RALLYCROSS, Nitrous Nook',
    try: 'Look along the barriers, most of all by the jump crossing and the joker corner.',
    wrong: 'A short loose bit of Armco, a fence stepping back on itself, or a new gap.',
  },
  {
    id: 'resetdriven',
    added: '2026-11-23',
    name: 'RESET only back onto road you have driven this lap - never ahead, never the other leg',
    where: 'Test link + &resetdriven=1: Nitrous Nook (RALLYCROSS), Crossover Cross, Thruston',
    try: 'Cut across the infield and RESET; RESET on and under the crossover, at the jump crossing '
      + 'on the ground, and on the joker.',
    wrong: 'Put on the bit you cut to, on the other leg of a crossing, or behind by far too much.',
  },
  {
    id: 'resetfollow',
    added: '2026-11-28',
    name: 'RESET never far back: the reset spot follows you through every corner',
    where: 'Test link + &resetdriven=1&resetfollow=1: Snotterton (the biggest), Brands Snatch, '
      + 'Moanaco - any track with a tight hairpin',
    try: 'Race a few laps taking hairpins tight, then RESET anywhere: you land a few metres back. '
      + 'Cut across the infield and RESET: back where you left the road.',
    wrong: 'A RESET that puts you far back (a corner or more), or onto the bit you cut to.',
  },
  {
    id: 'limiters',
    added: '2026-11-23',
    name: 'Speed limiters: the cars their makers limit stop at their real top speed',
    where: 'Test link + &limiters=1 (&em3=1 for the Em3): TEST MODE, a long straight',
    try: 'Flat out in the BMV Em3, Em135Aye, Volvoh V70 Arr or Focust ST: they top out at 250 '
      + 'km/h; the Teslur Model Why at 233. Other cars as before (the Lamburghini 327).',
    wrong: 'A limited car past its limit on the flat, a jolt at the limit, or an unlimited car '
      + 'held.',
  },
  {
    id: 'cooldown',
    added: '2026-11-23',
    name: 'The AI cool-down lap: a finished AI car cruises while you finish',
    where: 'Test link + &cooldown=1: a race VS AI you finish behind them (any circuit)',
    try: 'Finish behind the leaders: after their flag they slow to a cruise (~70 km/h) and stay '
      + 'out of your way; with &fuelstart=1 none runs dry after its flag.',
    wrong: 'A finished AI still racing flat out, stopping dead on the line, or getting in your '
      + 'way on your last lap.',
  },
  {
    id: 'beached',
    added: '2026-11-23',
    name: 'AI rework E: an AI car beached off the road is put back after ~4 s',
    where: 'Test link + &beached=1: a race VS AI at Moanaco (19 AI) or any tight circuit',
    try: 'Watch the first corners: a car that goes off and sits slow in the run-off is put back '
      + 'on the road in about 4 s, even with another car stuck beside it.',
    wrong: 'An AI sitting off the road for 10 s or more, or a car put back while it was getting '
      + 'going again on the road.',
  },
  {
    id: 'fuelstart',
    added: '2026-11-23',
    name: 'Fuel on wherever pit stops are; a race over 3 laps starts on half its fuel',
    where: 'Test link + &fuelstart=1: TEST MODE, a race with PIT STOPS on: 3 laps, then 4+ laps',
    try: 'A 3-lap race: the fuel lasts, no stop needed. Over 3 laps: the gauge shows, about half '
      + 'the race in the tank - one stop to refuel; the AI stop for fuel too, nobody runs dry.',
    wrong: 'No gauge on a 4+ lap pit race, a short race running dry, a car running dry before its '
      + 'stop, or the AI never stopping.',
  },
  {
    id: 'pitmouth',
    added: '2026-11-23',
    name: 'Pit lanes: every pit entrance and exit joins the track (no grass patch between)',
    where: 'Test link + &pitmouth=1&pitstops=1: a race over 3 laps at Le Manky, Moanaco, Spa, '
      + 'Dieatona, Sillystone National, Anglesleazy National (and any other pit venue)',
    try: 'Drive into the pit lane and back out at each: both mouths paved into the road, '
      + 'nothing across them, the AI using them too. Moanaco: the footbridge pillar off the lane.',
    wrong: 'Grass, a wall or a prop at a mouth, a car stuck or bumping at the join, or the AI '
      + 'missing the lane. (Cadwallop Club, Snotterton 100, Anglesleazy Club: no pit stops now.)',
  },
  {
    id: 'reachskip',
    added: '2026-11-23',
    name: 'Perf: the wall checks skipped while no wall is within a car\'s reach (no change meant)',
    where: 'Test link + &reachskip=1: a full F1 field at Moanaco (19 AI); any circuit with walls',
    try: 'Race as usual: nothing should look or drive differently; the game a little smoother '
      + 'with many cars. Crash into walls, posts, trees and stands: they stop you as before.',
    wrong: 'Any car (yours or the AI) passes through a wall, post or tree, or crashes differently.',
  },
  {
    id: 'debrisgrid',
    added: '2026-11-28',
    name: 'Perf: crash debris checks only the barriers near it (no change meant)',
    where: 'Test link + &debrisgrid=1 (with &reachskip=1 for the most): any circuit with tyre '
      + 'walls (Brands Snatch), a full field',
    try: 'Crash into a tyre wall or stack and knock lots of tyres loose: the hitch at the crash '
      + 'should be smaller; where the tyres go should not change.',
    wrong: 'Tyres or debris passing through a barrier, stand or tree, or bouncing differently.',
  },
  {
    id: 'shelsley',
    added: '2026-11-23',
    name: 'SHELSLEY SQUALLS: the English hill climb, 912 m and 103 m up, solo against the clock',
    where: 'Test link + &shelsley=1&climbshade=1: TEST MODE, HILL CLIMBS, Shelsley Squalls',
    try: 'Run it in a cheap car: the lefts, then brake for the S and power up the right.',
    wrong: 'Too wide or too narrow a lane, a tree on the road, no climb felt, or a stutter.',
  },
  {
    id: 'nitrousnook',
    added: '2026-11-22',
    name: 'NITROUS NOOK: the Nitro-style rallycross, its jump over the track, the bridge, banking',
    where: 'Test link + &nitrousnook=1: TEST MODE, RALLYCROSS, Nitrous Nook (VS AI)',
    try: 'Clear the jump over the track out of the hairpin; take the joker once; feel the banking.',
    wrong: 'A car hit from below in the air, the jump not clearable, a landing on the road '
      + 'under it.',
  },
  {
    id: 'crossovercross',
    added: '2026-11-22',
    name: 'CROSSOVER CROSS: the head-to-head swap-over outdoors, two lanes, one bridge',
    where: 'Test link + &crossovercross=1: TEST MODE, RALLYCROSS, Crossover Cross (VS AI)',
    try: 'Race the rival side by side: over the bridge, round the hairpins and the gravel S.',
    wrong: 'A car through a barrier or the bridge, the lanes too close, a stuck AI, dark at night.',
  },
  {
    id: 'dropblend',
    added: '2026-11-22',
    name: 'SPIKES PEAK: steep ground drawn with soft, wandering edges, nearby patches merged',
    where: 'Test link + &spikespeak=1&climbshade=1&dropblend=1: TEST MODE, HILL CLIMBS, '
      + 'Spikes Peak (add the drop looks below to compare)',
    try: 'Look at the steep ground and the drops: edges soft and uneven, patches running together.',
    wrong: 'Jagged stepped edges, a blur over the road, separate blocky patches, or a stutter.',
  },
  {
    id: 'dropdepth',
    added: '2026-11-22',
    name: 'SPIKES PEAK: drops darker and a little hazier the deeper below the road',
    where: 'Test link + &spikespeak=1&spikedrops=1&climbshade=1&dropdepth=1: TEST MODE, '
      + 'HILL CLIMBS, Spikes Peak',
    try: 'Look over the edge of the drops: a smooth fall into the dark, deeper is darker.',
    wrong: 'Distinct patches, a hard line, dark ground above the road, or a stutter.',
  },
  {
    id: 'droplip',
    added: '2026-11-22',
    name: 'SPIKES PEAK: a light rock rim where the ground breaks away, a dark band below',
    where: 'Test link + &spikespeak=1&spikedrops=1&climbshade=1&droplip=1: TEST MODE, '
      + 'HILL CLIMBS, Spikes Peak',
    try: 'Look along the drops: a thin pale edge, then dark just below it, as a cliff from above.',
    wrong: 'No rim, a thick or broken one, or a rim on flat ground or on the road.',
  },
  {
    id: 'dropstreaks',
    added: '2026-11-22',
    name: 'SPIKES PEAK: faint rock and scree streaks running down the steep falls',
    where: 'Test link + &spikespeak=1&spikedrops=1&climbshade=1&dropstreaks=1: TEST MODE, '
      + 'HILL CLIMBS, Spikes Peak',
    try: 'Look at the steep falls: faint streaks running downhill, away from the edge.',
    wrong: 'Streaks along the edge instead of down it, stripes on flat ground, or too strong.',
  },
  {
    id: 'dropposts',
    added: '2026-11-22',
    name: 'SPIKES PEAK: posts and boulders along the drop edges',
    where: 'Test link + &spikespeak=1&spikedrops=1&dropposts=1: TEST MODE, HILL CLIMBS, '
      + 'Spikes Peak',
    try: 'Drive past the drops: small posts on the verge, now and then a boulder.',
    wrong: 'Posts or boulders on the road, none at the drops, or too many to read.',
  },
  {
    id: 'fuel',
    added: '2026-11-22',
    name: 'Fuel (pit stops step 3): use, weight, REFUEL, the gauge, the AI refuelling',
    where: 'Test link + &fuel=1, PIT STOPS on: a GT (Porch 911 GT3 Arr) VS AI at Le Manky, 8+ laps '
      + '(only long races or long laps need fuel)',
    try: 'The FUEL gauge (portrait: right, under FPS; landscape: left, under the minimap) goes '
      + 'down; amber when you need a stop. Pit, pick REFUEL (TO THE END / FULL): the stop takes '
      + 'longer. The AI stop for fuel too. Run dry: the engine dies; RESET gives a splash, +15 s.',
    wrong: 'No gauge in a long race, a gauge in a short one, fuel never running out, the AI '
      + 'running dry, or the gauge over other HUD.',
  },
  {
    id: 'climbshade',
    added: '2026-11-22',
    name: 'SPIKES PEAK: the hill shading by steepness - no pale wash, no blocks on the road',
    where: 'Test link + &spikespeak=1&climbshade=1&spikeshadow=1: TEST MODE, HILL CLIMBS, '
      + 'Spikes Peak',
    try: 'Drive the hairpins: the road even, steep ground and drops darker, fading in softly.',
    wrong: 'Blocks or bands on the road, hard light outlines on the hillside, or a stutter.',
  },
  {
    id: 'hillnotape',
    added: '2026-11-22',
    name: 'SPIKES PEAK: no rally tape at its corners (a hill climb, not a stage)',
    where: 'Test link + &spikespeak=1&hillnotape=1: TEST MODE, HILL CLIMBS, Spikes Peak',
    try: 'Drive the corners: no red and white tape posts.',
    wrong: 'Tape still there, or tape missing on the rally stages.',
  },
  {
    id: 'hillclimbs',
    added: '2026-11-22',
    name: 'HILL CLIMBS: Spikes Peak in its own track type in TEST MODE',
    where: 'Test link + &spikespeak=1: TEST MODE, HILL CLIMBS',
    try: 'Find it under HILL CLIMBS (not RALLY STAGES or ALL TRACKS); solo or VS AI (staggered '
      + 'starts), one run up, no laps; your ghost from your best run up.',
    wrong: 'Spikes Peak still under RALLY STAGES or ALL TRACKS, a LAPS row, or no ghost.',
  },




  {
    id: 'spikespeak',
    added: '2026-11-22',
    name: 'SPIKES PEAK, the hill climb: the real 10 km road at half scale, climbing 718 m',
    where: 'Test link + &spikespeak=1: TEST MODE, RALLY STAGES (or ALL TRACKS), Spikes Peak, SOLO',
    try: 'Drive it start to summit: the road and its 23 hairpins, the climb, the time; tell us if '
      + 'it is too long.',
    wrong: 'A kink or a gap in the road, a hairpin you cannot get round, the ground stepping, the '
      + 'car floating or sinking, or a stutter as you drive.',
  },
  {
    id: 'spikeshort',
    added: '2026-11-22',
    name: 'SPIKES PEAK: the ~5 km course - sweepers, the switchbacks, the final climb',
    where: 'Test link + &spikespeak=1&spikeshort=1: TEST MODE, Spikes Peak',
    try: 'Drive start to summit: about half the time of the full road; two joining sweepers.',
    wrong: 'A kink or a step at a join, a join that feels made up, or still far too long.',
  },
  {
    id: 'spikedrops',
    added: '2026-11-22',
    name: 'SPIKES PEAK: the ground falls away past the verge on the outside of bends',
    where: 'Test link + &spikespeak=1&spikedrops=1: TEST MODE, Spikes Peak (first ~5 km)',
    try: 'Look over the outside of the bends: the ground drops ~25 m; run wide to feel it.',
    wrong: 'A cliff into another part of the road, a step in the ground, or the car stuck.',
  },
  {
    id: 'spikemarks',
    added: '2026-11-22',
    name: 'SPIKES PEAK: the two-way road centre line',
    where: 'Test link + &spikespeak=1&spikemarks=1: TEST MODE, Spikes Peak',
    try: 'Drive it: a dashed centre line all the way up.',
    wrong: 'No centre line, one that wanders off the middle, or dashes on the start only.',
  },
  {
    id: 'spikestones',
    added: '2026-11-22',
    name: 'SPIKES PEAK: small stones and bits scattered beside the road',
    where: 'Test link + &spikespeak=1&spikestones=1: TEST MODE, Spikes Peak',
    try: 'Look at the verges and hillside as you climb.',
    wrong: 'Stones on the road, a car stopped by a scenery stone, or a stutter.',
  },
  {
    id: 'spikerocks',
    added: '2026-11-22',
    name: 'SPIKES PEAK: movable stones on the edges and corner insides',
    where: 'Test link + &spikespeak=1&spikerocks=1: TEST MODE, Spikes Peak',
    try: 'Clip the stones on hairpin insides: pebbles skip, bigger ones barely shift; now and '
      + 'then a puncture (2 % a hit); a stone hit a few times gets driven over.',
    wrong: 'Big stones flying off, every hit a puncture or none ever, or a stutter near them.',
  },
  {
    id: 'spikescree',
    added: '2026-11-22',
    name: 'SPIKES PEAK: rock and scree on the steep ground',
    where: 'Test link + &spikespeak=1&spikescree=1: TEST MODE, Spikes Peak',
    try: 'Look at the slopes between the hairpin legs: grey scree on steep ground.',
    wrong: 'Scree everywhere or nowhere, or on flat ground.',
  },
  {
    id: 'spikeshadow',
    added: '2026-11-22',
    name: 'SPIKES PEAK: drop shadow below the road edge, darker valley floors',
    where: 'Test link + &spikespeak=1&spikeshadow=1: TEST MODE, Spikes Peak',
    try: 'Look over the edge where the ground falls away: darker the deeper, fading in smoothly.',
    wrong: 'No change, ground above the road darkened, a blocky staircase edge, or a stutter.',
  },
  {
    id: 'spikehaze',
    added: '2026-11-22',
    name: 'SPIKES PEAK: height haze - ground far below paler and bluer',
    where: 'Test link + &spikespeak=1&spikehaze=1: TEST MODE, Spikes Peak',
    try: 'Climb the switchbacks and look down at the road below: paler and bluer.',
    wrong: 'Haze on the road you are on, no change, or a stutter.',
  },

];
