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
    id: 'classes2',
    added: '2026-11-29',
    name: 'Car classes by type and engine band: VS AI races only your class',
    where: 'Test link + &classes2=1: TEST MODE, any track, VS AI with AI cars = CLASS; the garage',
    try: 'Pick cars from different classes (a 1.2 hatch, a 2.0 hatch, a van, a rally car) and '
      + 'race VS AI; look at the CLASS line and the TYPE filter in the garage.',
    wrong: 'An AI car out of your class (a Polo racing a Type R, a truck racing a tractor), a '
      + 'class whose cars clearly differ in pace, or a label cut off.',
  },
  {
    id: 'pumah',
    added: '2026-11-29',
    name: 'Car batch 3: the Fjord Pumah S1600 (Ford Puma S1600), RALLY',
    where: 'Test link + &pumah=1: TEST MODE, pick it in RALLY / 2L; a stage, VS AI too',
    try: 'Drive a stage: the screaming 1.6 kit car (~200 km/h), front drive, a close six-speed; '
      + 'crash it - its own parts come off.',
    wrong: 'It looks like the Saxo or the 306 Maxi, is far quicker or slower than them, or loses '
      + 'wrong parts.',
  },
  {
    id: 'meggarn',
    added: '2026-11-29',
    name: 'Car batch 3: the Renolt Meggarn Maxi (Renault Megane Maxi), RALLY',
    where: 'Test link + &meggarn=1: TEST MODE, pick it in RALLY / 2L; a stage, VS AI too',
    try: 'Drive a stage: the 2.0 kit car (~285 hp, front drive), quicker than the 306 Maxi; crash '
      + 'it - its own parts come off.',
    wrong: 'It looks like the 306 Maxi or another car, is far quicker or slower, or loses '
      + 'wrong parts.',
  },
  {
    id: 'coupay',
    added: '2026-11-29',
    name: 'Car batch 3: the Hiyundai Coupay Kit (Hyundai Coupe Kit), RALLY',
    where: 'Test link + &coupay=1: TEST MODE, pick it in RALLY / 2L; a stage, VS AI too',
    try: 'Drive a stage: the long 2.0 kit car (~265 hp, front drive); crash it - its own parts '
      + 'come off.',
    wrong: 'It looks like another kit car, is far quicker or slower than the Megane, or loses '
      + 'wrong parts.',
  },
  {
    id: 'flabia',
    added: '2026-11-29',
    name: 'Car batch 3: the Skode Flabia R5 (Skoda Fabia R5), RALLY',
    where: 'Test link + &flabia=1: TEST MODE, pick it in RALLY / 2L+; a stage, VS AI too',
    try: 'Drive a stage: the modern four-wheel-drive turbo (~200 km/h, 0-100 ~4 s), its anti-lag; '
      + 'crash it - its own parts come off.',
    wrong: 'It looks like the Octayevia or another car, is far quicker or slower, slides like a '
      + 'front-drive car, or loses wrong parts.',
  },
  {
    id: 'delta',
    added: '2026-11-29',
    name: 'Car batch 3: the Lunchia Delta Intergrill (Lancia Delta Integrale, Group A)',
    where: 'Test link + &delta=1: TEST MODE, pick it in RALLY / 2L+; a stage, VS AI too',
    try: 'Drive a stage: the boxy four-wheel-drive turbo in Martini stripes, rear-biased; crash it '
      + '- its own parts come off.',
    wrong: 'It looks like another car, the stripes on its glass, is far quicker or slower than the '
      + 'Fabia, or loses wrong parts.',
  },
  {
    id: 'lunchia037',
    added: '2026-11-29',
    name: 'Car batch 3: the Lunchia 037 (Lancia 037 Rally), RALLY',
    where: 'Test link + &lunchia037=1: TEST MODE, pick it in RALLY / Group B; a stage, VS AI too',
    try: 'Drive a stage: the mid-engined supercharged rear-drive Group B car (~175 km/h on its '
      + 'close ratios), sideways on gravel; crash it - its own parts come off.',
    wrong: 'It looks like the Kwattro S1 or another car, is far quicker or slower, never slides, '
      + 'or loses wrong parts.',
  },
  {
    id: 'pitstuck',
    added: '2026-11-29',
    name: 'AI pit stops: not put back while turning into, standing in or leaving their box',
    where: 'Test link + &pitstuck=1: an F1 race VS AI at a venue with a pit lane (Brands Snatch, '
      + 'Moanaco, Sillystone, Dieatona, Snotterton), short and long races (a fuel stop), rain or '
      + 'dry',
    try: 'Watch the AI come in for their stops: each should cross into its own box, stand there '
      + 'for its menu and the work, wait for a clear lane and drive out, every time.',
    wrong: 'An AI vanishing from the pit lane or its box and reappearing on the track before the '
      + 'pit entrance, an AI coming in again lap after lap, or a car crashed or wedged in the pit '
      + 'lane that is never put back.',
  },
  {
    id: 'climbends',
    added: '2026-11-29',
    name: 'Hill climbs: the road runs on 1.5 km past the finish and behind the start',
    where: 'Test link + &climbends=1 (with &shelsley=1 for Shelsley): '
      + 'Shelsley Squalls, Prescot Free, Spikes Peak',
    try: 'Finish a run and drive on, or reverse from the start: the road keeps going, in the woods '
      + 'and on the hillside, as far as you would normally go.',
    wrong: 'The road ending where you can reach it, the timed run changed, bare ground or no woods '
      + 'along the ends, or a slower frame rate.',
  },





];
