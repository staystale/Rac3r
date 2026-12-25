// tools/thumbart/scenes/rally-tests.mjs - the rally, WRC, hill climb, drift, Test Centre, test
// ground and highway-scenery pictures (worker DZ). The drawings are in ../scenes1.mjs ..
// ../scenes6.mjs (helpers: ../kit.mjs). A venue-less set of levels shares one picture through ALSO.
import * as one from '../scenes1.mjs';
import * as two from '../scenes2.mjs';
import * as three from '../scenes3.mjs';
import * as four from '../scenes4.mjs';
import * as five from '../scenes5.mjs';
import * as six from '../scenes6.mjs';
import * as seven from '../scenes7.mjs';

export const PICTURES = {
  'stage-llanfairsheepdip': one.drawForestStage,
  'stage-col-de-fromage': one.drawAlpineStage,
  'stage-ikeaflatpack': one.drawSnowStage,
  'stage-sahara-sandpants': one.drawDesertStage,
  'stage-pen-y-cowpatt': six.drawPenYCowpatt,
  'stage-mont-brakefade': six.drawMontBrakefade,
  'stage-brrrmeatballen': six.drawBrrrmeatballen,
  'stage-wadi-dusty-bin': six.drawWadiDustyBin,
  'sweaty-lamb': one.drawSweatyLamb,
  'killder': one.drawKillder,
  'ouninpohja': one.drawOuninpohja,
  'sardinia': one.drawSardinia,
  'safari': one.drawSafari,
  'acropolis': two.drawAcropolis,
  'fafe': two.drawFafe,
  'panzer': two.drawPanzer,
  'condor': two.drawCondor,
  'whaanga': two.drawWhaanga,
  'corsica': two.drawCorsica,
  'mexico': two.drawMexico,
  'japan': two.drawJapan,
  'croatia': two.drawCroatia,
  'estonia': two.drawEstonia,
  'spikes-peak': three.drawSpikesPeak,
  'shelsley-squalls': three.drawShelsley,
  'prescot-free': three.drawPrescot,
  'gurston-frown': three.drawGurston,
  'hairwood-hill': three.drawHairwood,
  'lotion-park': three.drawLoton,
  'les-danglers': three.drawRangiers,
  'slidden-hill': three.drawSliddenHill,
  'ebisoo': three.drawEbisoo,
  'mayhem-drift': three.drawMayhem,
  'testcentre': three.drawTestCentre,
  'lab': four.drawLab,
  'bowling-alley': four.drawBowlingAlley,
  'rough-patch': four.drawRoughPatch,
  'crash-bench': four.drawCrashBench,
  'test-track': four.drawTestTrack,
  'sandbox': four.drawSandbox,
  'hw-countryside': five.drawCountryside,
  'hw-canyon': five.drawDeafValley,
  'hw-stockholm': five.drawStockholm,
  // the endless roads' road-layout cards (a road in a scenery: menu/roadpick.ts)
  ...seven.ROAD_CARDS,
  highway: five.drawEndlessHighway,
};

export const ALSO = {
  'turini-2': ['turini-1'],
  // the drift layout of the same tarmac
  'slidden-hill': ['slidden-drift'],
  'dakar-1': ['dakar-2', 'dakar-3', 'dakar-4', 'dakar-5', 'dakar-6'],
};
