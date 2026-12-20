// fi-layout-notes.mjs - what fi-layout.mjs marks on the map (worker FI): the layout's problems,
// numbered as in the plan (NOTES.md / ENGINE.md "test centre round 3"). World metres, y down.
const RED = '#ff4040', ORANGE = '#ffa030', YELLOW = '#ffe040', CYAN = '#40e0ff';
// the examiner's test route (coarse), drawn thin in yellow
const ROUTE = [[-148, -34], [-150, -4], [-120, 0], [-23, 0], [0, -17], [23, 0], [180, 0],
  [200, -14], [214, 0], [200, 14], [204, 30], [200, 62], [0, 62], [0, 23], [-17, 0], [-150, 0],
  [-150, -80], [-148, -95], [-125, -100]];
// the turning heads (one-way loops at dead ends): centre
const HEADS = [[-100, -103], [-150, -87], [-176, -31], [-100, 55], [84, 91], [-278, 0],
  [-216, -120]];
export const ANNOT = {
  title: 'TEST CENTRE - ROAD LAYOUT AS BUILT, WITH ITS PROBLEMS MARKED (yellow = the examiner\'s test)',
  routes: [{ pts: ROUTE, col: YELLOW }],
  rings: [
    ...HEADS.map(([x, y]) => ({ x, y, r: 13, col: ORANGE })),
    { x: -232, y: 0, r: 42, col: RED },
    { x: 252, y: -175, r: 26, col: CYAN }, { x: 252, y: 175, r: 26, col: CYAN },
    { x: -255, y: -70, r: 22, col: RED },
  ],
  legend: [
    { col: RED, text: '1  THE WEST KNOT: the ring\'s west roundabout (r 14) and the mini\n   roundabout 55 m on, joined by one short road; Oak Close, Elm Road and\n   the feeder all meet there, a roundabout beside a roundabout' },
    { col: ORANGE, text: '2  SEVEN LITTLE ROUND LOOPS (orange): the turning heads at dead ends.\n   They look like tiny roundabouts, two lie on the forecourt where the\n   examiner\'s route runs, and four sit in open tarmac that needs none' },
    { col: CYAN, text: '3  TWO BIG ROUNDABOUTS AT THE ENDS OF A DUAL CARRIAGEWAY that joins the\n   site by one feeder road only: nothing else comes to them' },
    { col: RED, text: '4  OAK CLOSE: one way in and out (the mini roundabout); a loop and a\n   cul-de-sac with a third little loop' },
    { col: '#ffffff', text: '5  DEAD ENDS INTO OPEN TARMAC: the skid pan road, Park Street\'s side\n   street, the forecourt\'s two exits (north to the ring, south to the T):\n   from the forecourt "the first road on the right" had two answers' },
    { col: '#ffffff', text: '6  FOUR ROUNDABOUTS ON THE RING + THE CENTRE + 3 MORE = 8, plus the\n   7 loops: 15 round things in 600 x 450 m, far more than a learner needs to meet' },
  ],
  labels: [
    { x: -237, y: -5, size: 30, col: RED, text: '1' },
    { x: -100, y: -103, size: 30, col: ORANGE, text: '2' },
    { x: 252, y: -175, size: 30, col: CYAN, text: '3' },
    { x: -255, y: -70, size: 30, col: RED, text: '4' },
  ],
  arrows: [],
};
