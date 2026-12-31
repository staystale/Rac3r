// seriesspec.ts - SERIES ENTRY BY SPEC (?upvariety, owner 12-15): with every car reaching level 10,
// a level number no longer says what a car is, so a build enters a series by its ACTUAL spec at its
// levels: its power to weight (kW/t) within the band of the series' own cars at their race spec
// (the natives' roster rows, the road versions' race rows), and a drive the series' cars have
// (the 4WD turbos are four-wheel drive, a road car is converted at its race DRIVETRAIN level). The
// series' type and engine band are its member list's (carclass.ts); upgrades never change them.
import { type Curve } from './cars.ts';
import { rosterRowOf } from './rosterrow.ts';
import {
  LEVEL_MAX, STAT_NAMES, levelMods, peakPowerKw, rallyBuildSpec, rallyLevels, rallyRowOf,
  stockLevels, type CarLevels,
} from './carlevels.ts';
import { roadIdOf } from './raceversions.ts';

/** A way of driving the wheels. */
export type DriveKind = 'fwd' | 'rwd' | 'awd';

/** A series' band: the kW/t its cars span and the drives they have. */
export interface SeriesBand { low: number; high: number; drives: DriveKind[]; types: string[] }

/** A car's spec as a series sees it. */
export interface SeriesSpec { kwPerTonne: number; drive: DriveKind }

// a car within this share of the band's edge still fits (the race rows' own rounding)
const BAND_SLACK = 0.03;

/**
 * A drive share as a kind (RosterRow.drive: the front axle's share).
 * @param drive the share, 0 rear to 1 front
 * @returns the kind
 */
export const driveKindOf = (drive: number): DriveKind =>
  drive > 0.01 && drive < 0.99 ? 'awd' : drive >= 0.99 ? 'fwd' : 'rwd';

/**
 * Power to weight of a torque curve and a mass.
 * @param curve the torque curve
 * @param massKg the mass, kg
 * @returns kW per tonne (0 for no mass)
 */
const kwPerTonneOf = (curve: Curve, massKg: number): number =>
  massKg > 0 ? peakPowerKw(curve) / (massKg / 1000) : 0;

/**
 * A series' band from its own cars: the natives at their roster rows, the road versions at their
 * race rows.
 * @param natives the series' own car ids
 * @param builds the race versions (build keys) that join it
 * @returns the band
 */
export function bandOf(natives: string[], builds: string[]): SeriesBand {
  const rows = [...natives.map((nativeId) => rosterRowOf(nativeId)),
    ...builds.map((buildId) => rallyRowOf(buildId))].filter((row) => !!row);
  const powers = rows.map((row) => kwPerTonneOf(row!.curve, row!.mass));
  return { low: powers.length ? Math.min(...powers) : 0,
    high: powers.length ? Math.max(...powers) : 0,
    drives: [...new Set(rows.map((row) => driveKindOf(row!.drive)))], types: [] };
}

// the specs worked out, by car and levels (a spec is asked for again and again by the limits, the
// fields and the cards; it is the same each time), and how many are kept before they start again
const SPECS = new Map<string, SeriesSpec | null>();
const SPECS_MOST = 20000;

/**
 * A car's spec at its levels: its power to weight with the levels' power and weight, and its drive
 * (a road version's rally conversion at its race DRIVETRAIN level).
 * @param carId the roster id, or a build key (the race version it is fitted as)
 * @param levels its levels
 * @returns the spec, or null for a car not in the roster
 */
export function specAt(carId: string, levels: CarLevels): SeriesSpec | null {
  const key = carId + '|' + STAT_NAMES.map((stat) => levels[stat]).join();
  const known = SPECS.get(key);
  if (known !== undefined) return known;
  const row = rosterRowOf(roadIdOf(carId));
  let spec: SeriesSpec | null = null;
  if (row) {
    const mods = levelMods(carId, levels);
    const build = rallyBuildSpec(carId, levels);
    spec = { kwPerTonne: kwPerTonneOf(row.curve, row.mass * mods.mass) * mods.power,
      drive: driveKindOf(build ? build.drive : row.drive) };
  }
  if (SPECS.size >= SPECS_MOST) SPECS.clear();
  SPECS.set(key, spec);
  return spec;
}

/**
 * Whether a car at its levels fits a series' band: it is upgraded (ENGINE or BODY over its stock:
 * at its stock spec it is its road car), its power to weight is no more than the band's top, and
 * is the band's bottom or more - or its levels reach its own race build's ENGINE and BODY (a road
 * version is in its series at its race levels by definition: the folkrace cars hardly differ from
 * their road cars in power to weight) - and its drive is one the series has.
 * @param carId the roster id, or a build key (the race version the series would run)
 * @param levels its levels
 * @param band the series' band
 * @param carType the car's own type (its road class's)
 * @returns true when it fits
 */
export function fitsBand(carId: string, levels: CarLevels, band: SeriesBand, carType: string):
  boolean {
  const spec = specAt(carId, levels), stock = stockLevels(carId), race = rallyLevels(carId);
  if (!spec || !stock) return false;
  const isUpgraded = levels.engine > stock.engine || levels.body > stock.body;
  const isBuilt = !!race && levels.engine >= race.engine && levels.body >= race.body;
  const isFastEnough = spec.kwPerTonne >= band.low * (1 - BAND_SLACK) || isBuilt;
  return isUpgraded && isFastEnough && spec.kwPerTonne <= band.high * (1 + BAND_SLACK)
    && band.drives.includes(spec.drive) && band.types.includes(carType);
}

/**
 * Whether a car could be fitted for a series at all: some levels fit its band - the best spec
 * (every stat at 10: power to weight only rises with the levels) reaches the band's bottom, and
 * the least upgrade (ENGINE one level up) is not already over the band's top, in a drive the
 * series has. A fully built 126 stays far under a GT3 car's power to weight, so it never reaches
 * GT3; a car already faster than a Folkrace car at stock is no Folkrace car.
 * @param carId the roster id
 * @param band the series' band
 * @param carType the car's own type (its road class's)
 * @returns true when some levels fit it
 */
export function canReachBand(carId: string, band: SeriesBand, carType: string): boolean {
  const stock = stockLevels(carId);
  if (!stock) return false;
  const best = Object.fromEntries(STAT_NAMES.map((stat) => [stat, LEVEL_MAX])) as CarLevels;
  const least = { ...stock, engine: Math.min(LEVEL_MAX, stock.engine + 1) };
  const high = specAt(carId, best), low = specAt(carId, least);
  return !!high && !!low && high.kwPerTonne >= band.low * (1 - BAND_SLACK)
    && low.kwPerTonne <= band.high * (1 + BAND_SLACK) && band.drives.includes(high.drive)
    && band.types.includes(carType);
}
