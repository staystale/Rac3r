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
    id: 'armsgone',
    added: '2026-12-06',
    name: 'A torn-off wheel leaves only the suspension not thrown; the rail bends in a big tear',
    where: 'Test link + &armsgone=1: crash a closed car hard into a wall until a wheel tears off '
      + '(a closed road car, an SUV; look at the corner, and a roll to see the underside)',
    try: 'A wheel torn off by a small hit: the rail and the snapped arms stay as before. A hard '
      + 'hit that also throws the wishbone, the drive shaft, the track rod: those are not drawn '
      + 'at all, only the frame rail (and what stayed); the harder the hit, the more the rail '
      + 'bends (nothing under half strength, a visible kink at full).',
    wrong: 'A thrown arm or shaft still drawn, the top view and the underside disagreeing, a rail '
      + 'that bends on a small hit, a corner that changes shape every frame.',
  },
  {
    id: 'rimdrag',
    added: '2026-12-06',
    name: 'Rim and stub-axle sounds: a rim rolling, locked or sliding, a torn-off wheel '
      + 'dragging',
    where: 'Test link + &rimdrag=1: puncture a tyre and drive on until it is on the rim; crash '
      + 'until a wheel comes off; try tarmac, gravel and ice',
    try: 'On the rim at 30, 60 and 90 km/h: a metal grind that speeds up with you; brake hard on '
      + 'the rim: a harsher scrape. With a wheel off: a lower, heavier grind. On gravel or grass '
      + 'it is duller and quieter; on ice there is nothing.',
    wrong: 'A click when it starts or stops, a rim sound on a good tyre, a grind with the car '
      + 'standing still, a sound from the other cars, too loud over the engine.',
  },
  {
    id: 'snowedge',
    added: '2026-12-06',
    name: 'Snow lies lighter along the road edge, so the edge always reads',
    where: 'Test link + &snowedge=1 (lighter band), =2 (white, full, opaque) or =3 (wider, cool '
      + 'tint): a snowy circuit, a gravel or snow rally stage, rallycross',
    try: 'Let the snow build until the track is covered: one band runs along each edge of the '
      + 'track, tarmac, gravel, dirt or snow road alike. Which of the three reads best on every '
      + 'track?',
    wrong: 'A band that is too bright or too faint, one on grass or on a verge, one that '
      + 'flickers, blocky edges that look wrong at night.',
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
