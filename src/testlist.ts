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
    id: 'finishest',
    added: '2026-12-13',
    name: 'A car still running when the race ends finishes by its own pace',
    where: 'Test link + &finishest=1; an RX race (Slidden Hill), a circuit and a rally stage '
      + 'with AI; finish and let the race end while some cars are still out (the "~" rows)',
    try: 'Read the "~" times in the results. They should match what those cars would really '
      + 'do: a car on a slow lap gets a slower time than a quick one, and an RX car that has '
      + 'not taken its joker pays the joker lane\'s real extra length, not a flat 5 s.',
    wrong: 'A "~" order that a longer race would not give; a car that clearly was faster '
      + 'classified behind a slower one; an estimate wildly off its real finish.',
  },
  {
    id: 'hissmatch',
    added: '2026-12-13',
    name: 'All the tyre hisses at the same volume',
    where: 'Test link + &hissmatch=1; hit a wall hard (puncture), or hit a bush or debris '
      + '(slow leak)',
    try: 'After the blast of a puncture, a slow puncture or a blow-out, and while a tyre '
      + 'leaks slowly, the hiss should be easy to hear and equally loud in all four.',
    wrong: 'One hiss clearly louder or quieter than the others; the hiss too loud or still '
      + 'inaudible; the blast itself changed.',
  },
  {
    id: 'trailwheels',
    added: '2026-12-13',
    name: 'The trailer wheels grip, wear and mark like car wheels',
    where: 'Test link + &trailwheels=1; the Scanyah with any trailer, on snow, grass and tarmac',
    try: 'Drive the rig over snow and look behind the trailer: tracks under its six wheels. '
      + 'Brake with one side on grass or ice. Whip it round a bend on tarmac.',
    wrong: 'Tracks beside the wheels, not under them; no marks; a trailer that grips the same '
      + 'on grass as tarmac; snow behind the rig still loose after it has passed.',
  },
  {
    id: 'leakclick',
    added: '2026-12-13',
    name: 'No endless clicking after a tanker tips over',
    where: 'Test link + &leakclick=1; the Scanyah with a fuel tanker; roll it over and wait',
    try: 'Tip the rig and let the fuel run out. After the liquid ends it should go quiet, '
      + 'no repeating clicks or ticks while the wreck lies still.',
    wrong: 'Clicks repeating every fraction of a second after the leak; a part sound missing '
      + 'while the cab is still rolling over debris; the liquid sound changed.',
  },
  {
    id: 'pinsnap',
    added: '2026-12-12',
    name: 'A lorry that rolls hard throws its trailer and load',
    where: 'Add &pinsnap=1 to the link; the Scanyah or Volvoh with a '
      + 'loaded trailer; roll the cab fast (hit a wall or a ramp at speed)',
    try: 'The trailer goes over with its load spilling, not stood up again behind the cab. '
      + 'Reset (R) still puts the trailer back behind the cab, upright, with a full load.',
    wrong: 'A trailer that stands up straight after the cab rolls; a trailer left behind or '
      + 'crooked after a reset; a trailer jumping when the cab is pushed by a barrier.',
  },
  {
    id: 'b12traffic',
    added: '2026-12-12',
    name: 'Highway traffic: the Fyat Nova 500 F and the Renolt Four',
    where: 'Add &b12traffic=1 to the link; a highway level (motorway) with traffic on',
    try: 'Drive a few minutes. Now and then a tiny old Fyat Nova 500 F or a Renolt Four joins '
      + 'the traffic among the ordinary cars; they are rare (about 1 car in 137,000 and 1 in '
      + '135,000), so a long run may show none. Everything else looks as before.',
    wrong: 'Either car driving oddly (sliding, spinning, stopping in the lane) or drawn wrong; '
      + 'many of them at once; the traffic thinner or busier than usual.',
  },

  {
    id: 'feltgrip',
    added: '2026-12-12',
    name: 'AI racers slow less for patches of snow and ice',
    where: 'Test link + &feltgrip=1: a snowy race (weather SNOW) on a circuit with AI, and a '
      + 'race where snow or ice lies across the road in patches',
    try: 'Watch the AI cars come to a patch of snow or ice on the road: a short patch they drive '
      + 'straight over; a long one (60 m and more) they ease off a little for and keep their '
      + 'speed into. They should never brake hard or crawl in front of a patch, and slide a '
      + 'little on it like you do. In a corner with ice on it they still slow for the corner.',
    wrong: 'An AI car that brakes hard or crawls before a patch of snow or ice; a car that '
      + 'flies off the road at a patch it should have slowed for; cars that slow down on dry '
      + 'tarmac with no patch; a snowy race where the AI is now much faster or slower than '
      + 'before.',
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
    id: 'loosesolid',
    added: '2026-12-12',
    name: 'A loose container is a heavy 12 m box: a car cannot drive through it or spin it',
    where: 'Test link + &loosesolid=1: the Scanyah with the flatbed '
      + 'and its container, on the motorway',
    try: 'Roll the flatbed (hit a wall at speed or tip it) so the container comes off and '
      + 'lies on the road, then drive into it at 30 and at 50 km/h, and look at the rolled '
      + 'trailer next to it: the container is a solid box along its whole length, a car '
      + 'stops against it and barely moves it, and it does not spin, and nothing lies under '
      + 'the trailer lying on its side. A car hitting the container at 30 and 50 km/h now stops '
      + 'dead against it (it bounces back a little: about 1.5 m/s at 50 km/h, was 8) - a car '
      + 'into a steel box crumples, it does not bounce like a ball.',
    wrong: 'A car that drives through the ends of the container, a container that spins or '
      + 'slides like a light box, a car that springs back off it like a rubber ball, one that '
      + 'lies across a rolled trailer, the game behaving differently with the switch off.',
  },
  {
    id: 'rollwall',
    added: '2026-12-13',
    name: 'A trailer on its side is as wide as it is drawn: no invisible wall beside it',
    where: 'Test link + &rollwall=1: any trailer (the box, the flatbeds, the tanker, the timber '
      + 'and military trailers, the car transporter, the curtainsider), on a road with another car',
    try: 'Roll the trailer so it lies on its side, then drive another car slowly up to it from '
      + 'each side: the car stops right at the drawn edge of the trailer, wheels and load '
      + 'included, whether it is a thin bare flatbed deck or a tall box. It is the same when '
      + 'it is part-way over: the wall follows the picture. A car can drive past close to a '
      + 'bare deck where nothing is drawn.',
    wrong: 'A car stopped in the air beside a thin rolled trailer, a car that drives into the '
      + 'drawn body of a rolled box or tanker, a gap or overlap against the picture, the game '
      + 'behaving differently with the switch off.',
  },
  {
    id: 'stubkink',
    added: '2026-12-12',
    name: 'The arms a torn wheel leaves are bent, and thrown arms are never straight',
    where: 'Test link + &stubkink=1: hit a car hard (a lorry into traffic, or a wall) until a '
      + 'wheel tears off; a van, a bus and the lorry too',
    try: 'Look at the corner of the torn wheel, upright and after a roll: the arm stubs left on '
      + 'the car are kinked in the middle, on a heavy vehicle as much as on a hatch. The arms, '
      + 'shafts and rods thrown off lie bent too, even from a light tear.',
    wrong: 'A stub that sticks out dead straight, a kink that vanishes on a bus or lorry, a '
      + 'thrown arm that is straight, the game behaving differently with the switch off.',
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
];
