// eh-stage.mjs - THE SCRIPTED SCENES of the junction rules (?tcrules, worker EH), shared by the node
// proof (eh-scene.mjs) and the browser pictures (eh-pics.mjs): two roaming cars set on routes over
// the Test Centre's graph so that they meet at one junction. Nothing else roams (the level's
// learner numbers are set to two cars before startRoam). A car A must give way to a car B.
//   round : A enters the centre roundabout from the west; B is on its circle coming from the right
//   right : A turns right off the cross road into the skid pan's road; B comes the other way
//   side  : A comes out of Park Street's side street; B comes along Park Street from the right
//   slip  : A is on the slip road that merges onto the northbound carriageway; B is on it
// (a scene is [start place, came-from place, goal place] for each car, x y; B starts after delay s)

export const SCENES = {
  round: { A: [[-50, 0], [-56, 0], [0, -45]], B: [[8.5, 14.7], [8.5, 14.7], [0, -45]], at: [-17, 0] },
  right: { A: [[-140, 0], [-146, 0], [-100, 40]], B: [[-42, 0], [-42, 0], [-146, 0]], at: [-100, 0] },
  side: { A: [[84, 80], [84, 84], [20, 62]], B: [[120, 62], [126, 62], [20, 62]], at: [84, 62] },
  slip: { A: [[237.5, -72], [238, -68], [244, -150]], B: [[244, -62], [244, -56], [244, -150]],
    at: [244, -118] },
};

/**
 * Sets a scene up in a traffic with a fresh two-car roam.
 * @param mods { findRoute, buildRoute, nearestNode, reset } (the game's modules)
 * @param traffic the traffic (createTraffic's)
 * @param level the level
 * @param name a key of SCENES
 * @returns { world, A, B, at } the two roaming cars and where the junction is
 */
export function stage(mods, traffic, level, name) {
  const scene = SCENES[name];
  level.learners.moving = [2, 2];
  traffic.startRoam(level, 0.5);
  const world = traffic.roamWorld();
  const [A, B] = world.cars;
  const graph = world.graph;
  const place = ([x, y]) => mods.nearestNode(graph, x, y);
  for (const [roamCar, spec] of [[A, scene.A], [B, scene.B]]) {
    const nodes = mods.findRoute(graph, place(spec[0]), place(spec[1]), place(spec[2]), 7);
    roamCar.vWant = 8;
    roamCar.route = mods.buildRoute(graph, level, nodes, 8, 8);
    roamCar.isParkLeg = false;
    roamCar.at = 0;
    roamCar.nodeAt = 0;
    const first = roamCar.route.pts[0];
    mods.reset(roamCar.car, first.x, first.y, first.h);
    roamCar.car.vx = Math.cos(first.h) * 6;
    roamCar.car.vy = Math.sin(first.h) * 6;
  }
  return { world, A, B, at: scene.at };
}
