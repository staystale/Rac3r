// core/standard.ts - THE SWITCHES THAT ARE THE GAME: on in every page unless the address turns
// one off (?name=0). A new feature starts as a switch that is off (core/fixes.ts) and moves in here
// once the owner has played it and is happy with it, so a link names only what is still being tried.
// The node tools do not read this list: they name their switches, or take a link's whole set
// (LINK=normal with tools/lib/linkflags.mjs).
export const STANDARD: ReadonlySet<string> = new Set([
  'advlessons2', 'advlicence', 'ailongcall', 'aityres', 'albertpark', 'allblend', 'ardstest',
  'awaypause', 'bothways', 'bushlane', 'buycars', 'cageweight', 'careerramp', 'cars26', 'cars27',
  'carstle', 'challenges', 'chaltalk', 'clearcards', 'clearlessons', 'clearlimits', 'cleartests',
  'codriverfirst', 'codriverreact', 'compassfinish', 'customlock', 'dakarvoice', 'damagelook',
  'deals', 'drunk2', 'earlyevents', 'elusive', 'evenpace', 'eventforecast', 'eventlimit',
  'fieldbase', 'fieldblend', 'finerweather', 'firstrun', 'flogger', 'fluidcool', 'flyfields',
  'flyjoin', 'flylive', 'flysharp', 'flywarm', 'frontrunners', 'fudjidrift', 'garageslip',
  'grassovals', 'halflight', 'harunapass', 'hilldrift', 'hitpoint', 'homebuy', 'homecars',
  'homeclock', 'houseplate', 'hudrig', 'hwbonus', 'hwcards', 'hwnonum', 'hwtraffic', 'imola',
  'inclass', 'indcancel', 'instructor', 'interlagos', 'intertyres', 'lagunaseca', 'laprec',
  'lessonpath', 'lessontips', 'licacc', 'licflow', 'linevary', 'lowstay', 'milestones',
  'mixrounds', 'montreal', 'morecircuits', 'moreclimbs', 'moredrift', 'moreevents', 'moveover',
  'newevents', 'onecard', 'oneliquid', 'onerun', 'openedge', 'opentrack', 'packstyle', 'pitsall',
  'praise', 'raceownstats', 'racksbycars', 'ranklooks', 'ranks', 'rankslider', 'realtyres',
  'redbullring', 'repfloor', 'repgrid', 'repladder', 'resetrejoin', 'rigease', 'rivallooks',
  'rivalmix2', 'rolledit', 'runrep', 'saltsplit', 'soundvariants', 'sponsorboards', 'stagesigns',
  'stagetiming', 'stationfix', 'statlimits', 'steepsheen', 'stickers', 'story', 'storybank',
  'storycosts', 'storyevents', 'storyhub', 'storymoney', 'storypaint', 'streetclimb',
  'streetraces', 'stylemix', 'tcexaminer', 'tclayout4', 'tcmissions2', 'testgrounds2',
  'testlimits', 'testprogress', 'ticketlog', 'topthree', 'towing', 'towtraffic', 'trackdressing',
  'tracks', 'trafficlife', 'trophyhome', 'trophyset', 'tyrebalance', 'tyrebrand', 'tyregaps',
  'tyreladder', 'tyrescreens', 'tyresym', 'tyrewarehouse', 'tyrewarmer', 'wheelcache',
  'wideline', 'worldweather', 'zandvoort',
]);
