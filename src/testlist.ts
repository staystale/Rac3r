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
    id: 'newsound',
    added: '2026-12-05',
    name: 'Baked engine sounds (inline-4, V8, diesel): the version follows the ENGINE level; '
      + 'gear grind, blow-off, pop sets, turbo whoosh',
    where: 'Test link + &soundtest=1: pick each family and variant, sweep the revs, try gear / '
      + 'blow-off / pops / turbo; then a race with &newsound=1 (&soundvar=M, X or B forces a '
      + 'version)',
    try: 'The version follows the engine level: inline-4 meatier from engine 6, V8 and diesel '
      + 'from 8 (the test page: AUTO + the ENGINE LEVEL slider). '
      + 'SOUND ON, then each family; hold THROTTLE, drag RPM, press SWEEP: the '
      + 'pitch should climb with the revs and get a bit louder; in the race the engine follows '
      + 'your revs, a short grind-and-tick on each gear change, a whoosh with boost (turbo cars '
      + 'only), poofs and bangs from the exhaust on a lift.',
    wrong: 'Thin, high or whining, harsh or buzzy, clicking at a loop, too quiet on the phone '
      + 'speaker, a gear change that is harsh or wooden, pops that are not bangs, the sound '
      + 'stopping or stuttering.',
  },
  {
    id: 'roadsfx',
    added: '2026-12-06',
    name: 'Real road sounds: tyre squeal by kind of slide, gravel / grass rolling, tarmac '
      + 'roll, rain, kerb and bump thumps',
    where: 'Test link + &roadsfx=1&newsound=1 (off: the old noise voices); any circuit with kerbs, '
      + 'a gravel trap and grass',
    try: 'Corner hard, brake hard (a car without ABS), pull the handbrake in a drift, spin it: '
      + 'the squeal should change with the slide, only on tarmac / concrete / kerb. Drive on '
      + 'gravel and on grass: a rolling loop that rises with speed, no squeal. Run along a '
      + 'striped kerb: a thump a stripe, front and rear in turn; a thump on a bump or a landing. '
      + 'On tarmac a soft roll that rises with speed; in rain (and heavy rain) a rain bed.',
    wrong: 'Squeal on gravel / grass / snow / ice, a loop that clicks or repeats audibly, the '
      + 'gravel too loud, thumps that machine-gun on a plain road, no sound at all.',
  },
  {
    id: 'realsfx',
    added: '2026-12-06',
    name: 'Real recordings for the turbo whine, the dump valve and the police siren',
    where: 'Test link + &newsound=1&siren=1: a turbo petrol car, a turbo diesel, a car with no '
      + 'turbo; a chase with police cars',
    try: 'Hold the throttle in a turbo car: a whine rises with the boost (a diesel has it too); '
      + 'lift off at high boost: one puff on a petrol turbo car, none on a diesel or a car with '
      + 'no turbo. In a chase the siren is a steady wail that follows the police car by distance '
      + 'and side (not a pass-by that fades in and out).',
    wrong: 'A whine that is too loud, bassy or clicks at the loop point, a puff on a diesel, a '
      + 'siren that swells and fades by itself or jumps at its loop, a siren with no ?newsound '
      + 'that sounds different from before.',
  },
  {
    id: 'soundmenu',
    added: '2026-12-06',
    name: 'One SOUND screen (master + MUTE, CAR, WORLD, MENU) from SETTINGS and the pause menu; '
      + 'SETTINGS > CREDITS lists every recording',
    where: 'Main menu > SETTINGS > SOUND and CREDITS; pause > SOUND (and SETTINGS)',
    try: 'Change the volume or tap MUTE in the pause menu SOUND, then look at the main menu '
      + 'SETTINGS > SOUND: the same values. The CREDITS list scrolls and reads clearly.',
    wrong: 'Two sound screens that disagree, a button too small to hit, credits text cut off '
      + 'or overlapping.',
  },
  {
    id: 'fadesteps',
    added: '2026-12-05',
    name: 'Smoke puffs fade out smoothly at the end, no pop',
    where: 'Test link + &fadesteps=1: anywhere with smoke (spin the tyres, a damaged engine)',
    try: 'Puffs fade out smoothly at the end.',
    wrong: 'A puff popping out, or the smoke looking less like the pixel style than before.',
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
