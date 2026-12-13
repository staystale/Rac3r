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
    id: 'rigstart',
    added: '2026-12-13',
    name: 'Lorries with trailers no longer collide at the highway rolling start',
    where: 'Test link + &rigstart=1: Highway to Hull, VS AI, a towing Scanyah or Volvoh',
    try: 'Start the race: the field rolls off in two columns with each lorry and its trailer '
      + 'clear of the one behind (the grid is longer, the back rows start further back), no '
      + 'trailer comes off its pin, and the green comes at the same time as before.',
    wrong: 'Trailers touching the next lorry, a trailer torn off in the first seconds, a '
      + 'grid of plain cars looking different, any change on circuits or with the switch off.',
  },
  {
    id: 'rigfollow',
    added: '2026-12-13',
    name: 'An AI lorry put back brings its trailer, mended and loaded',
    where: 'Test link + &rigfollow=1: Highway to Hull, a towing Scanyah and AI (or any circuit)',
    try: 'Watch an AI lorry that is put back (stuck, rolled, too hurt): its trailer is lined up '
      + 'behind it at once, whole and with its full load, never left behind in the road or '
      + 'popping in from far away. A lorry that goes takes its trailer with it.',
    wrong: 'A put-back AI lorry with a wrecked or empty trailer, a trailer left standing where '
      + 'the cab was, a lorry drawn with no trailer after its put-back, any change with the '
      + 'switch off. (On the highway the field loses its trailers in the first seconds: a '
      + 'separate fault, still there.)',
  },
  {
    id: 'soundlevels',
    added: '2026-12-13',
    name: 'Louder chevron and pole hits; cones and other silent hits now sound',
    where: 'Test link + &soundlevels=1: any level with cones, chevrons or bins (rally, highway)',
    try: 'Hit a chevron board or a lamp post: a touch louder (+3.5 dB, level with a tyre thud). '
      + 'Hit a cone, a tape post, a bin, a sandbag or a box at 30 and 60 km/h: a tyre thud, '
      + 'softer the lighter the thing, louder the faster you hit it. A flag pole, a cactus, a '
      + 'tumbleweed, a skull, a trailer\'s load (pallets, crates, pipes, logs) and torn fence '
      + 'rails now sound too. A car sat still against a cone stays silent.',
    wrong: 'A chevron still too quiet or now too loud, a cone or bin still silent, a ticking '
      + 'beside a still car, a thud on every nudge, the engine or any other sound different, '
      + 'any change with the switch off.',
  },
  {
    id: 'nowhoosh',
    added: '2026-12-08',
    name: 'No whoosh lines over a rolling car',
    where: 'Any link: roll any car or lorry',
    try: 'Roll it: the body turns over as before (with its slight blur when it spins fast), '
      + 'with no pale lines drawn across it.',
    wrong: 'Any thin pale lines over a rolling car or truck.',
  },
  {
    id: 'turiniprops',
    added: '2026-12-13',
    name: 'Col de Turnip: no block, board or marshal stands on the road',
    where: 'Test link + &turiniprops=1: the rally stage Col de Turnip (Col de Turini)',
    try: 'Drive the whole stage and watch the hairpins: the white blocks, the sponsor boards '
      + 'and the marshals stand beside the road, never on it and never on the other leg of a '
      + 'hairpin. Some may be gone where they had no room; the rest looks as before.',
    wrong: 'A block, board or marshal on the tarmac (on either leg of a hairpin), one that '
      + 'floats inside a tree or a house, a hairpin left bare, the game behaving differently '
      + 'with the switch off.',
  },
  {
    id: 'turinigrade',
    added: '2026-12-13',
    name: 'Col de Turnip: the hills gentler by a dial',
    where: 'Test link + &turinigrade=0.5 (or 0.4): the rally stage Col de Turnip (Col de Turini), '
      + 'in snow',
    try: 'Drive up the snowy straights between the hairpins in a four-wheel-drive rally car, '
      + 'with and without studded tyres. The climb is 50 % (or 40 %) of the usual: still steep '
      + 'and hard, but the 4WD should make the top. The hairpins, the props, the start and the '
      + 'finish sit on the ground as before.',
    wrong: 'A hill you still cannot climb in a 4WD, a prop or the finish floating or sunk in '
      + 'the ground, a step or wall at a hairpin, the game behaving differently with the '
      + 'switch off.',
  },
  {
    id: 'oiltanker',
    added: '2026-12-13',
    name: 'Oil tanker, and the fuel tanker orange',
    where: 'Test link + &oiltanker=1: garage TRAILER row (Scanyah or Volvoh), or the highway',
    try: 'Pick TANKER · OIL: a purple band on a pale shell. Fuel is now orange, milk blue. '
      + 'Roll an oil tanker: its leak spills dark purple oil your car slides on. Other '
      + 'tractors in a race, and highway lorries, sometimes tow one.',
    wrong: 'A red-looking fuel band, a purple that clashes with the oil, no slide on the '
      + 'spill, the oil tanker missing or unlisted, any change with the switch off.',
  },
  {
    id: 'stubtuck',
    added: '2026-12-13',
    name: 'A torn wheel leaves no arms sticking out of the car',
    where: 'Test link + &stubtuck=1',
    try: 'Tear a wheel off a car (hit a wall hard, or roll it) and look at the corner, upright '
      + 'and rolled on its side or roof, on a hatchback, an SUV, a sports car and a van. The '
      + 'grey arms that stay are bent in and kept inside the body, a harder hit takes them '
      + 'further in. The wishbones, shafts and struts that come off are flung clear and '
      + 'tumble away, not left lying at the empty wheel.',
    wrong: 'Any grey arm, wishbone or rod still sticking out past the side or the tail of '
      + 'the car, a wishbone lying beside it still lined up with the empty hub, an arm that '
      + 'vanishes or looks cut flat, or anything different with the switch off.',
  },
];
