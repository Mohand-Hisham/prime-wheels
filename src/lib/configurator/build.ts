import { catalogOf, catalogs, type Catalog } from "./catalog";
import { CONFIGURABLE_CAR_ID, finishLabels } from "./options";

/** One choice from each list. Lists the car does not have are left empty. */
export type Build = {
  car: string;
  drivetrain: string;
  battery: string;
  paint: string;
  roof: string;
  glass: string;
  wheel: string;
  wheelFinish: string;
  caliper: string;
  seat: string;
  trim: string;
  extras: string[];
};

type SingleKey = Exclude<keyof Build, "extras" | "car">;

const lists = {
  drivetrain: "drivetrains",
  battery: "batteries",
  paint: "paints",
  roof: "roofs",
  glass: "glass",
  wheel: "wheels",
  wheelFinish: "wheelFinishes",
  caliper: "calipers",
  seat: "seats",
  trim: "trims",
} as const satisfies Record<SingleKey, keyof Catalog>;

const singleKeys = Object.keys(lists) as SingleKey[];

export function defaultBuild(car: string): Build {
  const catalog = catalogOf(car);
  const build = { car: catalog.carId, extras: [] as string[] } as Build;
  for (const key of singleKeys) build[key] = catalog[lists[key]][0]?.id ?? "";
  if (catalog.defaults?.paint) build.paint = catalog.defaults.paint;
  return build;
}

/**
 * Accepts anything (URL params, old localStorage) and always returns a valid build.
 * Builds without a car were saved when only the PW One could be built.
 */
export function parseBuild(input: unknown): Build {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const car =
    typeof raw.car === "string" && Object.hasOwn(catalogs, raw.car) ? raw.car : CONFIGURABLE_CAR_ID;
  const catalog = catalogOf(car);
  const build = defaultBuild(car);
  for (const key of singleKeys) {
    if (catalog[lists[key]].some((o) => o.id === raw[key])) build[key] = raw[key] as string;
  }
  const picked =
    typeof raw.extras === "string"
      ? raw.extras.split(".")
      : Array.isArray(raw.extras)
        ? raw.extras
        : [];
  build.extras = catalog.extras.filter((e) => picked.includes(e.id)).map((e) => e.id);
  return build;
}

/** Whether saved data or URL params name a car we know, or are an older PW One build. */
export const namesCar = (raw: Record<string, unknown>) =>
  (typeof raw.car === "string" && Object.hasOwn(catalogs, raw.car)) ||
  (raw.car === undefined && [...singleKeys, "extras"].some((k) => k in raw));

/** The car and the choices that differ from its default, so share links stay short. */
export function buildToParams(build: Build): Record<string, string> {
  const standard = defaultBuild(build.car);
  const params: Record<string, string> = { car: build.car };
  for (const key of singleKeys) {
    if (build[key] !== standard[key]) params[key] = build[key];
  }
  if (build.extras.length) params.extras = build.extras.join(".");
  return params;
}

export function resolveBuild(build: Build) {
  const c = catalogOf(build.car);
  const find = <T extends { id: string }>(list: T[], id: string): T | undefined =>
    list.find((o) => o.id === id) ?? list[0];
  return {
    catalog: c,
    // Every car has these three.
    drivetrain: find(c.drivetrains, build.drivetrain)!,
    paint: find(c.paints, build.paint)!,
    wheel: find(c.wheels, build.wheel)!,
    wheelFinish: find(c.wheelFinishes, build.wheelFinish)!,
    battery: find(c.batteries, build.battery),
    roof: find(c.roofs, build.roof),
    glass: find(c.glass, build.glass),
    caliper: find(c.calipers, build.caliper),
    seat: find(c.seats, build.seat),
    trim: find(c.trims, build.trim),
    extras: c.extras.filter((e) => build.extras.includes(e.id)),
  };
}

/** What to call the car: "PW One S", "BMW M5 Competition", "Porsche 911 GT3". */
export function buildName(build: Build) {
  const { catalog, drivetrain } = resolveBuild(build);
  return catalog.concept ? drivetrain.name : catalog.name;
}

