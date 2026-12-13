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
      + 'behind it at once, whole and with its full load, and the old one is gone from the road. '
      + 'An AI lorry whose trailer comes off (a crash, a roll) drives on without it for about '
      + '6 s, then is put back with a new one, like any stuck AI. Your own lorry is never put '
      + 'back by this.',
    wrong: 'An old trailer left lying where the AI lorry was put back, a lorry racing on without '
      + 'its trailer for longer than about 6 s, a put-back lorry with a wrecked or empty trailer, '
      + 'your own trailer taken or reset, any change with the switch off.',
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
