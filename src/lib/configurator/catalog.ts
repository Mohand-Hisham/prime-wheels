import type { Drivetrain, Extra, Paint, RoofOption, Swatch, Wheel } from "./options";
import { realCars } from "./real-cars";

/** Everything a buyer can choose on one car. An empty list means the car has no such choice. */
export type Catalog = {
  carId: string;
  /** "Porsche 911 GT3 RS". */
  name: string;
  year: number;
  basePrice: number;
  drivetrains: Drivetrain[];
  paints: Paint[];
  roofs: RoofOption[];
  glass: Swatch[];
  wheels: Wheel[];
  wheelFinishes: Swatch[];
  calipers: Swatch[];
  seats: Swatch[];
  /** What the choice of seats is called, when it is not the whole upholstery. */
  seatsLabel?: string;
  trims: Swatch[];
  /** The car whose cabin is pictured instead, for cars that have no 3D cabin of their own. */
  cabinFrom?: string;
  extras: Extra[];
  /** Included on every car, whatever is chosen. */
  standardEquipment: { group: string; items: string[] }[];
  /** Standard choices that are not the first in their list. */
  defaults?: { paint?: string };
  note: string;
};

export const catalogs: Record<string, Catalog> = Object.fromEntries(
  realCars.map((c) => [c.carId, c]),
);

/** The standard car, front three-quarter, as a plain picture. */
export const posterOf = (catalog: Catalog) => `/renders/cars/${catalog.carId}/poster.jpg`;

/** Whether the car can be built. The others can only be looked at in photographs. */
export const isBuildable = (carId: string) => Object.hasOwn(catalogs, carId);

export const catalogOf = (carId: string): Catalog => catalogs[carId] ?? realCars[0];
