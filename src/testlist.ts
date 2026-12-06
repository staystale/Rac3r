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
    id: 'crashlayers',
    added: '2026-12-06',
    name: 'Crash layers: a hit also plays the sound of what it hit (a lamp post, a car, a tree, '
      + 'a rail, a wooden fence, a smashing pallet), a window breaking, the crunch of a roll',
    where: 'Test link + &crashlayers=1: any race with a barrier, a lamp post, a tree, pallets, a '
      + 'wooden fence or a marshal box; a big crash; a roll',
    try: 'Hit an armco rail: the crash plus a short scrape-like clang. Hit a lamp post: a metal '
      + 'pole clang (two different ones, at random). A tree: a wooden crack. Another car: a '
      + 'crunch. Smash a pallet at speed: a wood smash even if the car hardly slows. A wooden '
      + 'fence: a knock, and a smash when it breaks. A marshal box: a smash when you go through '
      + 'it. A big hit that breaks a window: glass. Roll the car: a crunch each time the roof '
      + 'or a side meets the ground, not for tipping. A wall: nothing extra.',
    wrong: 'An extra sound on a wall or a tyre wall, the layer louder than the crash, a layer with '
      + 'no crash when the car really hit (it must play even when the car barely slows only for '
      + 'loose things), a crunch while the car just tips, the same sound every time, a click or '
      + 'a late start.',
  },
  {
    id: 'tyreliquid',
    added: '2026-12-06',
    name: 'Tyre and liquid sounds: blow-out, puncture, slow puncture, oil spill, radiator, leaks',
    where: 'Test link + &tyreliquid=1: a car with upgrades / faults on (slow punctures, leaks), a '
      + 'hard crash into a wall, a stinger or a big hit for a tyre; AI cars crashing near you',
    try: 'A tyre bursting from heat or a stinger: a short bang-and-hiss, flat in half a second. '
      + 'A hard hit that punctures a tyre: an air blast and a short hiss. A slow puncture '
      + '(debris, nails, a fault): a quiet blast, then a quiet hiss while the tyre has air, '
      + 'fading as it empties. A hard crash that spills oil: a splash a moment after the hit. '
      + 'A front hit that cracks the radiator: a steam burst, then a quiet trickle while it '
      + 'leaks (louder for a faster leak); a cracked sump: the same trickle, quieter. Other '
      + 'cars: the same, softer with distance (as their crashes). Nothing when no oil lands '
      + 'or no leak runs.',
    wrong: 'A sound with nothing leaking, a loop that carries on after the leak is mended '
      + '(RESET) or the tyre / radiator is empty, too loud or too quiet, a click at a loop, more '
      + 'than two hisses at once, no sound at all.',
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
    id: 'sounddist',
    added: '2026-12-06',
    name: 'One distance law for the sounds: louder sounds travel further (siren, crashes and '
      + 'scrapes of other cars, the crowd)',
    where: 'Test link + &sounddist=1 (&siren=1 to hear the siren); a race '
      + 'with AI, or the highway with police',
    try: 'A heavy crash by another car carries far (a few hundred metres), a light tap only a '
      + 'few; the siren fades with distance and gets duller; a rally crowd is full close in and '
      + 'gone by 40 m. Compare with the link without &sounddist=1.',
    wrong: 'A far crash as loud as a near one, a sound that cuts off with a click, a light tap '
      + 'heard across the track, a sound lost too near.',
  },
  {
    id: 'aiengines',
    added: '2026-12-06',
    name: 'Engines of other cars: heard by distance, hard on the throttle, pitch changing as they '
      + 'pass',
    where: 'Test link + &aiengines=1 (&sounddist=1 for the new distance law elsewhere); a race '
      + 'with AI on the grid, or the highway',
    try: 'On the grid the cars around you idle. Let a car overtake you and pass one: its pitch '
      + 'rises as it comes and drops once it has gone. A car accelerating hard sounds fuller and '
      + 'rises in revs, then thins on a lift. Cars far off are silent (65 m); a parked car by the '
      + 'road idles quietly as you pass.',
    wrong: 'No sound, an engine cutting in or out with a click, a pitch that jumps at the pass, '
      + 'engines too loud over yours, a stutter or crackle on a crowded start.',
  },
  {
    id: 'wheels',
    added: '2026-12-06',
    name: 'Both sides of every car: the tyres stick out the same on the left and the right',
    where: 'Any race, any car, zoomed in',
    try: 'Look at your car and others from every angle: the tyres on the right of the car sit as '
      + 'far out as those on its left.',
    wrong: 'Tyres further out on one side, a wheel off its arm or shaft, a gap between them.',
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
