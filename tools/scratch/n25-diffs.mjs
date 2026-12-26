import { aiTraits } from '../../src/ai/traits.ts';
import { tuneOf } from '../../src/ai/tune.ts';
const keys=['skill','pace','aggression','risk','defence','mistake','wander','lineQ'];
for (const d of [1,2,3,4]) { const n=14, ds=Array.from({length:n},(_,i)=>aiTraits(d,i,n,12345,tuneOf(d))); console.log('diff',d, keys.map(k=>k+' '+(ds.reduce((a,x)=>a+x[k],0)/n).toFixed(3)).join(' | ')); }
