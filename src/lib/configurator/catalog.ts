import pwOnePoster from "@/assets/pw-one-stage.jpg";
import type {
  Battery,
  Drivetrain,
  Extra,
  Paint,
  RoofOption,
  Swatch,
  Wheel,
} from "@/lib/configurator/options";
import * as pw from "@/lib/configurator/options";
import { realCars } from "@/lib/configurator/real-cars";

/** Everything a buyer can choose on one car. An empty list means the car has no such choice. */
export type Catalog = {
  carId: string;
  /** "PW One", "Audi RS7 Sportback". */
  name: string;
  year: number;
  basePrice: number;
  /** Our own design rather than a real car. */
  concept: boolean;
  drivetrains: Drivetrain[];
  batteries: Battery[];
  paints: Paint[];
  roofs: RoofOption[];
  glass: Swatch[];
  wheels: Wheel[];
  wheelFinishes: Swatch[];
  calipers: Swatch[];
  seats: Swatch[];
  trims: Swatch[];
  extras: Extra[];
  /** Included on every car, whatever is chosen. */
  standardEquipment: { group: string; items: string[] }[];
  /** Standard choices that are not the first in their list. */
  defaults?: { paint?: string };
  note: string;
};

const pwOne: Catalog = {
  carId: pw.CONFIGURABLE_CAR_ID,
  name: "PW One",
  year: 2027,
  basePrice: pw.BASE_PRICE,
  concept: true,
  drivetrains: pw.drivetrains,
  batteries: pw.batteries,
  paints: pw.paints,
  roofs: pw.roofs,
  glass: pw.glass,
  wheels: pw.wheels,
  wheelFinishes: pw.wheelFinishes,
  calipers: pw.calipers,
  seats: pw.seats,
  trims: pw.trims,
  extras: pw.extras,
  standardEquipment: pw.standardEquipment,
  defaults: { paint: "carmine" },
  note: "The PW One is a concept made for this demo. Prices and performance are fictional.",
};

export const catalogs: Record<string, Catalog> = Object.fromEntries(
  [...realCars, pwOne].map((c) => [c.carId, c]),
);

/** The standard car, front three-quarter, as a plain picture. */
export const posterOf = (catalog: Catalog) =>
  catalog.concept ? pwOnePoster : `/renders/cars/${catalog.carId}/poster.jpg`;

export const catalogOf = (carId: string): Catalog => catalogs[carId] ?? pwOne;
