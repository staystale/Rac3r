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
    id: 'pitfit',
    added: '2026-11-22',
    name: 'Pit stop layout: the menu fits a landscape screen; PIT LIMITER clear of the HUD; '
      + 'garage banners the right way up (Brands, Snotterton, Oulton Pork)',
    where: 'Test link + &pitfit=1: an F1 race VS AI with PIT STOPS on (Brands)',
    try: 'Landscape: stop in your box - every row, CONFIRM & GO and CANCEL on screen, no '
      + 'scrolling. Portrait: drive the pit lane - PIT LIMITER sits between the minimap and the '
      + 'right-hand panels, touching neither, and drops under the GO lights at the GO.',
    wrong: 'The menu needing a scroll in landscape, its text overlapping, or PIT LIMITER over the '
      + 'minimap or the FPS / lap panels.',
  },
  {
    id: 'pittyretemp',
    added: '2026-11-22',
    name: 'Fresh pit tyres start at 50 °C on all four (as off blankets)',
    where: 'Test link + &pitstops=1&pittyretemp=1: an F1 race VS AI with PIT STOPS on',
    try: 'Run a few laps (tyres hot), pit and fit new tyres: the tyre temperatures on the HUD '
      + 'read 50 °C on all four as you leave the box, then warm up again.',
    wrong: 'The old temperatures kept, a different number, or only some tyres reset.',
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
    id: 'queuefit',
    added: '2026-11-22',
    name: 'Generated rally stage: all five cars queued behind you at the start',
    where: 'Test link + &queuefit=1: TEST MODE, RALLY STAGES, the stage generator, VS AI 5 (1st)',
    try: 'Start first and look behind: five cars in the queue, each moving up and going on its '
      + 'own green.',
    wrong: 'A car missing from the queue, one parked off the road far away, or one stuck.',
  },
  {
    id: 'pitstops',
    added: '2026-11-22',
    name: 'Pit stops (your car): the pit lane, limiter, your box, the PIT STOP menu, GO',
    where: 'Test link + &pitstops=1: TEST MODE, an F1 car VS AI over 3+ laps at a circuit with '
      + 'a pit lane (Brands, Sillystone, Le Manky...); the setup PIT STOPS row',
    try: 'Follow the arrows into the pit lane (as a joker lap: the lap panel line PIT TO DO, '
      + 'PIT >>> near the entrance, IN PIT on the lane; the PIT LIMITER light, 60 km/h). Your box '
      + 'is the orange outline with the red lollipop (every box is painted; yours is also an '
      + 'orange dot on the minimap), flashing blue once you are parked in it. Stop in it, pick '
      + 'tyres / repair, CONFIRM & GO: held for the work, '
      + 'the lollipop turns green at GO, PIT TAKEN then PIT DONE. A RESET in the pit lane: back '
      + 'at its entrance. Skip the stop in a dry F1 race: +30 s NO PIT at the finish.',
    wrong: 'Your box hard to spot at speed, arrows pointing the wrong way, no menu in your box, '
      + 'the menu in the wrong box, the race stopping while it is open, the limiter off on the '
      + 'lane or on the track, or a reset leaving you in the pit lane.',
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
