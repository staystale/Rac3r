// _cartrailer.mjs - THE CAR TRAILER'S CAR IS A TRANSPORTER'S (physics/cargoloose.ts, loadcars.ts):
// the load is one car piece on the flat deck; its own random roster road car, aboard; when its
// strap is gone and the trailer is braked hard it slides off the back, and the trailer is then the
// bare deck. node tools/scratch/_cartrailer.mjs
process.env.TOWING = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/lab.ts');
const { attachTowBody, stepTrailer } = await import('../../src/physics/trailer.ts');
const { stepLoad } = await import('../../src/physics/cargoloose.ts');
const seen = new Set();
for (let run = 0; run < 12; run++) {
  const car = makeCar('hatch-fwd');
  reset(car, 0, 0, 0);
  car.surface = SURFACES.tarmac;
  const trailer = attachTowBody(car, 'car-flatbed');
  seen.add(trailer.load.pieces[0].carId);
}
console.log(`12 car trailers carried ${seen.size} different cars: ${[...seen].join(', ')}`);
const car = makeCar('hatch-fwd');
reset(car, 0, 0, 0);
car.surface = SURFACES.tarmac;
const trailer = attachTowBody(car, 'car-flatbed');
trailer.surface = SURFACES.tarmac;
const piece = trailer.load.pieces[0];
console.log(`load: ${trailer.load.pieces.length} piece, ${piece.kind} ${piece.carId} on the ${piece.deck} `
  + `deck, ${piece.kg} kg, aboard ${piece.aboard}; cargo ${trailer.spec.cargo}; trailer ${trailer.spec.mass} kg`);
// up to 100 km/h, then a hard stop with the strap gone
const drive = (throttle, brake) => ({ steer: 0, throttle, brake, handbrake: 0, reverse: 0 });
for (let time = 0; time < 40 && car.t.vLong < 100 / 3.6; time += dt) {
  step(car, drive(1, 0), dt);
  stepTrailer(car, 0, dt);
  stepLoad(car, trailer, dt, Math.random);
}
piece.strap = 0;
trailer.load.carsOk = true;
let off = null;
for (let time = 0; time < 12; time += dt) {
  step(car, drive(0, 1), dt);
  stepTrailer(car, 1, dt);
  stepLoad(car, trailer, dt, Math.random);
  if (!off && !piece.aboard) off = time;
}
console.log(`strap gone, braked from 100 km/h: the car ${off === null ? 'stayed on' : 'came off after '
  + off.toFixed(2) + ' s'}; pieces out ${trailer.load.out.length}, lost ${trailer.load.lost}; `
  + `trailer ${trailer.spec.mass.toFixed(0)} kg, cargo ${trailer.spec.cargo}`);
// a roll: the trailer tipped onto its side turning over (as physics/trailroll.ts gives it), the
// straps break and the car goes over the side
const car2 = makeCar('hatch-fwd');
reset(car2, 0, 0, 0);
car2.surface = SURFACES.tarmac;
const tilted = attachTowBody(car2, 'car-flatbed');
tilted.surface = SURFACES.tarmac;
tilted.load.carsOk = true;
tilted.roll = { phase: 'tipping', phi: 0.2, w: 1.2 };
let gone = null;
for (let time = 0; time < 6; time += dt) {
  tilted.roll.phi = Math.min(1.7, tilted.roll.phi + 1.2 * dt);
  tilted.roll.w = 1.2;
  tilted.roll.phase = tilted.roll.phi < 1.3 ? 'tipping' : 'side';
  stepLoad(car2, tilted, dt, Math.random);
  if (gone === null && !tilted.load.pieces[0].aboard) gone = time;
}
console.log(`rolled over: the car ${gone === null ? 'stayed on' : 'left the deck after ' + gone.toFixed(2)
  + ' s'}; pieces out ${tilted.load.out.length}, lost ${tilted.load.lost}; trailer ${tilted.spec.mass
  .toFixed(0)} kg`);
process.exit(0);
