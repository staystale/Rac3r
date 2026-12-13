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
    id: 'turinirework',
    added: '2026-12-13',
    name: 'Col de Turnip in two stages, the loops opened out',
    where: 'Test link + &turinirework=1: the rally list shows Col de Turnip 1: Moo-linet and '
      + 'Col de Turnip 2: Hairpin Hullabaloo instead of the one Col de Turnip',
    try: 'Drive both stages in a four-wheel-drive rally car, in snow. The corkscrew and the '
      + 'curls are now clean hairpins (a zig-zag right, left, right, left; one more '
      + 'right-hand hairpin where the old road turned left three times), the legs of a hairpin '
      + 'stay clearly apart, the rest of the road is where it was. The hills are gentler '
      + '(0.35 of the old climb). Blocks, boards, marshals and crowds stand beside the road, '
      + 'never on either leg of a hairpin; a crowd may be shorter than before. Stage 1 ends '
      + 'on a straight with a finish and a stop zone, stage 2 starts there.',
    wrong: 'A leg you can cut across onto another with no penalty, a prop or crowd on the '
      + 'tarmac or across a hairpin, an AI car stopped dead at a hairpin or a prop, a '
      + 'hill still impossible in the 4WD, a step at the cut, the old Col de Turnip changed '
      + 'with the switch off.',
  },
  {
    id: 'stubtuck',
    added: '2026-12-13',
    name: 'A torn wheel leaves no arms sticking out of the car',
    where: 'Test link + &stubtuck=1',
    try: 'Tear a wheel off a car (hit a wall hard, or roll it) and look at the corner, upright '
      + 'and rolled on its side or roof, on a hatchback, an SUV, a sports car and a van. Then '
      + 'the same with a LORRY (a Scanyah or Volvoh with a trailer, or the Kamass) hit hard '
      + 'on one side so the side is crushed in, and with its TRAILER: every axle, the cab and '
      + 'the trailer. The grey arms, the bent frame rail and the strut that stay are bent in '
      + 'and kept inside the body (even a crushed side), a harder hit takes them further in. '
      + 'The wishbones, shafts and struts that come off are flung clear and tumble away, not '
      + 'left lying at the empty wheel.',
    wrong: 'Any grey arm, wishbone, rod, bent rail or small ">" shape still sticking out past '
      + 'the side or the tail of the car, the lorry or its trailer (at any axle, or at the '
      + 'trailer\'s nose where it has no wheel), a wishbone lying beside it still lined up with '
      + 'the empty hub, an arm that vanishes or looks cut flat, or anything different with the '
      + 'switch off.',
  },
  {
    id: 'airework',
    added: '2026-12-13',
    name: 'AI drivers: fewer off-road trips and pile-ups',
    where: 'Test link + &airework=1 (a circuit race, Pembreezy and the oval Naffcar first)',
    try: 'Race a few laps with the AI on Realish. The pack brakes earlier for a bend that '
      + 'is already tight, and a car at the road edge comes back at once. They still touch, '
      + 'spin and run wide now and then, weak or aggressive drivers most.',
    wrong: 'A car that leaves the road at the same bend every lap, a pack that slows to a '
      + 'crawl for corners, no contact or mistakes at all, or any change with the switch off.',
  },
];
