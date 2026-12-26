process.env.WORLDWEATHER='1';process.env.STORY='1';process.env.STORYEVENTS='1';process.env.FINERWEATHER='1';
const { forecastRounds, forecastLine } = await import('../../src/story/forecast.ts');
const { worldNow } = await import('../../src/world/worldweather.ts');
let st=777;const rnd=()=> (st=(Math.imul(st,1664525)+1013904223)>>>0)/4294967296;
const by={};let n=0;
for(let i=0;i<12000;i++){const nowS=Math.floor(rnd()*28*86400*3);const total=3+Math.floor(rnd()*4);
 const f=forecastRounds({eventId:'e'+(i%17),seriesSeason:1,nowS,climates:Array(total).fill('north'),firstRound:0});
 if(forecastLine(f)!=='SHOWERS, ON AND OFF')continue;
 const t=f.map(x=>/drizzle|rain|heavy|flurry|snow/.test(worldNow(x.startS).kind));
 const wet=t.filter(Boolean).length;const key=f.length+' rounds wet '+wet; by[key]=(by[key]||0)+1;n++;}
console.log(n,by);
