/** The kinds of things a buyer can choose. What each car offers is in real-cars.ts. */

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
  /** "std" is the wheel the car came with. */
  design: "mesh" | "five" | "eight" | "std";
  price: number;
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
  /** Miles on a charge, for electric cars. */
  range?: number;
  chargeMinutes?: number;
  chargeKw?: number;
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

export const finishLabels: Record<PaintFinish, string> = {
  solid: "Solid",
  metallic: "Metallic",
  pearl: "Pearl",
  matte: "Matte",
};
