// enginestart.ts - WHERE AN ENGINE STARTS: the one place the sim says "this car's engine went from
// off to on" (ai/standing.ts waking or releasing a parked car, vehicle.ts reset mending a dead
// engine), and the one place the game's sound registers to hear it (game/startsounds.ts). The sim
// knows nothing of sound; with no listener (the node tools, the switch off) a start does nothing.

/** What a start tells the listener: the car (its position and model are read from it). */
export interface StartingCar { x: number; y: number; spec: { id: string } }

type Listener = (car: StartingCar) => void;

let listener: Listener | null = null;

/**
 * Registers the one listener (the game's sound); null removes it.
 * @param next the function to call at each start
 */
export function onEngineStart(next: Listener | null): void {
  listener = next;
}

/**
 * Says a car's engine has just started (it was off or dead a moment ago).
 * @param car the car
 */
export function noteEngineStart(car: StartingCar): void {
  if (listener) listener(car);
}
