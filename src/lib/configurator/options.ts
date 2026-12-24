/**
 * Everything a buyer can choose on the PW One, and what each choice costs and does.
 * The 3D scene, the price, the technical data and the share link all read from this file,
 * so adding an option here is enough to make it appear everywhere.
 */

export const CONFIGURABLE_CAR_ID = "pw-one";
export const BASE_PRICE = 118_000;

export type PaintFinish = "solid" | "metallic" | "pearl" | "matte";

export type Paint = {
  id: string;
  name: string;
  finish: PaintFinish;
  color: string;
  price: number;
};

export type Wheel = {
  id: string;
  name: string;
  detail: string;
  /** "std" is the wheel a real car came with. */
  design: "blade" | "aero" | "mesh" | "five" | "eight" | "std";
  price: number;
  rangeDelta: number;
};

export type Swatch = { id: string; name: string; color: string; price: number };

export type RoofOption = {
  id: string;
  name: string;
  detail: string;
  surface: "body" | "black" | "carbon" | "white";
  price: number;
  weightDelta: number;
};

export type Drivetrain = {
  id: string;
  name: string;
  detail: string;
  price: number;
  hp: number;
  torque: number;
  zeroSixty: number;
  topSpeed: number;
  weight: number;
  /** Miles lost compared with the most efficient drivetrain. */
  rangeDelta: number;
  /** Electric cars without a choice of battery. */
  range?: number;
  chargeMinutes?: number;
  chargeKw?: number;
};

export type Battery = {
  id: string;
  name: string;
  detail: string;
  price: number;
  range: number;
  chargeMinutes: number;
  chargeKw: number;
  weight: number;
};

export type Extra = {
  id: string;
  name: string;
  detail: string;
  price: number;
  group: "Comfort" | "Assistance" | "Performance";
  weightDelta?: number;
  zeroSixtyDelta?: number;
  topSpeedDelta?: number;
};

export const drivetrains: Drivetrain[] = [
  {
    id: "rwd",
    name: "PW One",
    detail: "Single motor, rear-wheel drive",
    price: 0,
    hp: 402,
    torque: 339,
    zeroSixty: 4.3,
    topSpeed: 149,
    weight: 4310,
    rangeDelta: 0,
  },
  {
    id: "awd",
    name: "PW One S",
    detail: "Dual motor, all-wheel drive",
    price: 17_500,
    hp: 590,
    torque: 524,
    zeroSixty: 3.2,
    topSpeed: 162,
    weight: 4530,
    rangeDelta: -16,
  },
  {
    id: "turbo",
    name: "PW One Performance",
    detail: "Dual motor, launch control, rear-axle steering",
    price: 46_000,
    hp: 871,
    torque: 737,
    zeroSixty: 2.4,
    topSpeed: 187,
    weight: 4640,
    rangeDelta: -34,
  },
];

export const batteries: Battery[] = [
  {
    id: "standard",
    name: "Standard battery",
    detail: "82 kWh",
    price: 0,
    range: 318,
    chargeMinutes: 22,
    chargeKw: 270,
    weight: 0,
  },
  {
    id: "long-range",
    name: "Long-range battery",
    detail: "105 kWh",
    price: 8_900,
    range: 402,
    chargeMinutes: 18,
    chargeKw: 320,
    weight: 165,
  },
];

export const paints: Paint[] = [
  { id: "chalk", name: "Chalk White", finish: "solid", color: "#e4e4df", price: 0 },
  { id: "ink", name: "Ink Black", finish: "solid", color: "#050506", price: 0 },
  { id: "signal", name: "Signal Red", finish: "solid", color: "#b00710", price: 0 },
  { id: "silver", name: "Mercury Silver", finish: "metallic", color: "#b4b8bc", price: 1_200 },
  { id: "graphite", name: "Graphite Grey", finish: "metallic", color: "#3a3f45", price: 1_200 },
  { id: "carmine", name: "Carmine", finish: "metallic", color: "#8f0512", price: 1_200 },
  { id: "lagoon", name: "Lagoon Blue", finish: "metallic", color: "#0b3f7d", price: 1_200 },
  { id: "pine", name: "Pine Green", finish: "metallic", color: "#0c3b2b", price: 1_200 },
  { id: "copper", name: "Copper Dusk", finish: "metallic", color: "#9a4a22", price: 1_200 },
  { id: "pearl", name: "Glacier Pearl", finish: "pearl", color: "#dfe3e6", price: 3_400 },
  { id: "aurora", name: "Aurora Violet", finish: "pearl", color: "#3d2a6b", price: 3_400 },
  { id: "matte-slate", name: "Slate Matte", finish: "matte", color: "#4d545b", price: 4_800 },
  { id: "matte-sage", name: "Sage Matte", finish: "matte", color: "#6f7a69", price: 4_800 },
];

export const finishLabels: Record<PaintFinish, string> = {
  solid: "Solid",
  metallic: "Metallic",
  pearl: "Pearl",
  matte: "Matte",
};

