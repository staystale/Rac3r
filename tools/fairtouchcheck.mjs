// fairtouchcheck.mjs - WHOSE TOUCH IT WAS (?fairtouch): real contacts (contact.ts carContact) between
// two cars on a road, each case on a straight pointing four ways, and what the ARDS lap would say.
//   node tools/fairtouchcheck.mjs      exit 1 if a case is called wrong
process.env.FAIRTOUCH = '1';
const { carContact } = await import('../src/contact.ts');
const { takeTheirTouches } = await import('../src/physics/touchfrom.ts');
const { makeCar } = await import('../src/vehicle.ts');
const CAR = 'wrz-awd', { spec } = makeCar(CAR);
// (a car's contact box is 96 % of its drawing: contact.ts boxK)
const LEN = spec.len * 0.96, WID = spec.wid * 0.96, KMH = 3.6;
let bad = 0;
const say = (isOk, text) => { if (!isOk) bad++; console.log(isOk ? 'ok  ' : 'BAD ', text); };

/** A car: m along and across the road from mine, km/h along, m/s across, degrees off the road. */
function carAt(roadH, [along, across, kmh, vAcross = 0, turned = 0]) {
  const cos = Math.cos(roadH), sin = Math.sin(roadH), v = kmh / KMH, car = makeCar(CAR);
  return Object.assign(car, { x: along * cos - across * sin, y: along * sin + across * cos,
    heading: roadH + turned * Math.PI / 180, vx: v * cos - vAcross * sin, vy: v * sin + vAcross * cos, yawRate: 0 });
}
// what each case is: mine, the other's, whether it is let go
const CASES = [
  ['rammed from behind, square', [0, 0, 60], [-LEN + 0.1, 0.2, 95], true],
  ['rammed from behind, half across', [0, 0, 60], [-LEN + 0.1, 1.1, 95], true],
  ['rammed from behind as I ease across the pit exit', [0, 0, 50, 3, 8], [-LEN + 0.1, 1, 95], true],
  ['sideswiped: it moves over, level', [0, 0, 90], [0.3, WID - 0.05, 90, -1.5, -3], true],
  ['sideswiped: it moves over as it passes', [0, 0, 80], [-1, WID - 0.05, 100, -1.5, -3], true],
  ['I move over on a car level with me', [0, 0, 90, 1.5, 3], [0.3, WID - 0.05, 90], false],
  ['I turn in on a car passing me', [0, 0, 80, 2, 5], [-1, WID - 0.02, 100], false],
  ['I cut across the nose of a car a little faster', [0, 0, 80, 4, 12], [-LEN + 0.1, 1, 88], false],
  ['both move over, me more', [0, 0, 90, 2], [0.3, WID - 0.05, 90, -1], false],
  ['both move over, it more', [0, 0, 90, 1], [0.3, WID - 0.05, 90, -2], true],
  ['I run into the car ahead', [0, 0, 95], [LEN - 0.1, 0.2, 60], false],
  ['I run into the car ahead, half across', [0, 0, 95], [LEN - 0.1, 1.1, 60], false],
  ['I run into a stopped car', [0, 0, 60], [LEN - 0.1, 0.5, 0], false],
];
for (const [name, mine, its, want] of CASES) for (const flip of [1, -1]) for (const roadH of [0, 1, 2.6, -2]) {
  const turn = ([along, across, kmh, vAcross = 0, turned = 0]) => [along, across * flip, kmh, vAcross * flip, turned * flip];
  for (const isFirst of [true, false]) {
    const me = carAt(roadH, turn(mine)), other = carAt(roadH, turn(its));
    const isTouch = isFirst ? carContact(me, other) : carContact(other, me);
    // (the road read either way round)
    const got = takeTheirTouches(me, new Map(), 0, roadH + (isFirst ? 0 : Math.PI));
    if (roadH === 0 && flip === 1 && isFirst) say(isTouch && got === want, `${name}: ${got ? 'let go' : 'fails'}`);
    else if (!isTouch || got !== want) say(false, `${name} (road ${roadH}, side ${flip}, first ${isFirst}): touch ${isTouch}, ${got}`);
  }
}

// one touch is called once: rammed, then my move into it at 0.1 s, then the same 1.5 s on
{
  const calls = new Map(), me = carAt(0, [0, 0, 60]), other = carAt(0, [-LEN + 0.1, 0.5, 95]);
  const again = (mine, its, now) => {
    Object.assign(me, carAt(0, mine)); Object.assign(other, carAt(0, its));
    me._touches = other._touches = undefined;
    carContact(me, other);
    return takeTheirTouches(me, calls, now, 0);
  };
  const beside = [[0, 0, 80, 2], [-1.4, WID - 0.05, 80]];
  say(again([0, 0, 60], [-LEN + 0.1, 0.5, 95], 5) === true, 'second touch: the ram itself is let go');
  say(again(...beside, 5.1) === true, 'second touch 0.1 s later, beside: the same touch, let go');
  say(again(...beside, 6) === true, '0.9 s after that, never apart for 1 s: still the same touch');
  say(again(...beside, 7.5) === false, '1.5 s apart, then I move over on it: a new touch, fails');
  const third = carAt(0, [LEN - 0.1, 0.2, 40]);
  again([0, 0, 60], [-LEN + 0.1, 0.5, 95], 20);
  Object.assign(me, carAt(0, [0, 0, 95]), { _touches: undefined });
  carContact(me, third);
  say(takeTheirTouches(me, calls, 20.1, 0) === false, 'rammed, then I run into ANOTHER car 0.1 s later: fails');
  say(takeTheirTouches(me, calls, 20.2, 0) === false, 'no touch: nothing to let go');
}
console.log(bad ? bad + ' BAD' : 'ALL OK');
process.exit(bad ? 1 : 0);
