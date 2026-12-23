import {
  BASE_PRICE,
  batteries,
  calipers,
  drivetrains,
  extras,
  finishLabels,
  glass,
  paints,
  roofs,
  seats,
  trims,
  wheelFinishes,
  wheels,
} from "./options";

export type Build = {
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

export const defaultBuild: Build = {
  drivetrain: "rwd",
  battery: "standard",
  paint: "carmine",
  roof: "black",
  glass: "clear",
  wheel: "blade",
  wheelFinish: "silver",
  caliper: "black",
  seat: "black",
  trim: "black",
  extras: [],
};

type SingleKey = Exclude<keyof Build, "extras">;

const catalogs = {
  drivetrain: drivetrains,
  battery: batteries,
  paint: paints,
  roof: roofs,
  glass,
  wheel: wheels,
  wheelFinish: wheelFinishes,
  caliper: calipers,
  seat: seats,
  trim: trims,
} satisfies Record<SingleKey, { id: string }[]>;

const singleKeys = Object.keys(catalogs) as SingleKey[];

/** Accepts anything (URL params, old localStorage) and always returns a valid build. */
export function parseBuild(input: unknown): Build {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const build: Build = { ...defaultBuild, extras: [] };
  for (const key of singleKeys) {
    if (catalogs[key].some((o) => o.id === raw[key])) build[key] = raw[key] as string;
  }
  const picked =
    typeof raw.extras === "string"
      ? raw.extras.split(".")
      : Array.isArray(raw.extras)
        ? raw.extras
        : [];
  build.extras = extras.filter((e) => picked.includes(e.id)).map((e) => e.id);
  return build;
}

/** Only the choices that differ from the default, so share links stay short. */
export function buildToParams(build: Build): Record<string, string> {
  const params: Record<string, string> = {};
  for (const key of singleKeys) {
    if (build[key] !== defaultBuild[key]) params[key] = build[key];
  }
  if (build.extras.length) params.extras = build.extras.join(".");
  return params;
}

const find = <T extends { id: string }>(list: T[], id: string): T =>
  list.find((o) => o.id === id) ?? list[0];

export function resolveBuild(build: Build) {
  return {
    drivetrain: find(drivetrains, build.drivetrain),
    battery: find(batteries, build.battery),
    paint: find(paints, build.paint),
    roof: find(roofs, build.roof),
    glass: find(glass, build.glass),
    wheel: find(wheels, build.wheel),
    wheelFinish: find(wheelFinishes, build.wheelFinish),
    caliper: find(calipers, build.caliper),
    seat: find(seats, build.seat),
    trim: find(trims, build.trim),
    extras: extras.filter((e) => build.extras.includes(e.id)),
  };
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
  return [
    {
      section: "model",
      label: "Model",
      value: r.drivetrain.name,
      price: BASE_PRICE + r.drivetrain.price,
    },
    {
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
    { section: "roof", label: "Roof", value: r.roof.name, price: r.roof.price },
    { section: "roof", label: "Glass", value: r.glass.name, price: r.glass.price },
    { section: "wheels", label: "Wheels", value: r.wheel.name, price: r.wheel.price },
    {
      section: "wheels",
      label: "Wheel finish",
      value: r.wheelFinish.name,
      price: r.wheelFinish.price,
    },
    { section: "wheels", label: "Brake calipers", value: r.caliper.name, price: r.caliper.price },
    { section: "interior", label: "Leather", value: r.seat.name, price: r.seat.price },
    { section: "interior", label: "Seat centres", value: r.trim.name, price: r.trim.price },
    ...r.extras.map((e) => ({
      section: "extras" as const,
      label: e.group,
      value: e.name,
      price: e.price,
    })),
  ];
}

/** The base car on its own, then everything added to it. */
export function priceSplit(build: Build) {
  const total = totalPrice(build);
  const base = BASE_PRICE + resolveBuild(build).drivetrain.price;
  return { base, equipment: total - base, total };
}

export const totalPrice = (build: Build) => priceLines(build).reduce((sum, l) => sum + l.price, 0);

export type TechnicalData = {
  hp: number;
  torque: number;
  zeroSixty: number;
  topSpeed: number;
  range: number;
  weight: number;
  chargeMinutes: number;
  chargeKw: number;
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
    range: r.battery.range + r.drivetrain.rangeDelta + r.wheel.rangeDelta,
    weight: r.drivetrain.weight + r.battery.weight + r.roof.weightDelta + sum((e) => e.weightDelta),
    chargeMinutes: r.battery.chargeMinutes,
    chargeKw: r.battery.chargeKw,
  };
}
