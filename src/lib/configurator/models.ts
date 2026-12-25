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
  real("porsche-911-turbo-s", 4.54, [0.36, 1.05, -0.1]),
  real("porsche-911-carrera-4s", 4.49, [0.36, 1.05, -0.1]),
  real("porsche-911-gt3-rs", 4.56, [0.36, 1.05, -0.1]),
  real("porsche-911-turbo-930", 4.29, [0.35, 1.08, -0.1]),
  real("porsche-718-cayman-gt4", 4.46, [0.36, 1.02, -0.1]),
  real("porsche-cayman-s", 4.34, [0.36, 1.05, -0.1]),
  real("porsche-taycan-turbo-s", 4.96, [0.37, 1.08, -0.2]),
  real("porsche-panamera-4s", 5.05, [0.38, 1.1, -0.2]),
  real("porsche-cayenne-gts-coupe", 4.94, [0.4, 1.35, -0.1]),
  real("porsche-macan-s", 4.7, [0.38, 1.33, -0.1]),
]);

export const modelOf = (carId: string): Model => models[carId];
