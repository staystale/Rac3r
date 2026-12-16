// tools/thumbart/picturesb.mjs - worker B's pictures: level id -> its drawing function. Levels
// that share a venue share one drawing (each id still gets its own PNG, so the menu looks up
// its own level id).
import * as one from './scenes1.mjs';
import * as two from './scenes2.mjs';
import * as three from './scenes3.mjs';
import * as four from './scenes4.mjs';
import * as five from './scenes5.mjs';
import { drawSahelSunrise } from './dakar.mjs';

export const PICTURES_B = {
  'stage-llanfairsheepdip': one.drawForestStage,
  'stage-pen-y-cowpatt': one.drawForestStage,
  'stage-col-de-fromage': one.drawAlpineStage,
  'stage-mont-brakefade': one.drawAlpineStage,
  'stage-ikeaflatpack': one.drawSnowStage,
  'stage-brrrmeatballen': one.drawSnowStage,
  'stage-sahara-sandpants': one.drawDesertStage,
  'stage-wadi-dusty-bin': one.drawDesertStage,
  'sweaty-lamb': one.drawSweatyLamb,
  'killder': one.drawKillder,
  'turini-1': one.drawTurini1,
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
  'slidden-hill': three.drawSliddenHill,
  'ebisoo': three.drawEbisoo,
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
  'dakar-2': drawSahelSunrise,
  'dakar-3': drawSahelSunrise,
  'dakar-4': drawSahelSunrise,
  'dakar-5': drawSahelSunrise,
  'dakar-6': drawSahelSunrise,
};
