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
    id: 'soundmix',
    added: '2026-12-05',
    name: 'SETTINGS has a SOUND screen: master, CAR, WORLD and MENU volumes, each with a MUTE',
    where: 'Test link + &soundmix=1: SETTINGS > SOUND (main menu or pause menu)',
    try: 'Move each slider and tap MUTE; the car sounds (engine, tyres) follow CAR; the HUD VOL '
      + 'button still steps the master; settings are still there after a reload.',
    wrong: 'A slider that does nothing, a volume that resets, text cut off, a button too small '
      + 'to hit.',
  },
  {
    id: 'aipuffs',
    added: '2026-12-05',
    name: 'Smoke, exhaust and dust trails no longer cut out: AI smoke only near the screen',
    where: 'Test link + &aipuffs=1: a race VS AI with a full field, cold weather; also a gravel '
      + 'run-off',
    try: 'Smoke, exhaust and dust trails stay whole; AI cars coming into view already trail their '
      + 'exhaust.',
    wrong: 'Any trail cutting out or vanishing mid-air, the exhaust of an AI car '
      + 'starting only once it is on screen.',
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
    id: 'crashspill',
    added: '2026-12-05',
    name: 'Crashes spill more oil and water, by how hard and what was hit',
    where: 'Test link + &crashspill=1: a race VS AI; crash hard into a wall nose-first, then '
      + 'lightly; roll a car',
    try: 'A hard nose-first crash leaves more oil and some water on the road; a light tap leaves '
      + 'little or none; a roll leaves a little oil.',
    wrong: 'Big puddles from light taps, or a car overheating far sooner than before.',
  },
  {
    id: 'nodrips',
    added: '2026-12-05',
    name: 'A leaking car drips only on the ground: no blue or purple puffs',
    where: 'Test link + &nodrips=1: a race VS AI; get a leak, or hit a wall',
    try: 'Watch a leaking car: only white-grey steam or grey-black smoke, and the wet and oil '
      + 'patches on the road behind it; a crash into a wall still spills oil.',
    wrong: 'Any blue, purple or other coloured puff, or the wet and oil patches missing.',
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
