// drivernames.ts - THE AI DRIVERS' NAMES (?names): parody puns of real drivers across F1, rally,
// touring cars, NASCAR and rallycross, in the game's naming style (NOTES.md: every name a parody,
// one parody per real name). Data only; game/gridnames.ts deals them to a field by the race's seed.
// Each is "FIRST LAST", at most 16 letters, so the narrow results table can show the last word.
export const DRIVER_NAMES: readonly string[] = [
  // formula one
  'Lewis Hammyton', 'Max Verstappin', 'Fernando Alonsoh', 'Sebastian Vettle', 'Kimi Ryekonen',
  'Airton Senner', 'Alain Proast', 'Nigel Manshell', 'Damon Hills', 'Jenson Buttin',
  'Mike Shoomaker', 'Nicky Lowder', 'James Hunk', 'Jacky Stewie', 'Jim Clurk',
  'Graham Hull', 'Juan Fangeo', 'Stirling Mossy', 'Jack Villeneuf', 'Mika Hackinen',
  'Charles Leclaire', 'Lando Norrish', 'Oscar Piastree', 'George Rustle', 'Carlos Saints',
  'Danny Ricardoh', 'Valtteri Bottoms', 'Sergio Perezz', 'Nico Roseberg', 'Felipe Masser',
  'Ruben Barichelo', 'David Coultheart', 'Eddie Irving', 'Mark Webba', 'Gilles Villenoov',
  'Emmo Fittipaldo', 'Mario Andretty', 'Jochen Rint', 'Nelson Picket', 'Alex Albone',
  'Yuki Tsunami', 'Pierre Gasley',
  // rally
  'Sebastien Lobe', 'Sebastien Oggier', 'Colin McRay', 'Tommy Mackinen', 'Marcus Grunholm',
  'Petter Soulberg', 'Walter Roll', 'Ari Vatanna', 'Juha Kankunen', 'Hannu Mickola',
  'Kalle Rovanpear', 'Ott Tankard', 'Thierry Newville', 'Elfin Evans', 'Kris Meeky',
  'Craig Brean', 'Henri Toyvonen', 'Stig Blomquist', 'Michele Mooton', 'Didier Oriole',
  'Mads Ostburg',
  // touring cars
  'Andy Pryalks', 'Jason Platter', 'Colin Turkeyton', 'Matt Kneel', 'Gordon Sheddon',
  'Alain Menue', 'Frank Beela', 'Rickard Riddle', 'Gabriele Tarkini',
  // nascar
  'Dale Earnheart', 'Jeff Gordan', 'Richard Petti', 'Jimmy Johnston', 'Kyle Bushel',
  'Tony Stuart', 'Danica Patriot', 'Denny Hamlyne', 'Kevin Harvest', 'Chace Elliotte',
  'Darrell Waltrap', 'Cale Yarbrowser', 'A J Foit',
  // rallycross
  'Johan Kristofson', 'Timmy Handsen', 'Mattias Extrom', 'Liam Dorran', 'Ken Bloke',
  'Andreas Bakerud',
];

// THE STREET RACERS' NAMES (?streetraces): everyday made-up names for the people who race on the
// road, none a real driver; dealt together with DRIVER_NAMES when the switch is on. At most 16
// letters each.
export const STREET_NAMES: readonly string[] = [
  'Dazza Mullins', 'Big Terry', 'Shaz Peacock', 'Kev Thornley', 'Gaz Bellamy', 'Trace Holloway',
  'Baz Pickford', 'Mandy Rudge', 'Lee Cartwright', 'Dean Fogarty', 'Stu Whitlock', 'Jodie Marsh',
  'Nobby Clarke', 'Wayne Tuckett', 'Kerry Bagshaw', 'Ricky Dunmore', 'Tina Ashworth',
  'Craig Pollard', 'Sandra Fitch', 'Mick Hardcastle', 'Donna Sparks', 'Gavin Pratt',
  'Hayley Brook', 'Pete Cullen', 'Lorraine Webb', 'Spud Murphy', 'Cheryl Dunne', 'Jimbo Hale',
  'Bernie Kowal', 'Natalie Frost', 'Fraser Boyce', 'Ollie Garside', 'Tasha Greene',
  'Rhys Penhale', 'Sunita Rao', 'Marcus Dube', 'Keeley Moss', 'Terry Nuttall', 'Abbie Rowe',
  'Joe Pennywell', 'Mo Hussain', 'Chelsea Platt', 'Darren Yeo', 'Bethan Pugh', 'Callum Reid',
  'Nia Tregear', 'Paddy Quinlan', 'Jas Dhillon', 'Ellie Hartnell', 'Colin Spratt',
  'Gemma Tolley', 'Aled Gethin', 'Fiona Maddox', 'Barry Entwistle', 'Kasia Nowak', 'Rob Gillan',
  'Leanne Voss', 'Tommo Bright', 'Priya Nair', 'Sid Tanner', 'Bex Hollis', 'Jon Larkin',
  'Maz Kettle', 'Dougie Fyfe', 'Wendy Cope', 'Ian Rawlins', 'Zoe Ingham', 'Les Parkes',
];
