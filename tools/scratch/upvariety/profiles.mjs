// upvariety/profiles.mjs - THE PROPOSED PER-CAR UPGRADE PROFILE (EST, owner to decide; docs/specs/upgrade-variety.md).
// A profile = [engMax, pwr, bodyMax, strip, suspMax, share, dtMax]:
//   engMax  highest ENGINE level the car can be fitted to (the potential; today 10 for every car)
//   pwr     power x at engMax over stock (today: NA x1.56, turbo x1.92 at level 10, whatever the car)
//   bodyMax highest BODY level;  strip: share of its mass the shell loses by bodyMax (today 1.5 %/level)
//   suspMax highest SUSPENSION level;  share: share of the ladder's grip gain the car gets (today 0.5)
//   dtMax   highest DRIVETRAIN level
// QUALITY stays 1-10 on every car (it gates no series and adds no pace).
export const ARCH = {
  ICON:   { eng: 10, pwr: 2.10, body: 10, strip: 0.11, susp: 10, share: 0.65, dt: 10,
    why: 'tuner-icon turbo/AWD: huge aftermarket, strong block, big turbo headroom (GT-R, Supra, Evo, WRX)' },
  HOTT:   { eng: 10, pwr: 1.80, body: 9, strip: 0.10, susp: 9, share: 0.60, dt: 9,
    why: 'hot turbo hatch/saloon: remap + turbo + internals, FWD/AWD limits the drivetrain a notch' },
  HOTN:   { eng: 9, pwr: 1.45, body: 8, strip: 0.09, susp: 9, share: 0.60, dt: 8,
    why: 'cult NA hot hatch/coupe (205 GTI, AE86, CRX, Mini): ITBs/cams/swap, light, big handling parts' },
  LITE:   { eng: 9, pwr: 1.42, body: 8, strip: 0.06, susp: 10, share: 0.65, dt: 8,
    why: 'light sports car (Seven, Atom, MX-5, S2000): already stripped (small % shed), best chassis headroom' },
  SPORT:  { eng: 9, pwr: 1.38, body: 8, strip: 0.09, susp: 8, share: 0.55, dt: 8,
    why: 'NA sports coupe/saloon (350Z, M3, 190E): good parts supply, NA gains and a mid chassis' },
  SALN:   { eng: 7, pwr: 1.30, body: 7, strip: 0.09, susp: 7, share: 0.50, dt: 7,
    why: 'ordinary 2.0 NA saloon/estate: a cam and a map, a heavy shell with kg to shed, no race parts' },
  SUPER:  { eng: 9, pwr: 1.32, body: 8, strip: 0.07, susp: 9, share: 0.50, dt: 9,
    why: 'road supercar: already near its ceiling per litre, heavy; big chassis headroom, small engine gain' },
  MUSCLE: { eng: 8, pwr: 1.40, body: 6, strip: 0.08, susp: 7, share: 0.40, dt: 7,
    why: 'V8 RWD muscle: big cheap power, but live axle/bias-ply chassis and a heavy flexy shell' },
  EVERY:  { eng: 6, pwr: 1.22, body: 6, strip: 0.08, susp: 6, share: 0.45, dt: 6,
    why: 'everyday NA supermini/hatch/crossover: mild tune, no cage-grade shell, ordinary box' },
  EVERYD: { eng: 7, pwr: 1.38, body: 6, strip: 0.08, susp: 6, share: 0.45, dt: 6,
    why: 'everyday diesel car: a remap gives a lot (turbo diesel x1.4), the rest is ordinary' },
  OLD:    { eng: 5, pwr: 1.18, body: 5, strip: 0.05, susp: 5, share: 0.35, dt: 5,
    why: 'old/simple tiny car (2CV, 126, Trabant, Panda, Uno): 20 kW engines, thin shells, no parts' },
  SUV:    { eng: 6, pwr: 1.30, body: 7, strip: 0.06, susp: 7, share: 0.40, dt: 7,
    why: '4x4/SUV: remap + cage + lift/long-travel; heavy and tall so engine and grip stay modest' },
  VAN:    { eng: 6, pwr: 1.30, body: 6, strip: 0.04, susp: 5, share: 0.35, dt: 5,
    why: 'van: diesel remap only; a load-carrying shell and chassis' },
  HEAVY:  { eng: 6, pwr: 1.25, body: 7, strip: 0.02, susp: 4, share: 0.30, dt: 5,
    why: 'bus/truck/tractor: heavy-diesel remap (x1.3 as today), very tough shell, little else' },
  R9:     { eng: 10, pwr: 1.09, body: 10, strip: 0.02, susp: 10, share: 0.50, dt: 10,
    why: 'purpose-built racer starting at 9: only the last gentle step is left (as today 9 -> 10)' },
  R8:     { eng: 10, pwr: 1.20, body: 10, strip: 0.03, susp: 10, share: 0.50, dt: 10,
    why: 'purpose-built racer / race build at 8: swap headroom x1.1, x1.2 as today' },
  R7:     { eng: 10, pwr: 1.30, body: 10, strip: 0.04, susp: 10, share: 0.50, dt: 10,
    why: 'racer at 7 (Naffcar Gen, monster trucks, RX Lite): fully upgradable, three steps of room' },
  R6:     { eng: 10, pwr: 1.40, body: 10, strip: 0.05, susp: 10, share: 0.50, dt: 10,
    why: 'club race build at 6 (Cleo Cup): four steps of room' },
};
const A = (code, ids) => Object.fromEntries(ids.split(/\s+/).filter(Boolean).map((id) => [id, code]));
export const ASSIGN = {
  ...A('ICON', 'wrz-awd lanced-evo6 nissun-gtarr toyoter-soopra hatch-rwd silica-st205 delta-integrale ordi-arrs4avant ordi-arrs2avant hatch-fwd civvic-fk8'),
  ...A('HOTT', `ordi-kwattro fjord-rs200 sierrah-cossie nissun-pulsah volvoh-850t5r estate-4x4 minnie-countryman emgee-metro
    cinq-gtturbo sharade-gtti renolt-cinqt2 focust-st seat-leeon hiyundai-i30n ordi-aye3 hiyundai-i20n lunchia-037 ordi-s1rx
    citrone-ds3rx volvoh-c30rx pugoat-208r4 tesla-m3`),
  ...A('HOTN', `pugoat-205 gulf-mk2 truenoh-ae86 honder-crex mini-fwd escourt-rs2000 bmv-em3e30 saxo-vtr cleo-rs200 swiff-s1600
    pumah-s1600 citrone-c2s16 fyat-puntos16 pugoat-206 citrone-see3 citrone-xsarah pugoat-106`),
  ...A('LITE', 'seven-420r aerial-atomm bak-monno lotuss-eleven mxfiver-na honder-ess2000'),
  ...A('SPORT', `em3-e46 bmv-em5 nissun-350zed mershady-190e toyoter-emarrtoo smurt-roadstar vaxhaul-cavaleer novice-gte
    pugoat-405mi16 alpha-155ts nissun-primerah citrone-zx16v vaxhaul-manta400 adumb-r2 meggarn-maxi coupay-kit saloon-rwd`),
  ...A('SALN', `fjord-mondayo honder-accord vaxhaul-vectrah renolt-lagoona folks-passatt20 fjord-mondayoest
    volvoh-240folk volvoh-740folk sarb-900folk`),
  ...A('SUPER', 'lambo-awd lamburghini-diabolo ordi-arr8 freeari-f355 mershady-amggt aston-vantage maclaren-720s'),
  ...A('MUSCLE', 'muscle-rwd fjord-mustung doge-chargah doge-challenga383'),
  ...A('EVERY', `seat-ibiza coarsa-c yawris-xp90 honder-jass darcia-sandyro kiya-seed madza-free fjord-fiestah fjord-fokuss
    nissun-mikra13 ashtray-j fjord-kar renolt-cleo12 kiya-pickanto toyoter-aygoh fiester-mk7 pollo-6r sixcento-kit
    flabia-r5 larder-kalina cashcow-j11 sportsage-ql nissun-jook darcia-loggan pugoat-406est pugoat-306est`),
  ...A('EVERYD', 'ordi-a4 octayevia-mk3 fyat-tiposw'),
  ...A('OLD', 'citrone-2cv fyat-126 trabunt-601 fyat-500f renolt-four fyat-uno11 fyat-pandah4x4'),
  ...A('SUV', `defunder-110 strange-l322 lend-discoverer nissun-patroll mitsubushy-showgun toyoter-hylux bmv-eks5d
    suzooki-jimminy`),
  ...A('VAN', `transfit-van transfit-lwb transfit-swb transfit-custom sprintah-w906 vee-dub-transporta
    citrone-berlingoh vaxhaul-vivarro fjord-connectt`),
  ...A('HEAVY', `tractor fent-942 massie-8s265 scanyah-r450 volvoh-fh460 kamass-4326 mershady-unimug routemonster skool-bus
    adl-enviro400 mershady-citarro`),
  ...A('R9', `track-rwd f2-rwd ts010 rebelion-r13 bmv-e36peak jagwar-xjr9 sowber-c9 ordi-r18 pugoat-908
    f1t-freeari f1t-maclaren f1t-sowber f1t-renolt f1t-toyoter f1t-rossa`),
  ...A('R8', `naffcar rally-4x4 drift-s13 porch-gt3r bmv-m4gt3 rx-super effing-tt chevvy-silverardo stadyum-sst1
    stadyum-sst2 f1t-bullock f1t-willums f1t-honder f1t-indya`),
  ...A('R7', `naffcar-chevvy naffcar-fjord naffcar-toyoter olsbugs-rxlite bigfut-monsta gravedigga-monsta kit-2l saxo-kit
    civvic-btcc toyoter-corolla`),
  ...A('R6', 'cleo-cup mikra-r1'),
};
// per-car overrides over the archetype (EST)
export const OVER = {
  'hatch-fwd': { pwr: 1.95 }, 'civvic-fk8': { pwr: 1.95 },               // Golf GTI / Civic Type R: icons, FWD-limited
  'pugoat-205': { eng: 10, pwr: 1.55, body: 9 },                          // 205 GTI: the NA cult car
  'pugoat-106': { eng: 7, pwr: 1.35 },                                    // 106 Rallye/GTI parts
  'lotuss-eleven': { pwr: 1.70 },                                         // turbo 1.8 Elise-type
  'tesla-m3': { eng: 8, pwr: 1.25, body: 7, susp: 7, dt: 8 },             // electric: software, heavy
  'maclaren-720s': { eng: 10, pwr: 1.09, body: 9, dt: 10 },               // stock 9 already
  'smurt-roadstar': { eng: 8, pwr: 1.60 },                                // 0.7 L turbo, tiny: big % of little
  'nissun-gtarr': { pwr: 2.20 }, 'toyoter-soopra': { pwr: 2.20 },         // the two 1,000 hp icons
  'fiester-mk7': { eng: 10 },                                             // the RX engine swap (game's own path kept)
  'mikra-r1': { pwr: 1.35 }, 'drift-s13': { pwr: 1.25 },
};
export const profileOf = (id) => {
  const code = ASSIGN[id];
  if (!code) return null;
  return { code, ...ARCH[code], ...(OVER[id] || {}) };
};
