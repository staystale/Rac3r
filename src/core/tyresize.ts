// core/tyresize.ts - THE SIZE OF A TYRE LYING ON ITS SIDE (?realtyres): one real size for a track's
// tyre walls, stacks and loose tyres, the same on screen and in contact. A wheel that comes off a
// car keeps the size it had on the car (render/wheelface.ts), so it is not a constant here. A wall
// keeps the places it had: its stacks stand 0.95-1.0 m apart, 0.25-0.3 m between two tyres, far
// under a car's width. With the switch off every value is the old one, unchanged.
import { FIX } from './fixes.ts';

// m: a car tyre across (the game's 240 cars are 0.49-1.96 m, median 0.65; owner 12-23)
export const TYRE_DIA_M = 0.7;
// a lying tyre's rim across, as a share of its diameter (the game's cars: 0.43-0.46 of 0.63-0.72)
export const TYRE_RIM_SHARE = 0.68;
// m: a lying tyre's contact radius (what the car hits) = its drawn radius with the switch on; the
// old values were drawn bigger than a car tyre: a stack 0.48, a flat or rolling tyre 0.42
export const STACK_RADIUS_M = FIX.realtyres ? TYRE_DIA_M / 2 : 0.48;
export const FLAT_RADIUS_M = FIX.realtyres ? TYRE_DIA_M / 2 : 0.42;
