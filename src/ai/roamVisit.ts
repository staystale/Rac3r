// ai/roamVisit.ts - A CUL-DE-SAC'S VISIT (Learners.visit; ?homestreets): where a visitor goes
// next. It is on its way in from the turning circle out of view (awayAt) to a place on the far
// side of the ring (roundAt), or on its way back out to the turning circle; a car that parked
// and has reversed out goes out. So it drives the ring once and never twice.
import { nearestNode } from './roadGraph.ts';
import type { RoadGraph } from './roadGraph.ts';
import type { Learners } from '../world/learners.ts';

// m: a leg that ended this near the turning circle's place has come from out of view
const AWAY_NEAR_M = 14;

/**
 * Whether a leg starting at a node begins out of view, at the turning circle (so it goes in).
 * @param graph the graph
 * @param visit the level's visit data
 * @param from the node the leg starts at
 * @returns true when the car is to go in
 */
export function isGoingIn(graph: RoadGraph, visit: NonNullable<Learners['visit']>,
  from: number): boolean {
  const node = graph.nodes[from], away = graph.nodes[nearestNode(graph, ...visit.awayAt)];
  return Math.hypot(node.x - away.x, node.y - away.y) < AWAY_NEAR_M;
}

/**
 * The node a visitor's next leg goes to: the far side of the ring when it comes in, else the
 * turning circle.
 * @param graph the graph
 * @param visit the level's visit data
 * @param from the node the leg starts at
 * @returns the node
 */
export function visitGoal(graph: RoadGraph, visit: NonNullable<Learners['visit']>,
  from: number): number {
  return isGoingIn(graph, visit, from) ? nearestNode(graph, ...visit.roundAt)
    : nearestNode(graph, ...visit.awayAt);
}

/**
 * Whether a leg starting at a node may end in a bay: every leg of an ordinary road, but on a
 * visit's way in only.
 * @param graph the graph
 * @param visit the level's visit data, if it has any
 * @param from the node the leg starts at
 * @returns true when it may
 */
export const mayParkFrom = (graph: RoadGraph, visit: Learners['visit'], from: number): boolean =>
  !visit || isGoingIn(graph, visit, from);
