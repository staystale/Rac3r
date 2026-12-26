// testlist.ts — THE TEST QUEUE (requirement: can we have a to test feature list somewhere in the
// pause menu while we are testing it should be updated when we add new features and remove approved
// features). Shown in the PAUSE menu, TEST MODE only (menu.ts pause -> TESTING).
// THE RULE (CLAUDE.md §1): every feature handed over for a phone test gets an entry here IN THE
// SAME TASK; when the user approves it, DELETE the entry (and note the verdict in TODO.md). Keep
// each line short: it is read on a phone, mid-session.
//   id     stable key            added   date it went in (yyyy-mm-dd)
//   where  how to get to it      try     what to do      wrong   what would count as a bug
/** One feature under test, as the pause menu lists it. */
export interface TestEntry {
  id: string; added: string; name: string; where: string; try: string; wrong: string;
}

export const TEST_LIST: TestEntry[] = [
  { id: 'cageweight', added: '2026-12-25', name: 'Roll cage brings its weight (?cageweight=1)',
    where: 'GARAGE, UPGRADES, BODY 4 and up on a Pollo 6R or Fyat 500',
    try: 'The cage shows and the car gets heavier, tougher and a little stiffer, step by step.',
    wrong: 'A big jump in one step, or a race version at a different weight than before.' },
  { id: 'repgrid', added: '2026-12-25', name: 'Grid places by rep, and the pop-ups (?repgrid=1)',
    where: 'Story: a circuit, grass or rallycross round; a street race',
    try: 'The front at low rep, near the back by 400. Street races: nearer the front from 400, '
      + 'back by 800. A pop-up tells you once at 100 and at 400 rep, in the menus.',
    wrong: 'A RETRY starting somewhere else, a pop-up twice or while driving.' },
  { id: 'elusive', added: '2026-12-25', name: 'Midnight Meetup, only at midnight (?elusive=1)',
    where: 'Story, EVENTS, STREET RACES, from 23:45 to 00:15 on the game clock',
    try: 'It heads the list, pays double, rivals rougher, upgraded as you are.',
    wrong: 'Missing at midnight, on at any other time, or a paid race lost.' },
  { id: 'listorder', added: '2026-12-25', name: 'Tracks and cars listed in order',
    where: 'TEST MODE: each track type; GARAGE: step the CAR arrow through a class',
    try: 'Tracks: small and local at the top, big and foreign at the bottom, under headings. '
      + 'Cars: slowest to quickest inside each class.',
    wrong: 'A track or car missing, or one that feels in the wrong place.' },
  { id: 'driftscore', added: '2026-12-25', name: 'Drift events: only sliding scores',
    where: 'Test mode, DRIFT: any of the drift tracks',
    try: 'Drive a run gripping round neatly, then one with real slides through the bends. Try an '
      + 'ordinary road car too: it may enter.',
    wrong: 'Points for a clean lap with no slides, or a well drifted run scoring little.' },
  { id: 'climbdriftcars', added: '2026-12-25',
    name: 'Batch 19: hill climb Unlimited ten cars, Drift Pro twelve, seven new cars',
    where: 'Test mode: GARAGE, CLASS HILL CLIMB, TYPE UNLIMITED; CLASS DRIFT, TYPE PRO; the new '
      + 'road cars in CLASS ROAD (GT86, S14, RX-8 in Sports, S550 in Muscle, Escoodo in SUV)',
    try: 'Step the CAR arrow through UNLIMITED: the Normal M20 and Oh-Sella PA30 (own bodies) '
      + 'and the Peak versions of the 405, Quattro, 208, Lanced Evo, Escourt Cosworth and Escoodo '
      + '(fit the race levels for their wing and flares). Step DRIFT PRO for the GT86, S14, '
      + 'RX-8 and Mustung RTR D. Run the drift event (qualifying) with them in the field.',
    wrong: 'A car out of the pixel style, a hill climb car with no big wing at its race levels, a '
      + 'drift car that cannot hold a drift, a car far off the others in pace, or any older car '
      + 'that drives or looks different.' },
  { id: 'getawaylead', added: '2026-12-25',
    name: 'Winning early on the highway needs a bigger lead (150 m)',
    where: 'Any highway race against AI: Story STREET RACES, or Test mode, HIGHWAY, VS AI',
    try: 'Pull away from everyone: the green PULLING AWAY count starts only once the nearest rival '
      + 'is 150 m behind (before: as soon as they were off the screen).',
    wrong: 'The count starting while a rival is just off the screen, or never starting when you '
      + 'are far ahead. Say if 150 m is still too easy or too hard.' },
  { id: 'rallyclubcars', added: '2026-12-25',
    name: 'New rally cars: Junior Rally, Rally4 / R2, Kit car, Group B (23 cars)',
    where: 'Test mode: GARAGE, CLASS RALLY, TYPE JUNIOR RALLY (four cars), RALLY4 / R2 (twelve), '
      + 'KIT CAR 1.5-1.6 L (seven), KIT CAR 2.0 L (eight), GROUP B (nine); the new road cars in '
      + 'CLASS ROAD',
    try: 'Step the CAR arrow through each type and fit the race kit: arches widen, wings appear. '
      + 'Race a rally in one with VS AI, AI CARS: CLASS.',
    wrong: 'A car out of the pixel style or hard to tell from its class mates, a car far slower '
      + 'or faster than its class, a field with a car from another class, or any older car that '
      + 'drives or looks different.' },
  { id: 'moreclimbs', added: '2026-12-25', name: 'More road hill climbs (?moreclimbs=1)',
    where: 'Test link + &moreclimbs=1: TEST MODE, HILL CLIMBS',
    try: 'Four new climbs: Gurston Frown (a short drop, then up; open downland), Hairwood Hill '
      + '(long and twisty, parkland), Lotion Park (a dip mid-way, parkland), Les Danglers (the '
      + 'Swiss climb, 2.6 km, woods, four hairpins). Drive each: line, bales, crowds, finish.',
    wrong: 'A road that kinks or folds, a tree or bale on the road, a cliff in the ground, a '
      + 'start or finish line off the road, a card with no picture or a wrong length.' },
  { id: 'flyfields', added: '2026-12-25', name: 'The Story fly over endless fields (?flyfields=1)',
    where: 'Test link + &story=1&storyhub=1&flylive=1&flyfields=1: STORY, then MAIN MENU from home',
    try: 'STORY: the camera climbs off the menu race and flies on over fields until your home '
      + 'comes up ahead, then comes down on it. MAIN MENU flies back the same way. Try it at '
      + 'night, in rain, both ways up; turn the phone or leave the game in the middle of it.',
    wrong: 'A line across the fields, a jump, a freeze, a fade or blur, trees or hedges popping '
      + 'in, your home or the track arriving half drawn, the menu taking a tap on the way, '
      + 'anything different without the switch.' },
  { id: 'customlock', added: '2026-12-24', name: 'Looks you upgrade to (?customlock=1)',
    where: 'Story link + &customlock=1 (and &stickers=1): GARAGE; FLOGGER adverts',
    try: 'PAINT and STICKERS read NEEDS BODY 4 on a stock car; one BODY upgrade opens both. '
      + 'TIRED and FAIR Flogger cars come with a worn BODY too (looks locked until upgraded).',
    wrong: 'Stickers open while PAINT is locked, a lock that stays after the upgrade, a '
      + 'change to engine or price, anything different with the switch off.' },
  { id: 'stationfix', added: '2026-12-24', name: 'Petrol stations beside the road (?stationfix=1)',
    where: 'Test link + &stationfix=1: HIGHWAY, GETAWAY STOCKHOLM, SINGLE LANE or DUAL C/WAY',
    try: 'Drive past a petrol station: forecourt, pumps and shop stand beside the road, the '
      + 'shop behind the pumps, and the road runs past them.',
    wrong: 'A shop, canopy or pumps on the road, or anything different with the switch off.' },
  { id: 'ailongcall', added: '2026-12-23',
    name: 'A long chained pace note is read in pieces when you are slow (?ailongcall=1)',
    where: 'Test mode: open the link with ?ailongcall=1 on the end (needs the part clips in '
      + 'assets/codriver, listed in docs/specs/pacenotes-partclips.txt); Ikeaflatpack in SNOW',
    try: 'Drive slowly (under 15 km/h on the ice). A call like "SQUARE RIGHT AND JUMP AND HAIRPIN '
      + 'LEFT AND OVER CREST" is now read in pieces: the first corners as you reach them, the '
      + 'jump, hairpin and crest each when they are about 3 s away.',
    wrong: 'A far corner read long before you get to it, a corner never read, two pieces '
      + 'talking over each other, or any change at normal speed or without the switch.' },
  { id: 'stagetiming', added: '2026-12-23',
    name: 'Stage cars home before your green are timed from measured conditions (?stagetiming=1)',
    where: 'Test mode: open the link with ?stagetiming=1 on the end (with ?aityres=1 too); a '
      + 'stage in SNOW (Ikeaflatpack), STAGGERED, VS AI with 20 cars, REALISH',
    try: 'Finish the stage and read the results: the cars that started before you are no longer '
      + 'all quicker than every car behind you by a wide gap on a bad-weather stage; on a dry '
      + 'stage the table reads about as before.',
    wrong: 'Cars that started before you finishing in about the same time in heavy snow as in '
      + 'the dry, minutes between the cars before and after you, or a change on a dry stage.' },
  { id: 'aityres', added: '2026-12-23',
    name: 'The AI fits tyres for the weather, ice, mud and temperature (?aityres=1)',
    where: 'Test mode: open the link with ?aityres=1 on the end; SNOW weather on Ikeaflatpack (or '
      + 'RAIN on any stage), VS AI with 10 or more cars, REALISH',
    try: 'Look at the AI cars (the results show their cars; a stage shows how they cope): on snow '
      + 'and ice most of the field now finish; the fast drivers run snow or ice tyres, the slow '
      + 'ones sometimes stay on road tyres or pick the wrong ones and get stuck; in rain the wet '
      + 'tyres appear; on a dry road nothing changes.',
    wrong: 'The whole field on the same tyre whatever the skill, a car on snow tyres in a dry '
      + 'summer race, a stage car stuck on the first hill in snow every time, or any change at '
      + 'all without the switch.' },
  { id: 'soundvariants', added: '2026-12-22',
    name: 'Sounds vary: every material has 2 or more hits, a rail only scrapes (?soundvariants=1)',
    where: 'Test mode: open the link with ?soundvariants=1 on the end; the TEST GROUNDS alley, '
      + 'or any race with Armco, a tree, walls, tyres and ice',
    try: 'Hit a wall, a bin, a tarp, a hull-like thing, a rock, a tree and a bumper several times: '
      + 'the sound changes between hits. Drive straight into Armco: only the car\'s crash, no rail '
      + 'ring. Scrape down it at speed (shallow angle, fast): the rail scrape. Light, medium and '
      + 'heavy crashes and a tyre thud come in 3 flavours. Tarmac roll and ice have a second '
      + 'recording. A sheep or cow hit calls differently each time.',
    wrong: 'The same sound every time, a rail ring on a head-on hit, any hit with no sound at '
      + 'all, a new sound far louder or quieter than the old ones, a click or gap in the tarmac '
      + 'or ice loop, or any change on the plain link.' },
  { id: 'raceownstats', added: '2026-12-22',
    name: 'Race versions have their own stats; part-built ones race a class down (?raceownstats=1)',
    where: 'Test mode: open the link with ?raceownstats=1 on the end; GARAGE, the Macaren 720S '
      + 'GT3, then UPGRADES, ENGINE',
    try: 'The 720S GT3 shows about 410 kW (the road 720S is 530 kW); the Em3 D, Leon BTCC and '
      + 'Hatch RWD BTCC show their race car\'s power, not the road car\'s. Pick the Impreza WRC (a '
      + 'WRC car from the start), take ENGINE down a level, then race VS AI: the field is 4WD '
      + 'turbo cars, back to WRC when ENGINE goes up again.',
    wrong: 'Any race version showing the road car\'s power instead of its own, a power that drops '
      + 'when ENGINE goes up, a WRC car left in WRC with ENGINE or BODY under its spec, or any '
      + 'other car that reads differently from the plain link.' },
  { id: 'gt3class', added: '2026-12-22',
    name: 'GT3 cars: seven more in the gt / GT3 class (batch 18 chunk 4a), twelve in all',
    where: 'Test mode: GARAGE, CLASS GT, TYPE GT3 (twelve cars); the four new road twins and the '
      + '911 GT3 / M4 Competition in CLASS ROAD',
    try: 'Step the CAR arrow through GT3: the AMG GT3, 720S GT3, R8 LMS, Continentle GT3, 488 '
      + 'GT3, NSX GT3 and Corvett Z06 GT3 with their GT kit (flares, wing). Race a circuit in one '
      + 'with VS AI, AI CARS: CLASS: the field is GT3 cars. The 720S GT3 is quicker than the '
      + 'others (its road car is stronger than its GT3 version): say if it reads wrong.',
    wrong: 'A car out of the pixel style, a class with a non-GT3 car in it, a field of mixed '
      + 'classes, a car far off the others in pace, or an older car that changed.' },
  { id: 'rxsupercars', added: '2026-12-22',
    name: 'RX Supercars: seven more in rx / Supercar (batch 18 chunk 4b), seven new road twins',
    where: 'Test mode: GARAGE, CLASS RX, TYPE SUPERCAR (twelve cars); the seven road twins in '
      + 'CLASS ROAD (Hatch / Saloon)',
    try: 'Step the CAR arrow through RX SUPERCAR: the 208 WRX, Focust RS RX, Velostar RX, Dartt '
      + 'RX, WRX STI RX, Meggarn Arr-Ess RX and Aye1 RX, each with its flares, scoop and wing. '
      + 'Race an RX track in one with VS AI, AI CARS: CLASS: the field is RX cars. In ROAD find '
      + 'the seven road twins: the Pugoat 208 GTi, Fjord Focust RS Mk3, Hiyundai Velostar Turbo, '
      + 'Doge Dartt GT, Subaroo WRX STI, Renolt Meggarn Arr-Ess and Ordi Aye1.',
    wrong: 'A car out of the pixel style, a Supercar a lot slower or faster than the Fiester RX '
      + 'and the other RX cars, a mixed-class RX field, or any older car that drives or looks '
      + 'different.' },
  { id: 'interlagos', added: '2026-12-22',
    name: 'Interlagoon: the Interlagos Grand Prix circuit (Sao Paulo) at 1/2 (2.2 km), hilly, '
      + 'anticlockwise, gravel at the slow corners',
    where: 'Test link + &interlagos=1: TRACK SELECT, F1 CIRCUITS, Interlagoon',
    try: 'A lap: the pit straight and the pits on the left, downhill to the Senna S, the Curva do '
      + 'Sol, the long Reta Oposta, the Descida do Lago, the Ferradura, the Pinheirinho hairpin, '
      + 'the Bico de Pato, the Mergulho, the Juncao and the climb back to the line; then a race '
      + 'with the AI. Look at the stands, the catch fences and the hill.',
    wrong: 'A barrier across the road, a car stuck or leaving the road at the same spot every '
      + 'lap, buildings or trees on the road, the pit lane not joining the track, the climb '
      + 'or the drop looking wrong, anything different with the switch off.' },
  { id: 'imola', added: '2026-12-22',
    name: 'Imolasses: the Imola Grand Prix circuit (Italy) at 1/2 (2.5 km), up and down hill, '
      + 'anticlockwise, the river and the park beside it, gravel at the corners',
    where: 'Test link + &imola=1: TRACK SELECT, F1 CIRCUITS, Imolasses',
    try: 'A lap: the pit straight and the pits, the Tamburello chicane, the Villeneuve chicane, '
      + 'the Tosa hairpin, the climb to Piratella, the Acque Minerali, the Variante Alta, the drop '
      + 'through Rivazza 1 and 2 and back to the line; then a race with the AI. Look at the '
      + 'stands, the gravel, the river and the trees in the park.',
    wrong: 'A barrier across the road, a car stuck or leaving the road at the same spot every '
      + 'lap, buildings or trees on the road, the pit lane not joining the track, the climb '
      + 'or the drop looking wrong, anything different with the switch off.' },
  { id: 'btccclass', added: '2026-12-22',
    name: 'BTCC cars: eight more in touring / BTCC (batch 18 chunk 3); the WRC cars quicker',
    where: 'Test mode: GARAGE, CLASS TOURING, TYPE BTCC (twelve cars); the six new road twins and '
      + 'the Corolla GR Sport in CLASS ROAD; RALLY / WRC for the WRC change',
    try: 'Step the CAR arrow through BTCC: the Leeon, BMV 125Aye, 330i G20, Civvic Tourer, '
      + 'Levvorg, Avensiss, Em-Gee Six and Aye-Class, each with its touring kit (flares, lip, '
      + 'wing). Race a circuit in one with VS AI, AI CARS: CLASS: the field is BTCC cars. In '
      + 'RALLY / WRC the twelve WRC cars are now quicker than the 4WD TURBO cars (check on a '
      + 'rally stage).',
    wrong: 'A car out of the pixel style, a class with a non-touring car in it, a WRC car that '
      + 'is slower than a Rally2 car, a BTCC field of mixed classes, or any older car that drives '
      + 'or looks different.' },
  { id: 'rally2class', added: '2026-12-22',
    name: 'Rally2 / Group A cars: eight more in the 4WD TURBO class (batch 18 chunk 2)',
    where: 'Test mode: GARAGE, CLASS RALLY, TYPE 4WD TURBO (twelve cars); the three new road twins '
      + 'in CLASS ROAD (Subaroo Impreza Turbo 2000, Fjord Escourt RS Cosworth, Folksvagon Pollo '
      + 'GTEye)',
    try: 'Step the CAR arrow through 4WD TURBO: the Evo VI, Silica ST205, Impreza and Escourt '
      + 'Group A cars, the Fiester and Pollo GTEye R5, the GR Yawris Rally2 and the i20 Coupay '
      + 'R5, each with its race kit. Pick the Fiester, GR Yawris or i20 Coupay: they list in '
      + 'more classes (Rally4, WRC, 4WD turbo). Race a rally stage in one with VS AI, AI CARS: '
      + 'CLASS: the field is 4WD turbo cars. The road twins are for sale in Story.',
    wrong: 'A car that looks like another or out of the game\'s pixel style, a field of mixed '
      + 'classes, a pick that jumps to another version, a WRC car slower than these (the WRC '
      + 'cars are known to be a little slower at the moment: say if it reads wrong), or any '
      + 'older car that drives or looks different.' },
  { id: 'hwnonum', added: '2026-12-21',
    name: 'Highway AI wear no race numbers',
    where: 'Test link + &hwnonum=1: a HIGHWAY race with AI',
    try: 'Race on the highway: the AI cars have no race number on them, the same as your car. On '
      + 'a circuit or stage the AI still wear their numbers.',
    wrong: 'A number on an AI car on the highway, or numbers missing in an organised race.' },
  { id: 'flogger2', added: '2026-12-21',
    name: 'Flogger step 2: own several cars, SELL, TEST DRIVE',
    where: 'Test link + &story=1&storyhub=1&storybank=1&flogger=1: STORY, BUY & SELL',
    try: 'Buy the same model twice: two cars. GARAGE lists only your Story cars, each at the '
      + 'levels it was advertised with. SELL shows an offer by condition; confirm once: BANK has a '
      + '"Flogger sale" line and the car goes. TEST DRIVE: the endless highway in that car, wreck '
      + 'it, HOME comes back to the advert, nothing kept.',
    wrong: 'Test mode\'s car in the Story garage, money not matching, a sold car still at home, a '
      + 'test drive that costs money, wears tyres or changes your car, a clipped strip.' },
  { id: 'wrcclass', added: '2026-12-21',
    name: 'The WRC class: twelve WRC cars (batch 18 chunk 1), six with new road twins',
    where: 'Test mode: GARAGE, CLASS RALLY, TYPE WRC (twelve cars), or the six road twins in '
      + 'CLASS ROAD (Citrone See4 VTS, Mitsubushy Lanced Evo IX, Skode Flabia vRS, Fjord Focust '
      + 'RS, Toyoter GR Yawris, Hiyundai i20 Coupay)',
    try: 'Step the CAR arrow through TYPE WRC: each car shows its WRC name and sprite, with its '
      + 'WRC kit (flares, wing, flaps). Race a rally stage in a WRC car with VS AI (AI CARS: '
      + 'CLASS): the field is all WRC cars. Pick the Fiester, Xsarah, DeeEss3 or Pollo: they now '
      + 'list in more than one class (the WRC beside their old one). Each road twin races as a '
      + 'road car and, picked in the WRC list, as its WRC car.',
    wrong: 'A WRC car that looks like another car or a sprite out of the game\'s pixel style, a '
      + 'class with other cars in it, a car listed twice in one class, a field of mixed classes, '
      + 'a WRC car that is slower than a Rally2 car, a pick that jumps to another version of the '
      + 'car, a pit or fuel change, or any older car that drives or looks different.' },
  { id: 'testgrounds2', added: '2026-12-21',
    name: 'Bigger test grounds: every surface and object in the Bowling Alley, a huge Rough Patch',
    where: 'Test link + &testgrounds2=1: TEST MODE > TEST GROUNDS > SURFACE BOWLING ALLEY and '
      + 'THE ROUGH PATCH',
    try: 'Alley: one lane per surface, a labelled row of objects, props and barriers to drive '
      + 'into at the end. Rough Patch: hills, hollows, a pit, jumps, washboards and every '
      + 'grass, mud, sand, gravel, dirt, salt and snow; a sign at each hill and dip shows its '
      + 'height in metres.',
    wrong: 'A surface or kind with no lane, a label on the wrong thing, a sign that does not '
      + 'match the hill, a solid in the way of a lane, the level slow or stuttering.' },
  { id: 'flogger', added: '2026-12-21',
    name: 'Story FLOGGER: buy a used car from the swiped adverts',
    where: 'Test link + &story=1&storyhub=1&storybank=1&flogger=1: STORY, then BUY & SELL '
      + 'on the home (or tap the empty pitch)',
    try: 'One advert at a time: the car, price, condition, time left, its figures and the five '
      + 'levels with what is fitted or worn. Swipe left or press PASS to skip, swipe right or '
      + 'press SAVE to keep it (SAVED lists them). BUY shows the sums; with too little money it '
      + 'says so and points at BARCLUNKS LOANS. Confirm: the car stands on your pitch and BANK has '
      + 'a "Flogger - car" line. Come back later: the adverts stay the same until they end (SOLD '
      + 'or TAKEN DOWN) and new ones replace them. The save code keeps your car.',
    wrong: 'A swipe that jams the page scroll or fires by accident, text cut off or overlapping on '
      + 'a phone either way up, a button under 44 px, money not matching the sums, no BANK line, '
      + 'the car missing from the pitch, the adverts changing on every visit, anything different '
      + 'without the switch.' },
  { id: 'sponsorboards', added: '2026-12-21',
    name: 'Sponsor boards: the trackside adverts show the approved sponsors\' board art',
    where: 'Any link + &sponsorboards=1: a rally stage, a circuit with a venue, the endless road',
    try: 'Drive past the boards (tyre brands, fuel stations, sponsors). Each shows a sponsor\'s '
      + 'picture, the same one every visit. FINISH, STOP, exit signs and place names stay as '
      + 'they are. Look at a board on a bend: it should be smooth, not speckled.',
    wrong: 'A board blank or the plain label where an advert should be, a sponsor name that '
      + 'changes between visits, speckle on a slanted board, a slower frame rate, anything '
      + 'different without the switch.' },
  { id: 'storybank', added: '2026-12-21',
    name: 'Story bank: BARCLUNKS, your payments and loans',
    where: 'Test link + &story=1&storyhub=1&storybank=1: STORY, then BANK on the home',
    try: 'BANK opens BARCLUNKS: your balance, your payments (the Story start money first), a '
      + 'LOANS button. LOANS shows the limit your rep sets and three terms with the amount, the '
      + 'share of each prize and the total to repay; tap one, read the question, TAKE THIS LOAN. '
      + 'The money arrives at once, the strip shows the LOAN, the payments list has it. PAY OFF '
      + 'EARLY greys out until you can afford it. Prizes do not repay it yet (no prizes yet).',
    wrong: 'Text cut off or overlapping on a phone either way up, a button under 44 px, the '
      + 'loan figure in the strip not matching, two loans at once, anything that looks like a '
      + 'real bank, anything different without the switch.' },
  { id: 'storymoney', added: '2026-12-22',
    name: 'Story garage buys: parts and tyres cost money, are kept on the car, sell back',
    where: 'Test link + &story=1&storyhub=1&storybank=1&storymoney=1: STORY, GARAGE, UPGRADES',
    try: 'Pick a level above the fitted one: the button reads BUY LEVEL n with the price and the '
      + 'line shows your money. Buy it: the money drops by that price, the part stays on the car '
      + 'after you leave and after a reload, and BANK lists it (ENGINE level 6 - the car). Pick a '
      + 'level below the fitted one: SELL BACK pays half of what it cost (less for a part the '
      + 'car came with). A '
      + 'level you cannot afford is greyed with its price. TYRES: no TRY - the button BUYS the set '
      + 'you look at (at least £30), and the set it replaces goes on YOUR TYRE RACK, shared by all '
      + 'your cars (20 sets in the caravan). FIT puts a rack set back for free; SELL sells it to '
      + 'SPUM for half its price x the tread left; a full rack sells the oldest (BANK: Auto-sold '
      + 'to SPUM). SPUM PART-WORN in the SPUM tyres opens today\'s 4 used sets (tread bar, price, '
      + 'NO FIT where it does not suit); buying one fits it. The stock changes at your midnight. '
      + 'THE RACK AT HOME: every set on the rack stands outside your home as a stack of 4 tyres '
      + '(tidy rows between the car and the caravan; TYRE RACK shows them): buy, fit or sell a set '
      + 'and the stacks follow at once; a worn set is greyer. The Test garage is still free.',
    wrong: 'A price that does not match the one the Test garage shows, money that does not '
      + 'match the BANK list, a part or tyre set that is gone after leaving, a rack that does '
      + 'not add up, SPUM stock that changes on a reload, debt from a purchase, text cut off '
      + 'on a phone either way up, a highway run in another car than yours, wear that does not '
      + 'carry to the next run, a pay or rep that is wrong or paid twice, the '
      + 'offer changing on a reload, a stack in the car\'s way or on the road, a stack count that '
      + 'differs from the rack, anything different without the switch.' },
  { id: 'storyevents',
    added: '2026-12-24', name: 'Story roads by rep, street race classes, the events list',
    where: 'Test link + &story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&storyevents=1',
    try: 'First run: the countryside INTERSTATE. Early offers mostly INTERSTATE, some MOTORWAY; '
      + 'WALLED from 150, DUAL and SINGLE LANE from 250, STOCKHOLM 300, DEAF VALLEY 500 (a rare '
      + 'early one is GENTLE). Street races ask only for classes your rep opened. EVENTS has a '
      + 'row per type: open one, then an event. All but PARKING and DRIFT start (&ards=1 opens '
      + 'the ARDS ones): a series card; START ROUND 1 takes the fee once and races round 1 against '
      + 'the event\'s own cars (hills, rallies: one run, rivals already up the road); ACCEPT pays '
      + 'the prize, points and standing; after the last round the bonus; the next START is SEASON '
      + '2 at half pay. A top-3 finish puts a cup on the event, with your best and last finish. '
      + 'TRACK DAY: pick a track; PAUSE > HOME bills the damage.',
    wrong: 'An early hard run with heavy traffic, GT or F1 asked at low rep, clipped event text, '
      + 'an offer changing on a reload, anything different without the switch.' },
  { id: 'moveover', added: '2026-12-25', name: 'Traffic makes way for police',
    where: 'Test link + &moveover=1, any highway, 2 stars', try: 'Cars ahead of police ease off '
      + 'or speed up for a gap on the left or tuck in; oncoming cars keep in. They chase drunks.',
    wrong: 'A car cutting into another or off the road, drunks making way early.' },
  { id: 'hwtraffic', added: '2026-12-22',
    name: 'Test highway: TRAFFIC MIX and TRAFFIC DRIVING pickers',
    where: 'Test link + &hwtraffic=1: TEST MODE, a highway, setup',
    try: 'Under the TRAFFIC and LITTER sliders are two buttons, TRAFFIC MIX and TRAFFIC DRIVING; '
      + 'a tap steps to the next choice. MIX: TODAY\'S, MORE VANS, MORE LORRIES, MORE BUSES, MORE '
      + 'QUICK CARS. DRIVING: TODAY\'S, SLOW AND STEADY, FAST, SUDDEN LANE CHANGES, DRUNK '
      + 'DRIVERS (slightly drunk weave a little; very drunk weave wide over the lines; asleep '
      + 'drift aside, jerk back, may hit what is there), HESITANT (uneven speed, late lane '
      + 'changes). Watch the road: the choice shows in who is on it and how they drive.',
    wrong: 'A button that does nothing, text cut off or overlapping on a phone either way up, a '
      + 'drifting car you cannot read or avoid, traffic crashing into itself, any change with '
      + 'both on TODAY\'S or without the switch.' },
  { id: 'trafficlife', added: '2026-12-22',
    name: 'Highway traffic shifts with the hour and the season',
    where: 'Test link + &trafficlife=1: any highway (START HOUR in the setup picks the time)',
    try: 'Drive a highway at 02:00 and at 13:00. Late at night and in the early hours a few cars '
      + 'weave slowly across their lane over the lines (drifting drivers) and a few drive '
      + 'hesitantly; by day there are more lorries, on the morning and evening commute more '
      + 'vans; winter traffic is a little slower with bigger gaps. The shift is small: the road '
      + 'should look like today\'s most of the time.',
    wrong: 'A different road without the switch, a drifter that cannot be seen or passed, '
      + 'traffic crashing into itself, the racing AI changed, lorries or odd drivers in a clump.',
  },
  { id: 'hudrig', added: '2026-12-24',
    name: 'Camera: your car and its trailer kept clear of the buttons, centred on the highway',
    where: 'Test link + &hudrig=1&towing=1: TEST MODE, a highway, then a circuit; towing in the '
      + 'garage; try a phone upright and on its side',
    try: 'Drive with a caravan or a trailer, and without: on the highway the car and its trailer '
      + 'sit in the middle between the buttons and the pedals, never under them, through the '
      + 'bends too; on a circuit they stay clear of the buttons and the pedals as you steer.',
    wrong: 'Any part of the car or its trailer under a button, a panel or a pedal, a car that '
      + 'sits to one side on the highway, the view jerking or zooming oddly as a bend comes, '
      + 'anything different with the switch off.' },
  { id: 'storyhub', added: '2026-12-22',
    name: 'Story hub: YOUR HOME, a caravan on a holiday park, and the fly there over real scenery',
    where: 'Test link + &story=1&storyhub=1: STORY (start a new one, then it lands at home)',
    try: 'STORY: the menu pieces slide off the screen one after another while the menu race zooms '
      + 'out and flies off, blurring; the race track runs on into real game scenery seen from high '
      + 'up (one of four at random: race circuits, a town and harbour, the desert, forest stages) '
      + 'that travels past while the home loads; then fields and hedgerows and the camera comes '
      + 'down on your home, the blur clearing, and the home menu rocks in. Try it a few times to '
      + 'see each scenery. Look at the park, the rows of caravans, the lamps at night. EVENTS > '
      + 'LICENCES holds the Test Centre missions; GARAGE zooms in (add &hubcar=hatch-rwd to see a '
      + 'car parked); BUY & SELL and BANK say they come next; MORE has the save code, restart and '
      + 'homes (the NEXT HOME bar is only on the HOMES screen, with the rep each home opens at: 0, '
      + '200, 400, 600, 800, 1,000; the home screen has the plain caption, no white arrow and no '
      + 'TAP YOUR CAR hint); MAIN MENU (in the home, or in an event pause menu) does the same move '
      + 'back to the menu race.',
    wrong: 'A loading screen, the old level and the new one showing one after the other, the '
      + 'scenery freezing or stuttering while the level loads, a grey gap or a fence at the edge '
      + 'of the race track, the scenery moving at a different speed from the track, a stutter, '
      + 'the menu pieces fading instead of sliding, the move too short to follow, '
      + 'text overlapping or off the screen, the car '
      + 'moving by itself, the menu hiding the pitch, anything different without the switch.' },
  { id: 'flylive', added: '2026-12-22',
    name: 'The Story fly over the live game',
    where: 'Test link + &story=1&storyhub=1&flylive=1: STORY, then MAIN MENU from the home',
    try: 'STORY: the camera lifts off the live menu race and zooms out, then at the top the view '
      + 'glides on and melts into your home below it - the same time of day and weather - and the '
      + 'camera comes down onto your caravan. MAIN MENU flies back the same way to the track you '
      + 'left. Beyond every level is farmland now (fields of grass and crops, hedges, woods, the '
      + 'odd lane) in place of the grey nothing. Try it at night and in rain, both ways up, a few '
      + 'times.',
    wrong: 'A stutter or freeze at the moment the view melts from one place to the other, a jump, '
      + 'the old view stopping dead before it fades, a grey or black edge, blur, a loading pause, '
      + 'blocky blurred ground tiles before the landing sharpens, the day or the weather changing '
      + 'on the way, the countryside in a race looking odd at the edge, anything different without '
      + 'the switch.' },
  { id: 'compassfinish', added: '2026-12-21',
    name: 'Dakar compass: after the last gate it points to the finish line',
    where: 'Test link + &compassfinish=1: any Dakar stage',
    try: 'Drive through every gate; once the last one is passed, the compass needle turns to '
      + 'the finish line and follows it until you cross. Before that it points to the next '
      + 'gate as now.',
    wrong: 'The needle gone or frozen after the last gate, pointing somewhere other than the '
      + 'finish, still showing after the finish, or a gate skipped by the needle.' },
  { id: 'albertpark', added: '2026-12-21',
    name: 'Albert Spark: the Albert Park street circuit round the lake at 1/2 (2.6 km), walls '
      + 'close to the road, gravel at the slow corners',
    where: 'Test link + &albertpark=1: TRACK SELECT, F1 CIRCUITS, Albert Spark',
    try: 'A lap: the pit straight and the pits on the lake side, the first right-left, the long '
      + 'run up the west of the lake, the hairpin at the north end, down Lakeside Drive, the '
      + 'three corners back onto the straight; then a race with the AI. Look at the lake, the '
      + 'park trees and the stands.',
    wrong: 'A barrier across the road, a car stuck or leaving the road at the same spot every '
      + 'lap, trees or stands on the road, the lake across the road, the pit lane not joining '
      + 'the track, anything different with the switch off.' },
  { id: 'hwcards', added: '2026-12-20',
    name: 'Endless roads: all 15 road cards are hand-made pictures, no painted fallback',
    where: 'Test link + &hwcards=1: TEST MODE > ENDLESS ROADS, open each of the 3 sceneries; also '
      + 'once with the phone offline after the first load if you can',
    try: 'Each scenery card and its 5 road cards (motorway, interstate, dual c/way, walled, '
      + 'single lane) is a small pixel picture of that road in that scenery: the lane count, '
      + 'the barrier or open strip in the middle, the walls on WALLED, the winding single lane. '
      + 'No car in any picture. The picture is there on the first frame.',
    wrong: 'A card that shows the wrong road (lanes, walls, median), a plain dark card with only '
      + 'its name (picture failed), a flash of a painted road before the picture, a different '
      + 'card size or shifted text, anything different with the switch off.' },
  { id: 'pitsall', added: '2026-12-22',
    name: 'Pit stops for a long bus or rig (box rule, boxes it lies across, portrait menu)',
    where: 'Test link + &pitsall=1: a venue with a pit lane (Brands Snatch), PIT STOPS: ON, '
      + '5 laps, in a Mershady Citarro, a Skool bus or a Routemonster',
    try: 'Drive in to your box and stop: the PIT STOP menu should open as it does for a car; '
      + 'CONFIRM & GO, then GO and away down the lane. Without the switch these long buses never '
      + 'open the menu (they overhang the 5 m box). With AI in the race and a bus or a rig in the '
      + 'field, the boxes a long one lies across stay empty (the others are given boxes clear of '
      + 'it). The PIT STOP menu on a portrait phone: every line and button inside the panel.',
    wrong: 'Two cars lying across one box, a car sent into a box a bus or trailer overhangs, text '
      + 'cut or a button past the panel edge in the menu; also: '
      + 'the menu opening while the bus is still well short of the box or in the lane behind '
      + 'it, any change for a hatch, a truck or a rig, anything different with the switch off.' },
  { id: 'wideline', added: '2026-12-20',
    name: 'AI that pushes: wide lines, later braking by skill, push moments (circuits and stages)',
    where: 'Test link + &wideline=1: Sillystone from the grid (the pole car down the start '
      + 'straight into the left bend at its end), then Thruston, Moanaco, a tarmac stage and an '
      + 'oval (rolling start), with a full field; also once in the wet (&rain=1)',
    try: 'Watch the front cars: they should use more of the road through the tight and medium '
      + 'corners, carry a little more speed and be a little quicker round (about half to one '
      + 'percent a lap in the numbers). The better drivers brake a little later than the weaker '
      + 'ones, and now and then a car pushes harder through one corner (a late brake, a faster '
      + 'bend) and then settles; never in the wet or with a car right in front. The Sillystone '
      + 'kink after the start straight: the pole car brakes for it no harder than the plain '
      + 'game (not a much lighter brake: the first brake is about the same, 0.6 to 1.0 g). '
      + 'Watch the single-seaters at that kink: they now brake without locking their wheels (no '
      + 'smoke or straight-on slide under braking) and run at the limit there; the lap times are '
      + 'the same or quicker. On the hill climb the car crosses the finish line at nearly the '
      + 'plain game\'s speed (a little lifted for the run-out).',
    wrong: 'More cars off the road or spinning at the kink or at corner exits than the plain '
      + 'game (single-seaters most of all), a car braking so late it overshoots a bend, a '
      + 'push that ends in a spin, more contact in packs through a bend, the wet looking '
      + 'different from the dry (no pushes in the wet), the highway lanes or a drift event '
      + 'looking different, anything different with the switch off.' },
  { id: 'licacc', added: '2026-12-21',
    name: 'The driving licence card in ACCOLADES, with helmet colours',
    where: 'Test link + &story=1&licacc=1: STORY, DRIVING TEST, then SETTINGS > ACCOLADES',
    try: 'Before the licence, ACCOLADES shows DRIVING LICENCE: LOCKED, PASS THE DRIVING TEST. Pass '
      + 'Mission 5: the sheet has COLLECT YOUR LICENCE. It shows the pink card with your Story '
      + 'name, a number RAC3R-race number-the game day, and two rows of colours: pick the helmet '
      + 'and the visor, DONE. In ACCOLADES the card sits at the top; CHANGE HELMET picks again. '
      + 'The picks stay after a reload and in a SAVE CODE. Without &licacc=1 nothing is added.',
    wrong: 'no card after the licence, a wrong or empty name, a blurry card, colours that do not '
      + 'stay, text outside the card, anything shown without &licacc=1.' },
  { id: 'story', added: '2026-12-21',
    name: 'Story, stage 1: its own save, the start, the save code and the Test mode gate',
    where: 'Test link + &story=1: the main menu',
    try: 'TEST MODE is greyed. Tap STORY: pick a difficulty (each shows its start money), CONFIRM '
      + '(locked after). Type a name, pick a number, START. You land on a plain STORY screen '
      + '(money, rep, licences). SAVE CODE: COPY it, then paste it into the box and LOAD (it asks '
      + 'before replacing). RESTART STORY: it asks, keeps only licences, lets you change the '
      + 'difficulty. BACK to the main menu: TEST MODE opens but shows only the Test Centre. '
      + 'DRIVING TEST starts a mission and does the same. Settings, Accolades, Credits always '
      + 'open. Pass Mission 5 (the driving test): the sheet says DRIVING LICENCE EARNED, TEST MODE '
      + 'opens fully and STORY shows LICENCES: DRIVING. Open the mission list: each mission you '
      + 'passed is blue with a tick and PASSED, the test says LICENCE HELD; they can still be '
      + 'played again. Add &indcancel=1: an indicator goes off only after a real turn and '
      + 'the wheel coming back, never while you are still turning that way. Without '
      + '&story=1 the menu is as before.',
    wrong: 'a passed test with no licence, a passed mission not ticked (or ticked in orange), the '
      + 'licence lost after failing the test again, the indicator going off mid-turn or '
      + 'staying on for ever after a turn, TEST MODE open before you tried Story, other tracks '
      + 'listed before the licence, the '
      + 'difficulty changeable without a restart, a code that breaks the game when pasted wrong '
      + '(it should only say why), your name or number lost, Test mode records mixed with Story.',
  },
  { id: 'linevary', added: '2026-12-17',
    name: 'Laid tracks follow where the AI really drives: a few close lines and the odd off, and '
      + 'they are in place before the fly-in',
    where: 'Test link + &tracks=1&linevary=1: a Dakar stage (the salt lake, Dakar 6), Ouninpohja, '
      + 'with a full field and you near the back',
    try: 'On the loading screen the bar now also covers the tracks. Watch the fly-in: the earlier '
      + 'cars\' tracks are already on the ground, nothing pops in. On the stage: the tracks run '
      + 'in a few close, steady lines like the real field, here and there one car\'s track '
      + 'swings out wide and back smoothly (an off). Live driving is as without the switch.',
    wrong: 'Tracks arching or swerving like chicanes, loops, every track exactly the same, '
      + 'marks appearing late as you arrive, a clearly longer loading screen, anything different '
      + 'in how the cars drive, tracks on a circuit.' },
  { id: 'tracks', added: '2026-12-17',
    name: 'Tyre tracks as one system: every car\'s tracks are there when you arrive and change '
      + 'the ground',
    where: 'Test link + &tracks=1: any rally stage (Ouninpohja, a Dakar stage) as a stage with '
      + 'cars started before you',
    try: 'Drive the stage. Ruts of the cars ahead are on the road far ahead as well as near, '
      + 'where they drove; the ground there is already worn (ruts, swept gravel, Dakar salt '
      + 'turned to mud); the older the car, the fainter its marks (oldest first); a car '
      + 'started 5 or more starts (30 s) before you still shows its tracks: ruts in loose ground '
      + 'last about 20 minutes, rubber on tarmac about 7; a car still on the stage lays marks '
      + 'live. Reset behind a far car: its marks are there. Try a small '
      + 'screen and a wide one.',
    wrong: 'Road ahead bare of any earlier car\'s tracks, marks that all vanish together, tracks '
      + 'that never fade or pile up grey, a worn line only '
      + 'where cars are now, a stutter as you near the cars, a rut that behaves '
      + 'differently from your own, or anything different with the switch off.' },
  { id: 'tcmissions2', added: '2026-12-16',
    name: 'Test Centre: the missions get harder, and the full TEST (mission 5)',
    where: 'Test link + &tcmissions2=1: TEST GROUNDS, TEST CENTRE, MISSIONS',
    try: 'The list is now 1 pull away, 2 the lap, 3 the cone slalom, 4 parking, 5 THE TEST. '
      + 'Each starts where a lesson would: 1 parked in a forecourt bay (pull out, turn right, '
      + 'stop in the box), 2 on the ring road, 3 on the cone course, 4 on car park A\'s entrance '
      + 'road by the service road, 5 at the kerb of the service road facing the T. Mission 3: '
      + 'only cones, no painted line: weave one side, then the other, then drive forward and '
      + 'stop in the painted box (no reversing). Mission 5 (with the blue signs, without the '
      + 'examiner): left at the T, over the zebra, the 2nd exit at the roundabout, stop in the '
      + 'hill box and pull away, the 3rd exit at the next roundabout, right into Park Street, '
      + 'reverse into the marked bay, back by the spine and the 1st exit, right to the office, '
      + 'stop in its box. The ONLY speed limit is 30 mph, on white 30 signs beside the road: no '
      + 'speed is set at the zebra or the roundabouts (take them slowly enough to give way: '
      + 'there are no walkers at the zebra yet). A hit, RESET, a knocked cone, over 35 mph for a '
      + 'second or off the road fails at once; five minor faults (over 30 mph, rolling back on '
      + 'the hill, a brushed cone, a crooked park) fail it. Fail 5 and you resit 5 only. When a '
      + 'card stops the game (the first rules, the hill start) the sounds go quiet too and come '
      + 'back when you close it.',
    wrong: 'Not knowing where to turn, a sign in the road, a minor listed that you did not '
      + 'commit (above all a speed one on a slow zebra or roundabout), a speed fault where no '
      + '30 sign or word of the examiner told you the limit, engine or tyre sound while a card '
      + 'is up, a start that is not on a road, at a junction or in a bay, a fail with the wrong '
      + 'reason on the sheet, the sheet text overlapping or cut off, or anything different with '
      + 'the switch off.' },
  { id: 'tcexaminer', added: '2026-12-16',
    name: 'Test Centre: the examiner speaks, UK road paint, and keeping left is tested',
    where: 'Test link + &tcmissions2=1&tcexaminer=1: TEST GROUNDS, '
      + 'TEST CENTRE, MISSIONS, 5 (THE TEST)',
    try: 'Mission 5 (THE TEST): an EXAMINER box gives each instruction (PULL AWAY AND KEEP '
      + 'LEFT, TURN LEFT, SECOND EXIT...). A wrong turn: he sends you back, the test carries on. '
      + 'Signal (arrows or Q / E) before each turn, exit, pull-up and move-off: forgetting is a '
      + 'minor, the wrong side an ADVICE line; signal minors alone never fail. Over the centre '
      + 'line 1 s is a minor; wrong side 3 s or wrong way round a roundabout fails. Lessons 1-4: '
      + 'a TEACHER box guides every step, judges nothing new; boxes go after a reading time; at '
      + 'night (&night=0.8) the first line says PUT YOUR LIGHTS ON.',
    wrong: 'An instruction naming two junctions, a turn as told that never counts, silence after '
      + 'a wrong turn, a signal minor you did not earn, a box over the road or a control, a line '
      + 'wrong for where you are, a box gone too soon, any change with the switch off.' },
  { id: 'tclayout4', added: '2026-12-20',
    name: 'Test Centre round 4: ring roundabouts head-on, west crossroads, hammerheads, UK paint',
    where: 'Test link + &tcmissions2=1&tcexaminer=1&tclayout4=1: TEST GROUNDS, TEST CENTRE',
    try: 'DRIVE THE RING: each of its four roundabouts (west, north, east, south) is now a normal '
      + 'roundabout on a straight road: the road comes straight at it with a give-way line and '
      + 'turns left onto it, no weaving off to the side. WEST: the little roundabout is gone; the '
      + 'feeder, Oak Close, Elm Road and the west road meet in a plain crossroads. The four little '
      + 'round turning loops in open tarmac are gone; the stub off the cross road, the west road '
      + 'end and Oak Close\'s cul-de-sac end in a hammerhead (a T to reverse into). MARKINGS: look '
      + 'at every junction by day and at night: no Y-shaped arrow, no grey squares; give-way is '
      + 'two dashed lines and a triangle, a STOP line and the word only at a STOP sign. '
      + 'MISSIONS (with the examiner): after the hill start stop and the parallel park he says '
      + 'STAY THERE A MOMENT (2.5 s), then MOVE OFF WHEN YOU ARE READY.',
    wrong: 'A roundabout you cannot join or leave smoothly, a road edge that steps or bulges at a '
      + 'junction, a learner car stuck or going the wrong way at the west crossroads or a '
      + 'hammerhead, a marking that is not what the UK uses, a mission route that no longer '
      + 'works, or anything different with the switch off.' },
  { id: 'redbullring', added: '2026-12-22',
    name: 'Red Bullock Ring: the Red Bull Ring GP circuit (Spielberg) at 1/2 (2.2 km), the '
      + 'steep climb to the Remus hairpin and the long way down',
    where: 'Test link + &redbullring=1: TRACK SELECT, F1 CIRCUITS, Red Bullock Ring',
    try: 'A lap: the start straight and the pits, the uphill right at Turn 1, the climb to the '
      + 'Remus hairpin, the long straight down to Schlossgold, the downhill corners, the last two '
      + 'right-handers back onto the straight; then a race with the AI. Look at the hillside, the '
      + 'woods, the stands and the tyre walls.',
    wrong: 'A barrier across the road, a car stuck or leaving the road at the same spot every '
      + 'lap, trees or stands on the road, the pit lane not joining the track, a hill that '
      + 'throws the car or the camera, anything different with the switch off.' },
  { id: 'zandvoort', added: '2026-12-22',
    name: 'Zandvroom: the Circuit Zandvoort GP circuit (the Netherlands) at 1/2 (2.1 km), in the '
      + 'dunes, with the two banked corners',
    where: 'Test link + &zandvoort=1: TRACK SELECT, F1 CIRCUITS, Zandvroom',
    try: 'A lap: the start straight and the pits, the Tarzan hairpin, the banked Hugenholtz '
      + 'corner, the Hunserug, the long right at Slotemaker, Scheivlak, the Masters bends, the '
      + 'back straight, the Hans Ernst chicane and the banked last corner onto the straight; '
      + 'then a race with the AI. Look at the sand, the gravel beds, the stands and the dunes.',
    wrong: 'A barrier across the road, a car stuck or leaving the road at the same spot every '
      + 'lap, trees or stands on the road, the pit lane not joining the track, a banked corner '
      + 'that throws the car or the camera, anything different with the switch off.' },
  { id: 'montreal', added: '2026-12-22',
    name: 'Notre-Dam: the Circuit Gilles Villeneuve GP circuit (Montreal, Canada) at 1/2 (2.2 km), '
      + 'a flat island circuit with the rowing basin beside the back straight',
    where: 'Test link + &montreal=1: TRACK SELECT, F1 CIRCUITS, Notre-Dam',
    try: 'A lap: the long start straight and the pits, the Senna S and the hairpin after it, the '
      + 'chicanes, the esses, the L\'Epingle hairpin, the long back straight beside the Olympic '
      + 'Basin, the final chicane and the Wall of Champions on its exit; then a race with the AI. '
      + 'Look at the water (the basin and the St Lawrence round the island), the concrete walls '
      + 'close to the road, the stands and the pit building.',
    wrong: 'A barrier across the road, a car stuck or leaving the road at the same spot every '
      + 'lap, trees or stands on the road, the pit lane not joining the track, water on the road '
      + 'or across a corner, the hairpin cut short, anything different with the switch off.' },
  { id: 'tyrebrand', added: '2026-12-22',
    name: 'Tyre branding SAMPLES: a tyre lying on its side shows its brand (?tyrebrand=1)',
    where: 'Test link + &tyrebrand=1: a wheel torn off in a race, and with &story=1&storyhub=1&'
      + 'storybank=1&storymoney=1 your home (the tyre stacks)',
    try: 'Mounted wheels stay plain. A tyre lying on its side shows a short arc of its brand '
      + 'colour on the sidewall (SPUM grey, KUM orange, DUNFLOP blue, PIRRELLY yellow ...): at '
      + 'home each stack of the rack, and a wheel torn off a car lying flat. For looking '
      + 'only: the owner decides if it goes on.',
    wrong: 'A colour on a mounted wheel, an arc too faint to find on a lying tyre, a frame-rate '
      + 'drop in a race, anything different without the switch.' },
  {
    id: 'storycosts',
    name: 'Story run costs: repairs, fines, busted (?storycosts)',
    added: '2026-12-22',
    where: 'Story link + &storycosts=1 (with storymoney): EVENTS, HIGHWAY RUN, START RUN',
    try: 'Crash the car, pass a speed camera over 70 mph, finish: the results list PAID, REPAIRS, '
      + 'FINES (each as its card) and REP; ACCEPT pays in and takes the rest out (BARCLUNKS lines) '
      + 'and the car comes back whole; RETRY drops the attempt. Get BUSTED: the run ends unpaid '
      + 'with no RETRY (in Test too). Leaving from the pause menu is free: no results, nothing '
      + 'charged. With too little money ACCEPT locks that car (EVENTS says CAR DAMAGED) and the '
      + 'garage shows DAMAGED with REPAIR; another car still races.',
    wrong: 'Money moving before ACCEPT, a bill that does not match the cards, a bust that lets you '
      + 'retry or carries on, money below zero, a REPAIR button on a car that owes nothing, '
      + 'anything different with the switch off.',
  },
  {
    id: 'streetraces',
    name: 'Story street races (?streetraces)',
    added: '2026-12-23',
    where: 'Story link + &storymoney=1&storycosts=1&streetraces=1: EVENTS, STREET RACES',
    try: 'Up to three offers (rivals, km, paid places, fee, win). Open one: the field and tier, '
      + 'the declared paid places and prizes, the fee (paid once; quitting keeps the offer, a '
      + 're-race is free), rep by place. Each offer names its CLASS (or OPEN); a car '
      + 'outside it is told why (too quick / below the class) and another of your cars can be '
      + 'picked. START RACE: the rivals are in the same class; finish: the results screen '
      + 'shows your place, PAID by the ladder, REPAIRS, FINES, REP; ACCEPT moves the money. If the '
      + 'rivals get away it ends unpaid: RETRY starts again.',
    wrong: 'A prize that does not match the declared ladder, the fee taken twice for one offer, '
      + 'rivals of a very different class, a race that never ends, names that are real drivers, '
      + 'anything different with the switch off.',
  },
  {
    id: 'careerramp',
    name: 'Career ramp, field words, shared payout (?careerramp)',
    added: '2026-12-24',
    where: 'Story link + &storymoney=1&storycosts=1&streetraces=1&careerramp=1: EVENTS, '
      + 'STREET RACES',
    try: 'Each offer card has a third line with the field in words (on EVERY difficulty ROOKIES at '
      + 'rep 0 up to PROS at rep 1000, then CLEAN, '
      + 'ROUGH or DIRTY). At rep 0 the rivals are slow and sloppy; at rep 1000 they are your '
      + 'chosen difficulty. The prizes follow the rep: about 500 for a win at rep 0, 5,000 at '
      + '500, 50,000 at 1000; early nearly all places pay, late the top third, with a podium '
      + 'bonus. A race you paid the entry for keeps its field when your rep rises.',
    wrong: 'A bigger field paying the winner less, the same words at rep 0 and 1000, a field '
      + 'faster at rep 0 than at 1000, any change with the switch off.',
  },
  { id: 'storyfixes', added: '2026-12-24', name: 'Story fixes: car prices, two of one model',
    where: 'Story link: BUY & SELL, GARAGE, the home',
    try: 'Sell every part of a car, then the car: you lose money. A bought part adds to the '
      + 'offer, repairs owed come off it (scrap at the least). Buy two of one model: GARAGE has '
      + 'YOU OWN 2 OF THESE, NEXT brings the other forward for parts, tyres, paint, repair and '
      + 'the next race. The home says RAIN until the rain stops.',
    wrong: 'Money made without racing, a part or repair on the wrong car, DRY in the rain.' },
  { id: 'hudtext', added: '2026-12-24', name: 'HUD boxes: no text on text, one finish time',
    where: 'Any race or highway run, phone upright and sideways',
    try: 'The start lights sit under the top-right boxes; LAP, BEST, place, DISTANCE, TRACK and '
      + 'FPS never touch; the results show one time everywhere, and £0 with nothing to repair.',
    wrong: 'Text over text or out of its box, two different times for one finish.' },
  { id: 'trailhill', added: '2026-12-24', name: 'Trailers pull on hills',
    where: 'A lorry with a loaded trailer, or a car towing, on a hilly road or the hill climb',
    try: 'Uphill it is slower and rolls back if you let go; downhill it pushes you on. The brake '
      + 'holds it when stopped.',
    wrong: 'It creeps with the brake held, or the trailer jumps, folds or comes off on a hill.' },
  { id: 'wakegap', added: '2026-12-24', name: 'Slipstream from the back of the vehicle ahead',
    where: 'A race against lorries, buses or vans, then one against ordinary cars',
    try: 'Tuck in close behind a long vehicle: you gain speed as you do behind a car.',
    wrong: 'No gain close behind a bus, or ordinary racing feels different.' },
  { id: 'rollonce', added: '2026-12-24', name: 'No second flip out of nowhere',
    where: 'Any race or highway run: roll the car or tip it onto two wheels beside a wall or a car',
    try: 'Once it is back on its wheels it stays there until something hits it or it slides again.',
    wrong: 'It lands on its wheels, then flips again with nothing touching it.' },
  { id: 'worldweather', added: '2026-12-24', name: 'One world weather (?worldweather)',
    where: 'Story link + &worldweather=1: the home, then HIGHWAY RUN or STREET RACES at home',
    try: 'The hub shows the weather of the moment; a run starts in it and carries on as the '
      + 'clock runs. Abroad venues and Test mode keep their own.',
    wrong: 'A dry start in a rainy spell, weather that jumps mid-run, any change switched off.' },
  { id: 'hitpoint', added: '2026-12-24', name: 'Hits turn a car from where it is hit (?hitpoint=1)',
    where: 'Test link + &hitpoint=1: a race with contact, and a highway with lorries',
    try: 'Rub along a lorry near its tail: you slide along it. Hit a car on its rear wheel from '
      + 'the side: it spins round, you hardly turn.',
    wrong: 'A light rub that spins you, a hard side hit that turns nobody, cars sticking '
      + 'together.' },
  { id: 'runlengths', added: '2026-12-25', name: 'Shorter street races and runs',
    where: 'Story: EVENTS, STREET RACES and HIGHWAY RUN',
    try: 'Look at the lengths on offer over a few days: street races are mostly 3 to 6 km, and '
      + 'highway runs stay short for longer too.',
    wrong: 'Several 7 to 10 km street races on offer at a low rep.' },
  { id: 'refurbfix3', added: '2026-12-25', name: 'Refurb fixes, batch 3',
    where: 'TEST MODE: Zandvroom Free; any highway at night; a race with crashes',
    try: 'Zandvroom: the last corner is banked and the straight after it is flat. At night, make '
      + 'sparks by a petrol station: its roof stays dark. Knock a rear wing off: it goes from the '
      + 'car. New tips show while loading.',
    wrong: 'A tilt on the straight, a lit roof, a wing still on, a tip that is cut off.' },
  { id: 'lapline', added: '2026-12-25', name: 'Laps count on the painted line',
    where: 'TEST MODE: Test Track and Test Centre, Free',
    try: 'Drive a lap: the timer turns over as you cross the painted line.',
    wrong: 'It turns over before or after the line, or a lap counts as you set off.' },
  { id: 'refurbfix2', added: '2026-12-25', name: 'Refurb fixes, batch 2',
    where: 'TEST MODE: Killder, any rally stage, Prescot Free; Story: Flogger',
    try: 'Killder: tyre walls outside both hairpins and the square, behind the bales. Stages: no '
      + 'tape or flag through a bend board. Into water with a trailer: the splashes carry on. '
      + 'Flogger opens and scrolls quicker.',
    wrong: 'Tyres on the inside of a bend, a board on the road, a sound that never comes in.' },
  { id: 'refurbfix', added: '2026-12-24', name: 'Refurb fixes',
    where: 'TEST MODE: a race of 3+ laps; a highway run in GETAWAY STOCKHOLM',
    try: 'The start gantry shows your lap. Hit a barrel or crate square on: the car is straight. '
      + 'In Stockholm the lamps reach over the road and the bend arrows point round the bend. '
      + 'Story: a used tyre set sells for only a few pounds.',
    wrong: 'A wrong lap on the gantry, a spin from a straight hit, a profit on tyre swaps.' },
  { id: 'garageslip', added: '2026-12-24', name: 'Garage slip road (?garageslip=1)',
    where: 'Test link + &garageslip=1: TEST MODE, a highway: DUAL C/WAY',
    try: 'Pass a petrol station: past it a slip road runs beside the road, its line broken. Cars '
      + 'leaving the pumps speed up along it, indicating, and join in a gap. Drive it yourself.',
    wrong: 'A car pulling out in front of you at walking pace, a sign or barrier on the slip '
      + 'road, or an off-road countdown while you are on it.' },
  { id: 'bothways', added: '2026-12-24', name: 'The other side of the road (?bothways=1)',
    where: 'Test link + &bothways=1: TEST MODE, a highway: MOTORWAY, then Deaf Valley',
    try: 'Watch the traffic past the barrier: it overtakes and changes lane, with fast, drunk, '
      + 'hesitant and towing drivers. In Deaf Valley the cars coming at you stay on their side.',
    wrong: 'Cars across there driving through each other, one coming over onto your side, or the '
      + 'game running slower with it on.' },
  { id: 'drunk2', added: '2026-12-24', name: 'Drunk drivers: more weaving (?drunk2=1)',
    where: 'Test link + &drunk2=1: TEST MODE, a highway, DRIVING: DRUNK DRIVERS',
    try: 'Drive a few minutes: cars weave clearly, some over the lane lines and, on a motorway, a '
      + 'wheel over the hard shoulder line; now and then one drifts off asleep.',
    wrong: 'No weavers for minutes, a weaver that hits the barrier or a stopped car.' },
  { id: 'stylemix', added: '2026-12-24', name: 'LOTS OF buses, vans, lorries (?stylemix=1)',
    where: 'Test link + &hwtraffic=1&stylemix=1: TEST MODE, a highway, TRAFFIC MIX: MORE BUSES',
    try: 'Drive a few minutes on your side of the road: about a third of the vehicles are buses '
      + '(several at once). Try MORE VANS, MORE LORRIES and MORE QUICK CARS the same way.',
    wrong: 'Only one or two buses on your side, a bus right in your lane with no gap, any change '
      + 'switched off.' },
  { id: 'moredrift', added: '2026-12-25', name: 'Two more drift tracks (?moredrift=1)',
    where: 'Test link + &moredrift=1: TRACK SELECT, DRIFT: Mayhem Sportsland, Slidden Hill Drift',
    try: 'Mayhem Sportsland: a short Japanese course, 660 m, a long concrete wall on the '
      + 'outside of the first corner and a long left sweeper held through. Slidden Hill Drift: '
      + 'the hill and banks of Slidden Hill on tarmac, 1.1 km, four scored bends. Drift each '
      + 'lap, then run a qualifying with the AI: the rings and cones sit inside each apex.',
    wrong: 'A barrier or prop on the road, a ring or cones off the inside of a bend, a car '
      + 'stuck at the same spot every run, Ebisoo Minimart or Slidden Hill changed, anything '
      + 'different with the switch off.' },
  { id: 'tyrescreens', added: '2026-12-25', name: 'The new tyre screens (?tyrescreens=1)',
    where: 'Story link + &tyrescreens=1: GARAGE, TYRE RACK or BUY TYRES; Test: GARAGE, TYRES',
    try: 'Top: figures and nine grip bars. Middle: your home (Test: a garage floor). Bottom: '
      + 'conditions, brand, tyre, VS, buy / fit / sell / try. Tap a car or a stack: a short white '
      + 'flicker round it, nothing over it. MY RACK / SHOP / USED TODAY switch in place.',
    wrong: 'Text cut off or overlapping, a button too small, a car or stack under a panel, a '
      + 'blue box or ring over a tap, the shop leaving the wrong stacks at home, money wrong. '
      + 'HOME: tap the yard stacks (flicker, then the rack; BACK to home); a car tap flickers.' },
  { id: 'ardstest', added: '2026-12-25', name: 'The ARDS race licence test (?ardstest=1)',
    where: 'Story link + &ardstest=1, rep 20 + driving licence: EVENTS > LICENCES > ARDS RACE',
    try: 'Three circuits, a lent car each, £150 once. Pull out of the pits; laps count from the '
      + 'line. Cones line the corners: 15 / 12 / 10 / 5 / 0 a lap allowed, easiest to hardest. '
      + 'Any contact, 2 s off the track, a cut or RESET fails.',
    wrong: 'A cone another car hit counted, a fail with no reason given, cones in the pit way, '
      + 'a time that feels unfair, the car joining your garage, damage billed.' },
  { id: 'instructor', added: '2026-12-25', name: 'The ARDS instructor (?instructor=1)',
    where: 'The ardstest link + &instructor=1: any of the three ARDS laps',
    try: 'An INSTRUCTOR box (the same box as the teacher) gives short advice: slow down for a '
      + 'corner, brake earlier / later, keep the pace up, back on the throttle, gentle on the '
      + 'throttle, ease back on, pass a slower car, a rare "nice and smooth", and the retry line '
      + 'after a failed lap. Gone after a read.',
    wrong: 'Two boxes at once, one covering the car or the road ahead, advice every few seconds, '
      + 'a cue that does not match what you did, the lap judged differently with it on.' },
  { id: 'trophyset', added: '2026-12-25', name: 'A trophy for every event, and the diamond (?trophyset=1)',
    where: 'Story link + &trophyset=1: EVENTS > a type > an event card; SETTINGS > ACCOLADES',
    try: 'Win a series: the event row shows its own trophy (a welly, a sheep, a pine, a mug, a '
      + 'chilli and so on, each event different) with its place number on it. 3rd is worn and '
      + 'dull, 2nd tidy, 1st shiny with a quick glint that sweeps across now and then. On the '
      + 'card, YOUR BEST has a small cup with its number; the big trophy sits at the title\'s '
      + 'right (not on a short wide screen). ACCOLADES > TROPHIES is the cabinet: a shelf per '
      + 'type, each event has ONE place: only your best trophy (a diamond over a 1st over a 2nd over a '
      + '3rd), the event\'s name and best place; events not won yet are dim with NOT YET; a long shelf swipes sideways; a tap opens that event\'s big trophy alone '
      + 'on a dark card with BACK. The DIAMOND: start a round last on the grid (as dealt) and '
      + 'win it, in EVERY round of the series; for hill climbs and rally stages be 10 % quicker '
      + 'than the quickest rival, every round. Its small version then stands on the shelf; its '
      + 'big one (gold piece, clear gem, rays, glint, sparkles) shows on the tap.',
    wrong: 'A number you cannot read, two events with the same trophy, a glint that runs when '
      + 'the trophy is off screen or flashes all of them at once, START ROUND pushed off a '
      + 'phone screen by the big trophy, a cut-off trophy, a diamond given for one round only or '
      + 'for a place not started last, anything different without the switch.' },
  { id: 'opentrack', added: '2026-12-25', name: 'Open track (?opentrack=1)',
    where: 'Story link + &opentrack=1: EVENTS > TRACK DAY > a circuit, rallycross or oval; or ARDS',
    try: 'No lights: you start in a pit box and the class is already lapping. Each car pits after '
      + 'about 3 laps and another drives out. No place, no LAP n/m; last and best lap stay. '
      + 'ARDS: the out lap does not count, a clean lap from the line under time passes.',
    wrong: 'A car appearing or vanishing on the track in view, cars racing or blocking you, '
      + 'P n/m or a race result, a car stuck in the pit lane, a track with no pit lane starting '
      + 'you in traffic.' },
];
