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
    id: 'moresounds',
    added: '2026-12-06',
    name: 'More sounds (the owner picks): controls, pit stop, garage, animals, thunder, finish',
    where: 'Add ?moresounds=1 to the address; then play a race, a pit stop, the garage',
    try: 'Handbrake ratchet and click (sportier cars sound sharper); lights, ABS, TCS, low range '
      + 'and speed-unit taps; indicator ticks; a beep on each start light and the GO; a beep at '
      + 'the halfway mark; the finish flag and cheer; a pit stop (jack, wheel gun, fuel, repair); '
      + 'garage paint select, upgrade confirm; sheep and cows near you, hit thud and the sheep '
      + 'poof, a hay bale; thunder now and then in heavy rain; a train on a rail bridge; hard '
      + 'braking with ABS gives short squeal bursts. Menus: a sound on every button '
      + '(tap, back, toggle, confirm, reset), none on sliders; money won.',
    wrong: 'A click or pop at the start or end of any of them, a sound with no cause, a missing '
      + 'one, one far too loud or quiet, ABS braking with a continuous screech, thunder too '
      + 'often, sounds with the page not asking for ?moresounds=1.',
  },
  {
    id: 'soundpolish',
    added: '2026-12-06',
    name: 'Sound polish: crashes duck the engine and loops; levels rebalanced; no clicks',
    where: 'Any race; crash into a wall at low, medium and high speed; drive on a kerb, in rain, '
      + 'shift gears at full throttle',
    try: 'A medium or heavy crash dips the engine, road and rain for a moment (about 6 dB, a '
      + 'quarter second) so the crash cuts through. Heavy is louder than medium, medium than '
      + 'light. A tyre burst, the kerb thumps and the rain are quieter than before; the gear '
      + 'thunk, a bumper pushed along and the five-cylinder at high revs are louder.',
    wrong: 'A click when a sound starts or stops, a crash that is not louder than the engine, '
      + 'the engine staying ducked after a crash, a crash that is itself ducked.',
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
