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
    id: 'snowedge',
    added: '2026-12-06',
    name: 'Snow lies lighter along the road edge, so the edge always reads',
    where: 'Test link + &snowedge=1: any snowy race (a circuit in snow, a long snowfall)',
    try: 'Let the snow build until the track is covered: a lighter band 0.8 m wide runs along '
      + 'each edge of the road. Snow roads, off-road and mud have no band.',
    wrong: 'A band that is too bright or too faint, one on a snow road or on grass, one that '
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
