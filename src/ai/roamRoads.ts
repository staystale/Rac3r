// ai/roamRoads.ts - WHERE A ROAMING CAR IS ON THE ROAD GRAPH AND WHERE IT GOES NEXT (?tctraffic):
// the node it joins the graph at (the one ahead of it), a random place to pass through, and where a
// lot's road meets the graph's roads (the end of the way the parking machine does not drive).
import type { RoadGraph } from './roadGraph.ts';

// m: a node this near a car (or a lot's road) is where it joins (or meets) the graph; the farthest
// ahead a car looks for the node it joins at; the least a pass-through place is from the car
const MEET_M = 4.5, JOIN_FAR_M = 35, PASS_MIN_M = 60;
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
 * A random node to pass through, not near the car.
 * @param graph the graph
 * @param draw a random stream, 0..1
 * @param from where the car is
 * @param from.x world x
 * @param from.y world y
 * @returns the node (-1 for an empty graph)
 */
export function randomNode(graph: RoadGraph, draw: () => number,
  from: { x: number; y: number }): number {
  if (!graph.nodes.length) return -1;
  let pick = 0;
  for (let tries = 0; tries < 20; tries++) {
    pick = Math.floor(draw() * graph.nodes.length) % graph.nodes.length;
    if (Math.hypot(graph.nodes[pick].x - from.x, graph.nodes[pick].y - from.y) > PASS_MIN_M) break;
  }
  return pick;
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
