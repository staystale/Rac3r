// ee-contactunit.mjs - the fault numbers of one contact, no browser: node tools/scratch/ee-contactunit.mjs
process.env.TCFAULT = '1';
const { carContact } = await import('../../src/contact.ts');
const { isAtFault } = await import('../../src/contactfault.ts');
const mk = (x, heading, speed) => ({ x, y: 0, vx: speed * Math.cos(heading), vy: speed * Math.sin(heading),
  heading, yawRate: 0, spec: { len: 3.6, wid: 1.7, mass: 1000 } });
for (const [name, a, b] of [
  ['head-on 1.5 / 1.5', mk(0, 0, 1.5), mk(3.3, Math.PI, 1.5)],
  ['head-on 2 / 1', mk(0, 0, 2), mk(3.3, Math.PI, 1)],
  ['head-on 1 / 2', mk(0, 0, 1), mk(3.3, Math.PI, 2)],
  ['rear-ended, player stopped', mk(0, 0, 0), mk(-3.3, 0, 8)],
  ['rear-ended, player 3 m/s', mk(0, 0, 3), mk(-3.3, 0, 10)],
  ['player into standing', mk(0, 0, 7), mk(3.3, 0, 0)]]) {
  carContact(a, b);
  console.log(name, 'player own', a._cfOwn?.toFixed(2), 'other', a._cfOther?.toFixed(2),
    '-> player at fault', isAtFault(a._cfOwn ?? 0, a._cfOther ?? 0), '| learner at fault',
    isAtFault(b._cfOwn ?? 0, b._cfOther ?? 0));
}
process.exit(0);