export type PriceLine = {
  /** The card on the page where this can be changed. */
  section: SectionId;
  label: string;
  value: string;
  price: number;
};

export type SectionId = "model" | "paint" | "roof" | "wheels" | "interior" | "extras";

export function priceLines(build: Build): PriceLine[] {
  const r = resolveBuild(build);
  const { concept } = r.catalog;
  const lines: (PriceLine | false | undefined)[] = [
    {
      section: "model",
      label: "Model",
      value: concept ? r.drivetrain.name : r.catalog.name,
      price: r.catalog.basePrice + (concept ? r.drivetrain.price : 0),
    },
    !concept && {
      section: "model",
      label: "Version",
      value: r.drivetrain.name,
      price: r.drivetrain.price,
    },
    r.battery && {
      section: "model",
      label: "Battery",
      value: `${r.battery.name}, ${r.battery.detail}`,
      price: r.battery.price,
    },
    {
      section: "paint",
      label: "Paint",
      value: `${r.paint.name}, ${finishLabels[r.paint.finish].toLowerCase()}`,
      price: r.paint.price,
    },
    r.roof && { section: "roof", label: "Roof", value: r.roof.name, price: r.roof.price },
    r.glass && { section: "roof", label: "Glass", value: r.glass.name, price: r.glass.price },
    { section: "wheels", label: "Wheels", value: r.wheel.name, price: r.wheel.price },
    {
      section: "wheels",
      label: "Wheel finish",
      value: r.wheelFinish.name,
      price: r.wheelFinish.price,
    },
    r.caliper && {
      section: "wheels",
      label: "Brake calipers",
      value: r.caliper.name,
      price: r.caliper.price,
    },
    r.seat && {
      section: "interior",
      label: concept ? "Leather" : "Upholstery",
      value: r.seat.name,
      price: r.seat.price,
    },
    r.trim && {
      section: "interior",
      label: concept ? "Seat centres" : "Trim",
      value: r.trim.name,
      price: r.trim.price,
    },
    ...r.extras.map((e) => ({
      section: "extras" as const,
      label: e.group,
      value: e.name,
      price: e.price,
    })),
  ];
  return lines.filter((l): l is PriceLine => !!l);
}

/** The base car on its own, then everything added to it. */
export function priceSplit(build: Build) {
  const total = totalPrice(build);
  const { catalog, drivetrain } = resolveBuild(build);
  const base = catalog.basePrice + drivetrain.price;
  return { base, equipment: total - base, total };
}

export const totalPrice = (build: Build) => priceLines(build).reduce((sum, l) => sum + l.price, 0);

export type TechnicalData = {
  hp: number;
  torque: number;
  zeroSixty: number;
  topSpeed: number;
  weight: number;
  /** Electric cars only. */
  range?: number;
  chargeMinutes?: number;
  chargeKw?: number;
};

export function technicalData(build: Build): TechnicalData {
  const r = resolveBuild(build);
  const sum = (pick: (e: (typeof r.extras)[number]) => number | undefined) =>
    r.extras.reduce((total, e) => total + (pick(e) ?? 0), 0);
  return {
    hp: r.drivetrain.hp,
    torque: r.drivetrain.torque,
    zeroSixty: Math.round((r.drivetrain.zeroSixty + sum((e) => e.zeroSixtyDelta)) * 10) / 10,
    topSpeed: r.drivetrain.topSpeed + sum((e) => e.topSpeedDelta),
    weight:
      r.drivetrain.weight +
      (r.battery?.weight ?? 0) +
      (r.roof?.weightDelta ?? 0) +
      sum((e) => e.weightDelta),
    range: r.battery
      ? r.battery.range + r.drivetrain.rangeDelta + r.wheel.rangeDelta
      : r.drivetrain.range,
    chargeMinutes: r.battery?.chargeMinutes ?? r.drivetrain.chargeMinutes,
    chargeKw: r.battery?.chargeKw ?? r.drivetrain.chargeKw,
  };
}
