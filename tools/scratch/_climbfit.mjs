// scratch: ?climbcurves' fit on each hill climb - the largest shift from the trace, the points
// node tools/scratch/_climbfit.mjs
import { fitClimbRoad } from '../../src/world/levels/climbcurves.ts';
import { SPIKES_ROAD, SPIKES_RISE } from '../../src/world/levels/venues/spikes.ts';
import { SHELSLEY_ROAD, SHELSLEY_RISE } from '../../src/world/levels/venues/shelsley.ts';
import { PRESCOT_ROAD, PRESCOT_RISE } from '../../src/world/levels/venues/prescot.ts';
for (const [name, road, rises] of [['spikes-peak', SPIKES_ROAD, SPIKES_RISE], ['shelsley', SHELSLEY_ROAD, SHELSLEY_RISE], ['prescot', PRESCOT_ROAD, PRESCOT_RISE]]) {
  const fit = fitClimbRoad(road, rises);
  console.log(name, 'traced', road.length, 'fitted', fit.road.length, 'largest shift', fit.maxShiftM.toFixed(2), 'm');
}
