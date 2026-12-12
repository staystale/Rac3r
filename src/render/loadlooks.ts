// render/loadlooks.ts - A TRAILER'S LOAD ON THE GROUND (?cargoloose; world/loadthrow.ts): a steel
// pipe, a log and a container from above, in metres about the object's middle, as
// render/objects.ts draws the other debris (the pallets, crates and boxes it already has). Their
// sizes are the objects' own (cones/coneConsts.ts DEBRIS): short lengths of what is 6 to 12 m on
// the trailer.
// m: a 40 foot ISO container, 12.192 x 2.438 (ISO 668)
const CONTAINER_LEN_M = 12.19, CONTAINER_WID_M = 2.44;
type Rect = (x: number, y: number, width: number, height: number, col: string) => void;

/**
 * Draws a pipe, a log or a container.
 * @param cone the object (its kind)
 * @param rect the rect drawer, metres
 * @param shadow the shadow drawer
 * @returns whether the kind was one of these
 */
export function drawLoadPiece(cone: { kind: string }, rect: Rect,
  shadow: (width: number, height: number) => void): boolean {
  if (cone.kind === 'pipe') {
    shadow(2.4, 0.4);
    rect(-1.2, -0.17, 2.4, 0.34, '#6f757e');
    rect(-1.2, -0.17, 2.4, 0.08, '#a9aeb6');
    rect(-1.2, -0.17, 0.08, 0.34, '#5a4030');
    return true;
  }
  if (cone.kind === 'log') {
    shadow(2.6, 0.5);
    rect(-1.3, -0.22, 2.6, 0.44, '#6a4a2c');
    rect(-1.3, -0.22, 2.6, 0.1, '#8a6a42');
    rect(-1.3, -0.22, 0.1, 0.44, '#c9a46a');
    return true;
  }
  if (cone.kind !== 'container') return false;
  shadow(CONTAINER_LEN_M, CONTAINER_WID_M);
  rect(-CONTAINER_LEN_M / 2, -CONTAINER_WID_M / 2, CONTAINER_LEN_M, CONTAINER_WID_M, '#a8431f');
  for (let rib = -CONTAINER_LEN_M / 2 + 0.1; rib < CONTAINER_LEN_M / 2 - 0.1; rib += 0.3) {
    rect(rib, -CONTAINER_WID_M / 2, 0.1, CONTAINER_WID_M, '#8c3618');
  }
  rect(-CONTAINER_LEN_M / 2, -CONTAINER_WID_M / 2, CONTAINER_LEN_M, 0.1, '#c25a30');
  rect(-CONTAINER_LEN_M / 2, -CONTAINER_WID_M / 2, 0.2, CONTAINER_WID_M, '#6a2a12');
  return true;
}
