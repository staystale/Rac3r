// ai/roamRoads.ts - WHERE A ROAMING CAR IS ON THE ROAD GRAPH AND WHERE IT GOES NEXT (?tctraffic):
// the node it joins the graph at (the one ahead of it), a random place to pass through, and where a
// lot's road meets the graph's roads (the end of the way the parking machine does not drive).
import type { RoadGraph } from './roadGraph.ts';

// m: a node this near a car (or a lot's road) is where it joins (or meets) the graph; the farthest
// ahead a car looks for the node it joins at; the least a pass-through place is from the car
const MEET_M = 4.5, JOIN_FAR_M = 35, PASS_MIN_M = 60;
// m: an undriven node this far away is a fifth as likely as one half that far; the least an
// undriven node is from the car
const NEAR_SCALE_M = 40, UNDRIVEN_MIN_M = 30;
// m a node behind a car counts against it
const BEHIND_PENALTY_M = 60;

/** Where a car joins the graph: the node ahead of it and the one it came by. */
export interface Joining { node: number; came: number }

/**
 * The node a car on a road joins the graph at: the nearest ahead of it, and the node behind it
 * (so it is not sent back the way it came).
 * @param graph the graph
 * @param car where it is and the way it points
 * @param car.x world x
 * @param car.y world y
 * @param car.heading rad
 * @returns the nodes, or null when no road is near
 */
export function joiningNode(graph: RoadGraph, car: { x: number; y: number; heading: number }):
  Joining | null {
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  let best = -1, bestScore = Infinity;
  graph.nodes.forEach((node, i) => {
    const dx = node.x - car.x, dy = node.y - car.y, dist = Math.hypot(dx, dy);
    if (dist > JOIN_FAR_M) return;
    const score = dist + (dx * cos + dy * sin < -1 ? BEHIND_PENALTY_M : 0);
    if (score < bestScore) { bestScore = score; best = i; }
  });
  if (best < 0 || bestScore >= BEHIND_PENALTY_M) return null;
  let came = -1, cameDist = Infinity;
  for (const edge of graph.nodes[best].out) {
    const node = graph.nodes[edge.to];
    const dx = node.x - car.x, dy = node.y - car.y;
    if (dx * cos + dy * sin >= 0) continue;
    if (Math.hypot(dx, dy) < cameDist) { cameDist = Math.hypot(dx, dy); came = edge.to; }
  }
  return { node: best, came };
}

/**
 * A random node to pass through, not near the car, drawn by how little its road has been driven:
 * while a node no car has passed is left, the draw is among those (the nearest ones likeliest, a
 * sweep), so every road gets cars; after that by 1 / (1 + the passes made over it) squared, so the
 * roads cars drive least are the likeliest.
 * @param graph the graph
 * @param draw a random stream, 0..1
 * @param from where the car is
 * @param from.x world x
 * @param from.y world y
 * @param passes the passes made over each node
 * @returns the node (-1 for an empty graph)
 */
export function randomNode(graph: RoadGraph, draw: () => number, from: { x: number; y: number },
  passes: Uint16Array): number {
  const dists = graph.nodes.map((node) => Math.hypot(node.x - from.x, node.y - from.y));
  const hasUndriven = dists.some((dist, i) => dist > UNDRIVEN_MIN_M && passes[i] === 0);
  const undrivenOnly = hasUndriven;
  const weights = dists.map((dist, i) => {
    if (dist <= (undrivenOnly ? UNDRIVEN_MIN_M : PASS_MIN_M)) return 0;
    if (undrivenOnly && passes[i] > 0) return 0;
    // (the undriven roads nearest first: a sweep, not a scatter over the whole site)
    return undrivenOnly ? 1 / (1 + (dist / NEAR_SCALE_M) ** 2) : 1 / (1 + passes[i]) ** 2;
  });
  let left = draw() * weights.reduce((sum, weight) => sum + weight, 0);
  for (let i = 0; i < weights.length; i++) {
    left -= weights[i];
    if (left <= 0 && weights[i] > 0) return i;
  }
  return graph.nodes.length ? 0 : -1;
}

/**
 * How much of a lot's road (x, y pairs from the lot to the ring) a car drives: up to and with the
 * first point that is by one of the graph's nodes; the whole road but its last point when none is.
 * @param graph the graph
 * @param road the pairs
 * @returns how many numbers are kept
 */
export function keepRoadTo(graph: RoadGraph, road: number[]): number {
  for (let pair = 0; pair < road.length; pair += 2) {
    if (graph.nodes.some((node) => Math.hypot(node.x - road[pair], node.y - road[pair + 1])
      < MEET_M)) return pair + 2;
  }
  return Math.max(2, road.length - 2);
}
