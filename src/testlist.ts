// testlist.ts — THE TEST QUEUE (requirement: can we have a to test feature list somewhere in the
// pause menu while we are testing it should be updated when we add new features and remove approved
// features). Shown in the PAUSE menu, TEST MODE only (menu.ts pause -> TESTING).
// THE RULE (CLAUDE.md §1): every feature handed over for a phone test gets an entry here IN THE
// SAME TASK; when the user approves it, DELETE the entry (and note the verdict in TODO.md). Keep
// each line short: it is read on a phone, mid-session.
//   id     stable key            added   date it went in (yyyy-mm-dd)
//   where  how to get to it      try     what to do      wrong   what would count as a bug
import { OLDER_TESTS } from './testlistolder.ts';

/** One feature under test, as the pause menu lists it. */
export interface TestEntry {
  id: string; added: string; name: string; where: string; try: string; wrong: string;
}

export const TEST_LIST: TestEntry[] = [
  { id: 'rollsense', added: '2026-12-28', name: 'Rolling: drivers know their car (?rollsense=1)',
    where: 'The AI link + &rollsense=1: Test mode, VS AI with an estate, RIVALS slider full',
    try: 'Race an estate field (3 laps). Rivals take corners a little slower in the tall estate, '
      + 'ease the throttle and wheel as a corner pulls them to two wheels, and few go over. With '
      + 'SUSPENSION levels on your car it sits lower and is harder to lift; 70 mph at full lock '
      + 'in a stock estate may still lift it.',
    wrong: 'Rivals rolling on a plain corner with nothing touching, rivals crawling in corners, '
      + 'a low car that cannot be rolled by a bad landing or a hard flick, a lorry or bus '
      + 'tipping at a different speed than before.' },
  { id: 'racereport', added: '2026-12-28', name: 'Race report holds the race (?racereport=1)',
    where: 'Test link + &report=1&racereport=1: any VS AI race to its end',
    try: 'Race as usual; nothing shows. The report log gets one more block with the results '
      + '(tools/racereport.mjs prints it).',
    wrong: 'Anything on screen or different to drive, a slower frame, a page error.' },
  { id: 'deals', added: '2026-12-28', name: 'Sponsor deals (?deals=1)',
    where: 'Story link + &stickers=1&deals=1: the MORE tile and MORE > SPONSORS (NEW ribbon)',
    try: 'Open an offer (the ribbon goes), pick a spot, SIGN. Race: RESULTS show the sponsor '
      + 'lines; the parts shop shows the cut; a reload keeps it. An end is told once.',
    wrong: 'Two deals of one kind, money paid twice, a part that sells for more than it cost, a '
      + 'sticker over a race number, anything about sponsors on screen while driving.' },
  { id: 'carstle', added: '2026-12-28', name: 'Buy the Carstle, pick its track (?carstle=1)',
    where: 'Story link + &homebuy=1&carstle=1: MORE, HOMES, THE CARSTLE, BUY (rep 1500, £400,000)',
    try: 'BUY shows PICK YOUR TRACK: three outlines with length, corners and a rough lap. Tap one: '
      + 'its name, the big outline, THIS CANNOT BE CHANGED, LOCK IT IN (in full or the mortgage). '
      + 'Back out or close the game before it: nothing bought. After it: the Carstle with your '
      + 'track round the castle; EVENTS, THE CARSTLE TRACK, drives it as free laps in your car '
      + '(lap time only, nothing kept); HOME in the pause menu comes back.',
    wrong: 'A purchase with no track or a track with no purchase, a track after a reload or a '
      + 'save code that is not the one locked, a wall, tree, tower or moat on the road, a car '
      + 'stuck at the gate or the start, a page error, or the look-only Carstle changed without '
      + 'the switch.' },
  { id: 'cornerpace', added: '2026-12-28', name: 'Quicker rivals, dry circuits (?cornerpace=1)',
    where: 'Story link + &cornerpace=1: a dry circuit event, SEMI-PRO or better rivals',
    try: 'Race at 400+ rep. Higher ranks brake and corner faster, EXPERT most; rain, gravel, '
      + 'grass drive as before.',
    wrong: 'Rivals off the road or spinning more than before; rookies or amateurs different.' },
  { id: 'pembank', added: '2026-12-28', name: 'Pembreezy crowd bank off the road (?pembank=1)',
    where: 'Any link + &pembank=1: Pembreezy, the bend at about 400 m of the lap',
    try: 'Drive the lap: the grass bank and its fence beside that bend are back from the road.',
    wrong: 'A hump or fence still on the road, a floating bank, a gap in the fence.' },
  { id: 'rankslider', added: '2026-12-28', name: 'Rivals rank slider in Test (?rankslider=1)',
    where: 'Story link + &rankslider=1&cornerpace=1: TEST MODE, a track, VS AI',
    try: 'Under VS AI a RIVALS slider, the field in words over it: rookies and amateurs at one '
      + 'end, experts and veterans at the other. It stays after a reload. Race at each end.',
    wrong: 'The slider with SOLO, rank not kept, no difference between ranks, other rows moved.' },
  { id: 'laprec', added: '2026-12-27', name: 'Lap recorder (?laprec=1, with ?report=1)',
    where: 'Test link + &laprec=1&report=1: TEST MODE, LAP RECORDER',
    try: 'Tap a track and drive five clean laps (no reset, no wall, no car). Pause, SEND REPORT: '
      + 'it reads SENT. The row counts your clean laps, "3 OF 5 LAPS".',
    wrong: 'Any banner while driving, a different feel with it on, SENT with nothing sent, a '
      + 'lap counted after a reset or a wall.' },
  { id: 'ranklooks', added: '2026-12-27',
    name: 'Rivals look as good as their rank (?ranklooks=1)',
    where: 'Story link + &rivallooks=1&ranklooks=1: an event, then a street race, then a track day',
    try: 'Count the stickers: ROOKIE none, AMATEUR one (bonnet), SEMI-PRO two, PRO three, VETERAN '
      + 'four, EXPERT every spot, with bigger brands each rank. Paint can be anything at any '
      + 'rank. Same at every track and on the road. Can you tell who is quick by the stickers?',
    wrong: 'Two ranks that look alike, a sticker over a race number, a rival in your colour, a '
      + 'look you cannot make yourself, a slower start.' },
  { id: 'rivallooks', added: '2026-12-26',
    name: 'Rivals with their own paint and sponsors (?rivallooks=1)',
    where: 'Story link + &rivallooks=1: EVENTS, a grass track race, then a circuit race',
    try: 'On the grid, can you tell who is quick? Dull one-colour cars are rookies; two colours '
      + 'and a local sponsor, amateurs; three bright colours and stickers all over, pros. '
      + 'Street races: paint only. All of it can be picked in your own PAINT and STICKERS.',
    wrong: 'A sticker over a race number, a rival in your colour, two of one model hard to tell '
      + 'apart, a look you cannot make yourself, a slower start or a jerky grid.' },
  { id: 'lessonpath', added: '2026-12-27', name: 'Advanced lessons rebuilt again (?lessonpath=1)',
    where: 'Story link + &advlicence=1&advlessons2=1&lessonpath=1: LICENCES, ADVANCED',
    try: 'Lesson 1: a path of cones from the road to the white line, widening on the water with a '
      + 'tight cluster in the middle. 35 mph at the line (every card and line says 35), brake '
      + 'only after your front wheels are over, dodge the cluster either side. COUNTER STEER is '
      + 'said in every lesson.',
    wrong: 'A 34 or a 40 anywhere, braking allowed before the line, a cone path with no room, '
      + 'two instructions said at once.' },
  { id: 'praise', added: '2026-12-27', name: 'Encouragement while it goes well (?praise=1)',
    where: 'Story link + &praise=1 (with &advlicence=1&advlessons2=1&ardstest=1): a lesson, a '
      + 'driving test part, the ARDS test',
    try: 'A short, dry line while you are doing it right (over the line at speed, the first turn '
      + 'done, a slide held, halfway on time). Nothing said once you have passed.',
    wrong: 'Praise over an instruction or a warning, said twice close together, said after the '
      + 'pass.' },
  { id: 'testprogress', added: '2026-12-27', name: 'Progress in lessons and learner tests',
    where: 'Story link + &testprogress=1: any advanced lesson or driving test',
    try: 'The lap box shows a label, a value and a bar: 3 slide then round, 2 turn 1 of 2, '
      + '1 speed, brake, weave, 4 the lap and time left; tests cones, parking, the test. The first '
      + 'start of '
      + 'each rings the box on a card; the minimap bar is gone in them.',
    wrong: 'A bar full before the part is passed, a cut-off label, the orange bar still showing, '
      + 'the ring card on every RETRY.' },
  { id: 'clearlessons', added: '2026-12-27', name: 'Advanced lessons as a training course',
    where: 'Story link + &advlicence=1&advlessons2=1&lessonpath=1&cleartests=1&clearlessons=1: '
      + 'LICENCES, ADVANCED',
    try: 'Each lesson: one headline and one line on the start card, one short message a step. '
      + 'Leave the area, hit a sign or a car and it ends at once. 1: weave the two cone sets. '
      + '2: one turn at a go down a coned lane into a box, a painted arrow where to pull, then '
      + 'the right turn. 3: a painted ring is the limit. 4: one lap, LEFT AHEAD before each turn '
      + 'and a bent arrow.',
    wrong: 'A message said twice or over another, an arrow after the turn, the box off the '
      + 'screen, a fail with no reason, a lesson you can leave the area of.' },
  { id: 'cleartests', added: '2026-12-27', name: 'Tests at the Test Centre clear (?cleartests=1)',
    where: 'Story link + &cleartests=1 (with &tcmissions2=1&advlicence=1&advlessons2=1): LICENCES, '
      + 'each driving test part and each ADVANCED lesson',
    try: 'While a test runs, no other test\'s cones or painted boxes are near it: the slalom, the '
      + 'apron\'s practice cones and the other tests\' marks are away, and back when you leave, '
      + 'restart or free drive. A joker arrow points the way before a corner of the night lap '
      + 'and out of the first bay.',
    wrong: 'Another test\'s cone or box still near, a cone missing in free drive, an arrow in '
      + 'the way or at a corner that was plain.' },
  { id: 'clearcards', added: '2026-12-26', name: 'Clearer pre-race cards (?clearcards=1 or 2)',
    where: 'Story link + &storyevents=1&clearcards=1 (or 2: fills the screen): EVENTS, a '
      + 'championship, MORE INFO; race a round, ACCEPT, between rounds',
    try: 'The card is the name, a strip of rounds with weather symbols and chances, your car '
      + 'with a tick or cross, the entry and the win, START. MORE INFO shows laps, the field, '
      + 'prizes and bars of your car\'s ENGINE and BODY against the limit and the rivals. '
      + 'It also shows behind / level / ahead of the rivals.',
    wrong: 'START off screen, cut or overlapping words, a symbol you cannot read, a figure that '
      + 'differs from the old card.' },
  { id: 'onecard', added: '2026-12-27', name: 'One pre-race card for every event (?onecard=1)',
    where: 'Story link + &storyevents=1&clearcards=1&onecard=1: EVENTS, STREET RACES, HIGHWAY RUN, '
      + 'TRACK DAY, and a circuit event',
    try: 'Street races, highway runs and track days open on the circuit card: the name, the race '
      + 'row with its weather and chance, GRID and RIVALS (their ranks) at the top, your car, '
      + 'ENTRY and WIN, START, TYRES, BACK, MORE INFO. MORE INFO has the class and the bars, '
      + 'the other prizes, rep, traffic and the rack. The circuit card tells its grid and rivals '
      + 'at the top too, not under MORE INFO.',
    wrong: 'A fact gone that you needed, a fact said twice, START off screen, cut or wrapped '
      + 'words, a race that does not start or takes the fee twice.' },
  { id: 'clearlimits', added: '2026-12-27', name: 'Clear limits per car (?clearlimits=1)',
    where: 'Story link + &storyevents=1&clearcards=1&eventlimit=1&clearlimits=1: EVENTS, a '
      + 'championship, MORE INFO; then GARAGE, UPGRADE a part',
    try: 'MORE INFO shows ENGINE and BODY as ten blocks: yours coloured, allowed levels outlined '
      + 'gold, blocked ones crossed, and 1 MORE ALLOWED / AT THE LIMIT / TAKE IT DOWN TO n. A car '
      + 'over the limit says ENGINE TOO HIGH: 7, MAX 5 and YOUR X FITS when another car does. '
      + 'The car offered is the strongest that fits. Upgrading past the limit of the last event '
      + 'you looked at asks HANG ON first.',
    wrong: 'A level said to be allowed that is not, a car offered that does not fit, words cut '
      + 'off or said twice, START off screen, a question asked twice for one upgrade.' },
  { id: 'damagelook', added: '2026-12-26', name: 'A damaged car looks damaged in Story',
    where: 'Story link + &damagelook=1: HOME, GARAGE, PAINT, STICKERS, between rounds',
    try: 'Wreck a car with too little money and ACCEPT. At home and in the garage it shows that '
      + 'damage, the same each time, until REPAIR; then it is whole at once. Short of money, '
      + 'REPAIR still glows: press it and it flickers, gives the error sound and says how much '
      + 'you are SHORT. With a second, whole car that suits an event, EVENTS stays open and the '
      + 'card offers to take it; with none it says which car to repair.',
    wrong: 'A damaged car that looks new, a repaired one with dents, the damage changing between '
      + 'visits, smoke or loose parts at home, REPAIR taking money you do not have, damage after '
      + 'a RETRY, a damaged car racing, NEEDS LICENCE or REP hidden behind the damage.' },
  { id: 'paintcosts', added: '2026-12-26', name: 'Paint and rims cost money in Story',
    where: 'Story, GARAGE, PAINT and RIMS',
    try: 'Pick colours: the button shows the price of what you changed. Buy it, then look in BANK.',
    wrong: 'A free respray in Story, a TRY button there, paying for a colour already on the car, '
      + 'or Test mode asking for money.' },
  { id: 'repladder', added: '2026-12-26', name: 'The slower ladder (?repladder=1)',
    where: 'Story, a fresh career: EVENTS, STREET RACES, HOMES',
    try: 'The ARDS licence opens at 100 rep, bigger events at 350, 500, 600 and up. Do you get '
      + 'to do most of a step before the next opens? Street races and highway runs give half '
      + 'the rep.',
    wrong: 'Stuck with nothing left to enter, a step that drags, early events suddenly paying or '
      + 'racing like late ones.' },
  { id: 'newevents', added: '2026-12-27', name: 'NEW ribbons and the unlock card (?newevents=1)',
    where: 'Story link + &storyevents=1&newevents=1: EVENTS, a type, then back home after a race',
    try: 'A blue ribbon marked NEW across the corner of every open event never opened '
      + '("2 NEW" on its type, NEW on EVENTS); tap one: it blinks with the button and is gone. '
      + 'After a race or a test that opens something: one card, confetti, names, SHOW ME or LATER. '
      + 'In a championship it waits: finish or bail out, and all of it is told at home.',
    wrong: 'A ribbon on a locked or raced event, one that comes back, the card twice or for what '
      + 'was open before, text under the ribbon, a card while driving.' },
  { id: 'challenges', added: '2026-12-28', name: 'Challenges in each type (?challenges=1)',
    where: 'Story link + &challenges=1: the top of STREET RACES, GRASS TRACK, STOCK CARS, HILL '
      + 'CLIMBS, RALLIES, RALLYCROSS, FOLK RACE and CIRCUIT RACING',
    try: 'A CHALLENGE row a rank (ROOKIE from rep 5 up to EXPERT from 1100): the open ones and one '
      + 'locked with its REP. The card: the locals call you out, the race row with weather, '
      + 'rivals of that rank in a car as quick as yours, WIN and REP in gold, SHOW THEM. A win '
      + 'pays once with rep +30, the row says BEATEN, a rematch pays half once a game day. A '
      + 'loss costs 3 rep.',
    wrong: 'Rivals clearly quicker in the car than you, a prize paid twice, a row before the '
      + 'type opens, cut or crowded text.' },
  { id: 'ranks', added: '2026-12-27', name: 'Your rank beside your REP (?ranks=1)',
    where: 'Story link + &ranks=1: the strip at the top of every Story screen',
    try: 'NOBODY to 150 rep, ROOKIE to 400, AMATEUR to 700, SEMI-PRO to 900, PRO to 1100, '
      + 'VETERAN to 1350, then EXPERT. It changes the moment the rep does.',
    wrong: 'The rank cut off or touching the figure, or not the one the rep gives.' },
  { id: 'mixrounds', added: '2026-12-27', name: 'Different rounds (?mixrounds=1)',
    where: 'Story link + &mixrounds=1: CHEAP HATCH CUP, BEIGE BOX, BUMPER TO BUMPER, any grass',
    try: 'The rounds are on different tracks (the final may go back to one); grass runs short '
      + 'heats and a longer final, named on the card.',
    wrong: 'The same track and laps every round (unless the event is named after its track), a '
      + 'lap count on the road that is not the card\'s, a field that is far too quick or slow.' },
  { id: 'earlyevents', added: '2026-12-26',
    name: 'More early events and street races (?earlyevents=1)',
    where: 'Story link + the &moreevents=1&repladder=1 switches + &earlyevents=1: EVENTS, GRASS '
      + 'TRACK, STOCK CARS, STREET RACES',
    try: 'Six more grass track and stock car events from the start (estates, vans, saloons, '
      + 'hatches), six more at 50 rep (two for UPGRADED small hatches); five street races on '
      + 'offer and a win gives more rep.',
    wrong: 'A class with nothing to enter at the start, an upgraded event with rivals that are '
      + 'stock, a street race list that does not fit the screen, or anything different without '
      + 'the switch.' },
  { id: 'roundtyres', added: '2026-12-26',
    name: 'Tyre line on the between-rounds card (?onerun=1&eventforecast=1)',
    where: 'Story link + &onerun=1&eventforecast=1&worldweather=1: finish round 1 of a '
      + 'championship',
    try: 'The card lists the next rounds with their forecast. With dry-road tyres on and rain '
      + 'called, one gold TYRES line says so; CHANGE TYRES, fit wets, BACK: the line is gone. '
      + 'START ROUND 2 is one tap.',
    wrong: 'A line when the tyres are fine, no line for dry tyres in a likely downpour, or '
      + 'any extra screen or pop-up before round 2.' },
  { id: 'firstrun', added: '2026-12-26',
    name: 'The first highway run opens the rest (?firstrun=1)',
    where: 'Story link + &firstrun=1, a new story: pass the driving licence, then EVENTS',
    try: 'Only the HIGHWAY RUN is open; track days, grass track, hill climbs, street races and '
      + 'the ADVANCED LICENCE say REP 5. Finish the run: +5 rep and they open. Quit one: it is '
      + 'offered again. An old story with runs or results done loses nothing.',
    wrong: 'Anything open before the run, anything shut after it, an old story with a row shut '
      + 'that was open, or the run missing after a quit.' },
];