export const wheels: Wheel[] = [
  {
    id: "blade",
    name: "20-inch Blade",
    detail: "Forged twin-spoke",
    design: "blade",
    price: 0,
    rangeDelta: 0,
  },
  {
    id: "aero",
    name: "20-inch Aero",
    detail: "Closed face, adds 11 mi of range",
    design: "aero",
    price: 1_900,
    rangeDelta: 11,
  },
  {
    id: "mesh",
    name: "21-inch Mesh",
    detail: "Fifteen-spoke, wider tyre, 9 mi less range",
    design: "mesh",
    price: 3_600,
    rangeDelta: -9,
  },
];

export const wheelFinishes: Swatch[] = [
  { id: "silver", name: "Bright Silver", color: "#c3c6c9", price: 0 },
  { id: "black", name: "Gloss Black", color: "#0b0b0c", price: 650 },
  { id: "bronze", name: "Satin Bronze", color: "#5e4a36", price: 950 },
];

export const calipers: Swatch[] = [
  { id: "black", name: "Black", color: "#0d0d0e", price: 0 },
  { id: "red", name: "Red", color: "#b80a0a", price: 900 },
  { id: "yellow", name: "Yellow", color: "#e2a900", price: 900 },
  { id: "blue", name: "Acid Blue", color: "#0a7fb5", price: 900 },
];

export const roofs: RoofOption[] = [
  {
    id: "black",
    name: "Gloss black",
    detail: "Contrast roof and lower body",
    surface: "black",
    price: 0,
    weightDelta: 0,
  },
  {
    id: "body",
    name: "Body colour",
    detail: "Painted to match the exterior",
    surface: "body",
    price: 800,
    weightDelta: 0,
  },
  {
    id: "carbon",
    name: "Carbon fibre",
    detail: "Exposed weave, 46 lb lighter",
    surface: "carbon",
    price: 5_200,
    weightDelta: -46,
  },
];

export const glass: Swatch[] = [
  { id: "clear", name: "Clear", color: "#9fb0b3", price: 0 },
  { id: "privacy", name: "Privacy", color: "#0c0f11", price: 550 },
];

export const seats: Swatch[] = [
  { id: "black", name: "Black", color: "#0f0f10", price: 0 },
  { id: "stone", name: "Stone", color: "#8b8378", price: 1_800 },
  { id: "cognac", name: "Cognac", color: "#55290f", price: 1_800 },
  { id: "bordeaux", name: "Bordeaux", color: "#4a0a12", price: 1_800 },
  { id: "chalk", name: "Chalk", color: "#cfccc4", price: 2_400 },
  { id: "navy", name: "Deep Navy", color: "#0d1a30", price: 2_400 },
];

export const trims: Swatch[] = [
  { id: "black", name: "Black weave", color: "#0a0a0b", price: 0 },
  { id: "grey", name: "Slate weave", color: "#3b3e42", price: 600 },
  { id: "sand", name: "Sand weave", color: "#776a57", price: 600 },
];

export const extras: Extra[] = [
  {
    id: "seats-climate",
    name: "Heated and ventilated seats",
    detail: "18-way adjustment with memory for two drivers",
    price: 2_900,
    group: "Comfort",
    weightDelta: 22,
  },
  {
    id: "audio",
    name: "Surround sound system",
    detail: "16 speakers, 1,050 watts",
    price: 3_700,
    group: "Comfort",
    weightDelta: 18,
  },
  {
    id: "head-up",
    name: "Head-up display",
    detail: "Speed and navigation in your line of sight",
    price: 1_950,
    group: "Assistance",
  },
  {
    id: "drive-assist",
    name: "Highway assist",
    detail: "Adaptive cruise with active lane centring",
    price: 2_600,
    group: "Assistance",
  },
  {
    id: "camera",
    name: "Surround-view cameras",
    detail: "360-degree view for tight parking",
    price: 1_250,
    group: "Assistance",
  },
  {
    id: "ceramic",
    name: "Ceramic brakes",
    detail: "Shorter stops, 48 lb lighter",
    price: 8_600,
    group: "Performance",
    weightDelta: -48,
  },
  {
    id: "track",
    name: "Track package",
    detail: "Launch mode and raised speed limiter",
    price: 6_400,
    group: "Performance",
    zeroSixtyDelta: -0.1,
    topSpeedDelta: 8,
  },
];

/** Included on every car, whatever is chosen. */
export const standardEquipment: { group: string; items: string[] }[] = [
  {
    group: "Exterior",
    items: ["LED light blades front and rear", "Heated door mirrors", "Flush door handles"],
  },
  {
    group: "Interior",
    items: [
      "Central driving position",
      "Three seats in leather",
      "Driver display behind the wheel",
    ],
  },
  {
    group: "Technology",
    items: ["Over-the-air updates", "Phone as key", "Emergency braking with pedestrian detection"],
  },
];
