// ft-ringstart.mjs - where the Test Centre ring's first point (the lap line) is. node, no browser.
import { ringPoints } from '../../src/world/levels/tcroads.ts';
const pts = ringPoints();
console.log('ring points', pts.length, 'first', pts[0], 'second', pts[1]);
