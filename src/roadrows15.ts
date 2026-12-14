// roadrows15.ts - CAR BATCH 15's road tyres as drawn: the eight roster cars that gain a race build
// (newcars22.ts) keep the tyres they have today on their road version (roadrows.ts takes them),
// while their switch is on (carpaint.ts TYRE_LOOK then holds the race build's).
import { FIX } from './core/fixes.ts';

/** Batch 15's road versions' tyres (m: front and rear widths, the diameter, the rim). */
export const BATCH15_ROAD_TYRE: Record<string,
  { wF: number; wR: number; dia: number; rim: number }> = {
  ...(FIX.gtrgt3 ? { 'nissun-gtarr': { wF: 0.255, wR: 0.285, dia: 0.708, rim: 0.508 } } : {}),
  ...(FIX.huragt3 ? { 'lambo-awd': { wF: 0.245, wR: 0.305, dia: 0.672, rim: 0.508 } } : {}),
  ...(FIX.vantgt3 ? { 'aston-vantage': { wF: 0.255, wR: 0.295, dia: 0.712, rim: 0.508 } } : {}),
  ...(FIX.astrabtcc ? { 'ashtray-j': { wF: 0.205, wR: 0.205, dia: 0.632, rim: 0.406 } } : {}),
  ...(FIX.i30btcc ? { 'hiyundai-i30n': { wF: 0.235, wR: 0.235, dia: 0.6471, rim: 0.483 } } : {}),
  ...(FIX.rs200gb ? { 'fjord-rs200': { wF: 0.225, wR: 0.225, dia: 0.631, rim: 0.406 } } : {}),
  ...(FIX.cinqmaxi ? { 'renolt-cinqt2': { wF: 0.195, wR: 0.225, dia: 0.545, rim: 0.33 } } : {}),
  ...(FIX.corsas1600 ? { 'coarsa-c': { wF: 0.175, wR: 0.175, dia: 0.583, rim: 0.356 } } : {}),
};
