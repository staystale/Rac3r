import * as L from '../../src/lab.ts';
const lay = await import('../../src/missions/lessonlay.ts');
const along = lay.routeDistances(lay.NIGHT_ROUTE);
lay.NIGHT_ROUTE.forEach((p, i) => console.log(i, p.map((v) => +v.toFixed(0)).join(','), 'at', along[i].toFixed(0)));
