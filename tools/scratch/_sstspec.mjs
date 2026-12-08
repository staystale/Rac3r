import { spec } from '../../src/cars.ts';
for (const id of ['stadyum-sst1','stadyum-sst2','effing-tt','rally-4x4','nissun-patroll','hatch-rwd','gravedigga-monsta']) {
  const s = spec(id), L = s.lf + s.lr, fz = s.mass * 9.81;
  console.log(id.padEnd(18), 'm', s.mass, 'L', L.toFixed(2), 'front%', (100 * s.lr / L).toFixed(0), 'cg', s.cg, 'drive', s.drive, 'mu', s.mu, 'caF/FzF', (s.caF / (fz * s.lr / L)).toFixed(1), 'caR/FzR', (s.caR / (fz * s.lf / L)).toFixed(1), 'izzK', s.izzK, 'aeroK', s.aeroK, 'dfF', s.downforceF, 'dfR', s.downforceR, 'susF', s.susF, 'susZ', s.susZ, 'tyreW', s.tyreWidth, 'steerMax', s.steerMax, 'tyreOpt', s.tyreOpt, 'peak', s.tyrePeak);
}
