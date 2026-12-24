import { CONFIGURABLE_CAR_ID } from "./options";

type Vec3 = [number, number, number];

/** What the live 3D view needs to know about a car. Metres, with the nose towards +z. */
export type Model = {
  url: string;
  length: number;
  /** Where the driver's eyes are. */
  eye: Vec3;
  /** The front doors are separate parts, so they can open. */
  doors: boolean;
};

const real = (id: string, length: number, eye: Vec3, doors = false): [string, Model] => [
  id,
  { url: `/models/${id}.glb`, length, eye, doors },
];

const models: Record<string, Model> = Object.fromEntries([
  [
    CONFIGURABLE_CAR_ID,
    { url: "/models/pw-one.glb", length: 4.6, eye: [0, 0.92, 0.4] as Vec3, doors: true },
  ],
  real("porsche-911-turbo-s", 4.54, [0.36, 1.05, -0.1]),
  real("mclaren-720s", 4.54, [0.36, 1, 0.1]),
  real("range-rover-sport", 4.88, [0.4, 1.45, 0.1]),
  real("porsche-718-cayman-gt4", 4.46, [0.36, 1.02, -0.1]),
  real("tesla-model-3", 4.69, [0.36, 1.1, -0.2]),
  real("bmw-m3", 4.67, [0.36, 1.08, -0.2]),
  real("lamborghini-aventador", 4.78, [0.36, 0.95, -0.2]),
  real("chevrolet-camaro-ss", 4.78, [0.36, 1.05, -0.2]),
  real("audi-rs7", 5.01, [0.36, 1.1, -0.2]),
  real("pagani-zonda", 4.4, [0.36, 0.93, 0.05]),
  real("volvo-s90", 4.97, [0.36, 1.13, -0.2], true),
  real("nissan-gt-r", 4.65, [0.36, 1.07, -0.2]),
  real("mercedes-e-class", 4.88, [0.36, 1.13, -0.2], true),
  real("honda-e", 4.25, [0.33, 1.2, -0.2]),
  real("mini-cooper-s", 3.75, [-0.3, 1.03, -0.12]),
]);

export const modelOf = (carId: string): Model => models[carId] ?? models[CONFIGURABLE_CAR_ID];
