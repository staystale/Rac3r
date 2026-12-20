// menu/loadtips.ts - THE TIPS the loading screen shows: one line under the bar, picked
// at random, never the same twice in a row. Every line was checked against the game's code before
// it went in; a tip about a thing the game does not have (yet) is left out, not reworded.

/** The tips, each one line of plain text. */
export const LOAD_TIPS: readonly string[] = [
  'Tap the accelerator for gentle power and less wheelspin. Hold it for full power.',
  'Tap the brake to slow gently. Hold it to brake hard.',
  'Brake in a straight line, then turn in.',
  'Braking hard while turning slides the car wide. Do one, then the other.',
  'Too fast into a corner? Ease off the accelerator or brake gently, don\'t turn harder.',
  'The handbrake locks the rear wheels and swings the back round in tight hairpins.',
  'Rear-wheel drive slides the back out under power. Front-wheel drive pushes wide at the front.',
  'Four-wheel drive grips best on snow, ice and gravel.',
  'On loose ground, turn in earlier and take a wider line.',
  'Snow and ice: gentle inputs, and spiked tyres help.',
  'Steer by touching the left of the screen. Settings change how the steering stick feels and '
    + 'its size.',
  'ABS stops the wheels locking under hard braking. Turn it off to lock them on purpose.',
  'TCS stops wheelspin. Turn it off to slide under power.',
  'Lights help you see at night and in bad weather.',
  'Pause any time with the pause button.',
  'Cold tyres grip less. They warm faster the harder you push, and on a hot track.',
  'Stuck or rolled? RESET puts you back on the road and mends the car. The repair bill stays.',
  'RESTART starts the race again from the grid.',
  'RESET mends the car and a puncture; on circuits with PIT STOPS on, a pit stop gives new tyres '
    + 'or repairs.',
  'Oil on the road is very slippery: go round it, or roll over it in a straight line.',
  'In rallycross and rally stages, cutting a corner costs a time penalty. On a circuit a big cut '
    + 'puts you back on the track.',
  'In rallycross events with a joker, take the joker lap once per race.',
  'Towing a trailer: brake earlier and turn wider. Your rig is longer and heavier.',
];

let lastIndex = -1;
// ms a reader needs per word of a tip (owner 12-20: about 240 ms a word, a slow reading pace)
const TIP_READ_MS_PER_WORD = 240;

/**
 * ms the tip given last needs to be read (with ?loadall the loading screen stays up this long at
 * the least).
 * @returns ms; 0 before any tip was given
 */
export function lastTipReadMs(): number {
  if (lastIndex < 0) return 0;
  return LOAD_TIPS[lastIndex].split(/\s+/).length * TIP_READ_MS_PER_WORD;
}

/**
 * A random tip, never the one given last.
 * @returns the tip's text
 */
export function pickLoadTip(): string {
  let index = Math.floor(Math.random() * LOAD_TIPS.length);
  if (index === lastIndex) index = (index + 1 + Math.floor(Math.random() * (LOAD_TIPS.length - 1)))
    % LOAD_TIPS.length;
  lastIndex = index;
  return LOAD_TIPS[index];
}
