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
    where: 'Test link + &shelsley=1&climbcurves=1&shelsleywoods=1: HILL CLIMBS, Shelsley Squalls',
    try: 'Look out from the start and the finish, and off the road into the woods; watch the fps.',
    wrong: 'Bare grass past the trees, the road ending in view, a tree on the road, or a stutter.',
  },
  {
    id: 'climbcurves',
    added: '2026-11-23',
    name: 'HILL CLIMBS: the road through the corners fitted as smooth curves, not segments',
    where: 'Test link + &climbcurves=1 (with &spikespeak=1 and &shelsley=1): HILL CLIMBS',
    try: 'Drive both hills and look at the road edges round the corners and the hairpins.',
    wrong: 'Straight bits and kinks round a corner, a notch inside a hairpin, the road moved.',
  },
  {
    id: 'stonesolid',
    added: '2026-11-23',
    name: 'SPIKES PEAK: the stones beside the road solid again (and the boulders by the drops)',
    where: 'Test link + &spikespeak=1&spikestones=1&stonesolid=1: HILL CLIMBS, Spikes Peak',
    try: 'Drive into the stones off the road, small and big; then the loose stones on the road.',
    wrong: 'Driving through a stone, a stone that stops you dead where none shows, or a stutter.',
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
    id: 'truenoh',
    added: '2026-11-23',
    name: 'Car batch 2: the Toyoter Truenoh AE86 (Toyota Sprinter Trueno GT-Apex), ROAD / Sports',
    where: 'Test link + &truenoh=1: TEST MODE, pick it in ROAD / Sports',
    try: 'Drive it: a light, revvy rear-drive liftback (~200 km/h, 0-100 ~8.5 s) that slides '
      + 'easily; crash it - its own parts come off. At its real share it all but never shows in '
      + 'the traffic (~1 vehicle in 4 million).',
    wrong: 'It looks like the Corolla BTCC or another car, is far quicker or slower, snaps round, '
      + 'or loses wrong parts.',
  },
  {
    id: 'civvicr',
    added: '2026-11-23',
    name: 'Car batch 2: the Honder Civvic Type Arr (Honda Civic Type R FK8), ROAD / Hatch',
    where: 'Test link + &civvicr=1: TEST MODE, pick it in ROAD / Hatch; the highway (traffic)',
    try: 'Drive it: a front-drive turbo hot hatch (272 km/h, 0-100 ~5.8 s) - the road car the '
      + 'BTCC Civvic is built from; crash it - its own parts come off. Rare (~1 vehicle in 2,500).',
    wrong: 'It looks like the BTCC car or another car, is far quicker or slower, loses wrong '
      + 'parts, or never shows up in long traffic runs.',
  },
  {
    id: 'lanced',
    added: '2026-11-23',
    name: 'Car batch 2: the Mitsubushy Lanced Evo VI (Lancer Evolution VI GSR), ROAD / Saloon',
    where: 'Test link + &lanced=1: TEST MODE, pick it in ROAD / Saloon; the highway (traffic)',
    try: 'Drive it: a four-wheel-drive turbo saloon (0-100 ~4.9 s), hooked up out of corners; '
      + 'crash it - its own parts come off. Very rare in traffic (~1 vehicle in 6,700).',
    wrong: 'It looks like the Subaroo WRZ or another car, is far quicker or slower, loses wrong '
      + 'parts, or never shows up in long traffic runs.',
  },
  {
    id: 'em3',
    added: '2026-11-23',
    name: 'Car batch 2: the BMV Em3 (BMW M3 E46 coupe), ROAD / Sports',
    where: 'Test link + &em3=1: TEST MODE, pick it in ROAD / Sports; the highway (traffic)',
    try: 'Drive it: a rear-drive straight-six coupe that revs to 8,000 (0-100 ~5.2 s; no limiter, '
      + 'so past 250); crash it - its own parts come off. Rare in traffic (~1 vehicle in 1,500).',
    wrong: 'It looks like the 3 Serious or another car, is far quicker or slower, loses wrong '
      + 'parts, or never shows up in the traffic.',
  },
  {
    id: 'mxfiver',
    added: '2026-11-23',
    name: 'Car batch 2: the Madza MX-Fiver (Mazda MX-5 NA 1.6), ROAD / Sports',
    where: 'Test link + &mxfiver=1: TEST MODE, pick it in ROAD / Sports; the highway (traffic)',
    try: 'Drive it: a light, revvy rear-drive roadster (185 km/h, 0-100 ~8.7 s) that slides '
      + 'gently; crash it - its own parts come off. Rare in the traffic (~1 vehicle in 530).',
    wrong: 'It looks like another car, is far quicker or slower, snaps round, loses wrong parts, '
      + 'or never shows up in the traffic.',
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
    id: 'turbolag',
    added: '2026-11-23',
    name: 'Turbo lag: the turbo cars pull late after you open the throttle (diesels the most)',
    where: 'Test link + &turbolag=1: TEST MODE, any circuit; the Golf GTEye, a Transfit, the '
      + 'Ordi A4 or Cashcow (diesels), the Ordi Kwattro S1 (Group B: big lag, its anti-lag)',
    try: 'Cruise part throttle, then floor it: the push builds over about 0.3-0.8 s (the S1 '
      + '1.5 s). Lift and back on: a small dip. Top speeds the same; non-turbo cars unchanged.',
    wrong: 'A car feels flat for seconds, stalls on a launch, a non-turbo car lags, or a top speed '
      + 'drops.',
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
    id: 'tunneltop',
    added: '2026-11-23',
    name: 'At night, no dark band across a road over a tunnel or a crossover',
    where: 'Test link + &tunneltop=1: TEST MODE, START HOUR at night - Snoozuka, a stadium '
      + 'crossover (Birds Mess), Brands Snatch, Dongington',
    try: 'Drive over the crossover and over the access tunnels at night, then through under them.',
    wrong: 'A dark band across the road on top, your lights gone on it, or light through the top.',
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
    id: 'sprintah',
    added: '2026-11-23',
    name: 'Car batch 1: the Mershady Sprintah (Mercedes Sprinter W906 313 CDI), ROAD / Van',
    where: 'Test link + &sprintah=1: TEST MODE, pick it in ROAD / Van; the highway (traffic)',
    try: 'Drive it: a tall, heavy rear-drive van (~147 km/h, slow off the line); crash it - its '
      + 'own parts come off (cab doors, the sliding door, the twin rear doors). In the traffic '
      + 'among the vans (~1 vehicle in 110).',
    wrong: 'It looks like a Transfit or another car, is far quicker or slower, loses wrong parts, '
      + 'or never shows up in the traffic.',
  },
  {
    id: 'octayevia',
    added: '2026-11-23',
    name: 'Car batch 1: the Skode Octayevia (Skoda Octavia Mk3 Estate 1.6 TDI), ROAD / Estate',
    where: 'Test link + &octayevia=1: TEST MODE, pick it in ROAD / Estate; the highway (traffic)',
    try: 'Drive it: a long diesel estate, torquey from low revs (194 km/h, 0-100 ~11 s); crash it '
      + '- its own parts come off. In the traffic now and then (~1 vehicle in 190).',
    wrong: 'It looks like another car, is far quicker or slower, loses wrong parts, or never shows '
      + 'up in the traffic.',
  },
  {
    id: 'sportsage',
    added: '2026-11-23',
    name: 'Car batch 1: the Kiya Sportsage (Kia Sportage QL 1.6 GDi), ROAD / SUV',
    where: 'Test link + &sportsage=1: TEST MODE, pick it in ROAD / SUV; the highway (traffic)',
    try: 'Drive it: a petrol SUV, revvy, tall (182 km/h, 0-100 ~11.5 s); crash it - its own parts '
      + 'come off. In the traffic now and then (~1 vehicle in 100).',
    wrong: 'It looks like another car, is far quicker or slower, loses wrong parts, or never shows '
      + 'up in the traffic.',
  },
  {
    id: 'pugoat106',
    added: '2026-11-23',
    name: 'Car batch 1: the Pugoat 106 (Peugeot 106 phase 2 1.1), ROAD / Hatch',
    where: 'Test link + &pugoat106=1: TEST MODE, pick it in ROAD / Hatch; the highway (traffic)',
    try: 'Drive it: a tiny light 60 PS three-door (165 km/h, 0-100 ~15 s); crash it - its own '
      + 'parts come off. In the traffic it is rare (~1 vehicle in 12,000), rarer than the Saxo.',
    wrong: 'It looks like another car, is far quicker or slower, or loses wrong parts.',
  },
  {
    id: 'yawris',
    added: '2026-11-23',
    name: 'Car batch 1: the Toyoter Yawris (Toyota Yaris Mk2 1.0 VVT-i), ROAD / Hatch',
    where: 'Test link + &yawris=1: TEST MODE, pick it in ROAD / Hatch; the highway (traffic)',
    try: 'Drive it: a slow, tall 69 PS three-cylinder (155 km/h, 0-100 ~16 s); crash it - its '
      + 'own parts come off. In the traffic now and then (~1 vehicle in 70).',
    wrong: 'It looks like another car, is far quicker or slower, loses wrong parts, or never shows '
      + 'up in the traffic.',
  },
  {
    id: 'cashcow',
    added: '2026-11-23',
    name: 'Car batch 1: the Nissun Cashcow (Nissan Qashqai J11 1.5 dCi), ROAD / SUV',
    where: 'Test link + &cashcow=1: TEST MODE, pick it in ROAD / SUV; the highway (traffic)',
    try: 'Drive it: a diesel crossover, tall and torquey (182 km/h, 0-100 ~12 s), leaning more '
      + 'than the hatches; crash it - its own parts come off. Common in the traffic'
      + ' (~1 vehicle in 61).',
    wrong: 'It looks like another car, is far quicker or slower, loses wrong parts, or never shows '
      + 'up in the traffic.',
  },
  {
    id: 'ashtray',
    added: '2026-11-23',
    name: 'Car batch 1: the Vaxhaul Ashtray (Vauxhall Astra J 1.6), ROAD / Hatch',
    where: 'Test link + &ashtray=1: TEST MODE, pick it in ROAD / Hatch; the highway (traffic)',
    try: 'Drive it: a family hatch, 115 PS (188 km/h, 0-100 ~12 s); crash it - its own parts '
      + 'come off. On the highway Ashtrays show in the traffic (~1 vehicle in 75).',
    wrong: 'It looks like another car, is far quicker or slower, loses wrong parts, or never shows '
      + 'up in the traffic.',
  },
  {
    id: 'pollo',
    added: '2026-11-22',
    name: 'Car batch 1: the Folksvagon Pollo (Volkswagen Polo Mk5 6R 1.2), ROAD / Hatch',
    where: 'Test link + &pollo=1: TEST MODE, pick it in ROAD / Hatch; the highway (traffic)',
    try: 'Drive it: a very slow 60 PS three-cylinder hatch (157 km/h, 0-100 ~16 s); crash it - '
      + 'its own parts come off. On the highway Pollos show in the traffic (~1 vehicle in 62).',
    wrong: 'It looks like another car, is far quicker or slower, loses wrong parts, or never shows '
      + 'up in the traffic.',
  },
  {
    id: 'coarsa',
    added: '2026-11-22',
    name: 'Car batch 1: the Vaxhaul Coarsa (Vauxhall Corsa C 1.2 16V), ROAD / Hatch',
    where: 'Test link + &coarsa=1: TEST MODE, pick it in ROAD / Hatch; the highway (traffic)',
    try: 'Drive it: a slow everyday 75 PS hatch (~171 km/h, 0-100 ~12 s); crash it - its own '
      + 'parts come off. On the highway Coarsas are common in the traffic (~1 vehicle in 47).',
    wrong: 'It looks like another car, is far quicker or slower, loses wrong parts, or never shows '
      + 'up in the traffic.',
  },
  {
    id: 'fiester7',
    added: '2026-11-22',
    name: 'Car batch 1: the Fjord Fiester (Ford Fiesta Mk7 1.25), ROAD / Hatch',
    where: 'Test link + &fiester7=1: TEST MODE, pick it in ROAD / Hatch; the highway (traffic)',
    try: 'Drive it: a slow everyday 82 PS hatch (168 km/h, 0-100 ~13 s); crash it - its own '
      + 'parts come off. On the highway Fiesters are common in the traffic (~1 vehicle in 32).',
    wrong: 'It looks like another car, is far quicker or slower, loses wrong parts, or never shows '
      + 'up in the traffic.',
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
    where: 'Test link + &spikespeak=1&spikeshort=1&spikesmooth=1: TEST MODE, Spikes Peak',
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
    id: 'spikesmooth',
    added: '2026-11-22',
    name: 'SPIKES PEAK: the road as true curves, hairpins too',
    where: 'Test link + &spikespeak=1&spikesmooth=1: TEST MODE, Spikes Peak',
    try: 'Drive the hairpins: the road edges and lines curve smoothly.',
    wrong: 'Corners still made of straight pieces (hexagonal), a kink or a step in the road.',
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
