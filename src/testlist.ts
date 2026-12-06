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
    id: 'hylux',
    added: '2026-12-06',
    name: 'Car batch 7: the Toyoter Hylux 2.8 D-4D (Toyota Hilux, a 4x4 diesel pickup)',
    where: 'Test link + &hylux=1: pick it in the garage '
      + '(ROAD / SUV over 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'rrclassic',
    added: '2026-12-06',
    name: 'Car batch 7: the Strange Rover Classic V8 (Range Rover Classic)',
    where: 'Test link + &rrclassic=1: pick it in the garage '
      + '(ROAD / SUV over 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'discoverer',
    added: '2026-12-06',
    name: 'Car batch 7: the Lend Rover Discoverer 300Tdi (Land Rover Discovery 1)',
    where: 'Test link + &discoverer=1: pick it in the garage '
      + '(OFF-ROAD / 4x4); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'patroll',
    added: '2026-12-06',
    name: 'Car batch 7: the Nissun Patroll Y61 (Nissan Patrol GR 4.8)',
    where: 'Test link + &patroll=1: pick it in the garage '
      + '(ROAD / SUV over 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'p405',
    added: '2026-12-06',
    name: 'Car batch 7: the Pugoat 405 Mi16 (Peugeot 405 Mi16)',
    where: 'Test link + &p405=1: pick it in the garage '
      + '(ROAD / Saloon 1.7-1.9 L, a class of one); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'zx16v',
    added: '2026-12-06',
    name: 'Car batch 7: the Citrone Zee-Ex 16V (Citroen ZX 16V)',
    where: 'Test link + &zx16v=1: pick it in the garage '
      + '(ROAD / Hatch 2.0 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'countryman',
    added: '2026-12-06',
    name: 'Car batch 7: the Minnie Countryman Cooped S ALL4 (Mini Countryman)',
    where: 'Test link + &countryman=1: pick it in the garage '
      + '(ROAD / SUV 1.5-1.6 L); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'kamass',
    added: '2026-12-06',
    name: 'Car batch 7: the Kamass 4326 (KamAZ-4326 4x4 truck)',
    where: 'Test link + &kamass=1: pick it in the garage '
      + '(ROAD / Truck); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'unimug',
    added: '2026-12-06',
    name: 'Car batch 7: the Mershady Unimug U1300 L (Mercedes Unimog)',
    where: 'Test link + &unimug=1: pick it in the garage '
      + '(ROAD / Truck); a race in its class',
    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '
      + 'and sound against the real vehicle; a crash for its parts.',
    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '
      + 'missing or wrong in a crash, a wrong size beside other cars.',
  },
  {
    id: 'menusound',
    added: '2026-12-06',
    name: 'Sound in the menu race: the car behind the menu has its engine, road sounds, '
      + 'crashes and rain, quieter than a race',
    where: 'Open the game to the main menu, then tap anywhere once',
    try: 'After your first tap in the menu the race behind it has sound: the engine of the car the '
      + 'camera follows, tyres, a crash if one happens, rain on a wet track. It is clearly quieter '
      + 'than in a race. Start a race: it comes up to full level with no click. Go back to the '
      + 'menu: it goes quiet again. The SOUND screen volume and MUTE still work.',
    wrong: 'Silence after a tap, sound before any tap (impossible on a phone), a click or a stuck '
      + 'engine when switching, the stadium start cheer in the menu, a menu race as loud as a '
      + 'race.',
  },
  {
    id: 'aiupgrades',
    added: '2026-12-02',
    name: 'The AI vary their upgrades only in an event with a spec: none yet, so all stock',
    where: 'Test link + &aiupgrades=1&upgradelooks=1: TEST MODE > a track > VS AI',
    try: 'Race VS AI: every AI car is at its stock (no upgraded parts on them, the pace as '
      + 'without the switch), and the setup has no AI UPGRADES row.',
    wrong: 'An AI car with upgraded parts or a different pace, or an AI UPGRADES row in the '
      + 'setup.',
  },

];
