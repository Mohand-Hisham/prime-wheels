import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { resolveBuild, type Build } from "@/lib/configurator/build";
import { applyFinish, createCarMaterials, type CarMaterials } from "./materials";
import { tyreGeometry, wheelGeometry } from "./wheels";

export const MODEL_URL = "/models/pw-one.glb";

const STEER = 0.34;
const DOOR_ANGLE = 1.02;
const UP = new THREE.Vector3(0, 1, 0);

type WheelSlot = { node: THREE.Object3D; stock: THREE.Object3D; side: 1 | -1 };
type Hinge = { node: THREE.Object3D; axis: THREE.Vector3; rest: THREE.Quaternion; sign: 1 | -1 };
type Car = {
  root: THREE.Group;
  materials: CarMaterials;
  roofs: THREE.Mesh[];
  wheels: WheelSlot[];
  hinges: Hinge[];
};

/** Turns a world axis into the space of the node's parent, so parts can be rotated around it. */
function axisInParent(node: THREE.Object3D, axis: THREE.Vector3) {
  const q = node.parent!.getWorldQuaternion(new THREE.Quaternion()).invert();
  return axis.clone().applyQuaternion(q).normalize();
}

/** The source file has the front wheels at full lock. This sets a natural angle instead. */
function steerFrontWheels(root: THREE.Object3D) {
  for (const [name, side] of [
    ["WheelFrontL", 1],
    ["WheelFrontR", -1],
  ] as const) {
    const node = root.getObjectByName(name);
    if (!node) continue;
    const axle = new THREE.Vector3(1, 0, 0).applyQuaternion(
      node.getWorldQuaternion(new THREE.Quaternion()),
    );
    // Yaw of the axle, ignoring which way round it points.
    let yaw = Math.atan2(-axle.z, axle.x);
    if (yaw > Math.PI / 2) yaw -= Math.PI;
    if (yaw < -Math.PI / 2) yaw += Math.PI;
    const target = Math.sign(yaw || side) * STEER;
    node.quaternion.premultiply(
      new THREE.Quaternion().setFromAxisAngle(axisInParent(node, UP), target - yaw),
    );
  }
}

function prepareCar(source: THREE.Group): Car {
  const root = source.clone(true);
  root.updateMatrixWorld(true);

  const originals = new Map<string, THREE.MeshStandardMaterial>();
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) originals.set(o.material.name, o.material);
  });
  const materials = createCarMaterials(originals);
  const swap: Record<string, THREE.Material> = {
    "Paint 1 Carmine": materials.paint,
    "Paint 2 Carmine": materials.gloss,
    Glass: materials.glass,
    Rim1: materials.rim,
    Rim2: materials.rimAccent,
    Brake: materials.caliper,
    Disc: materials.disc,
    "Interior 3 Carmine": materials.leather,
    "Interior 2": materials.weave,
    Headlight: materials.headlight,
    Brakelight: materials.brakelight,
  };

  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const isGlass = o.material.name === "Glass";
    // The steering hub borrows a corner of the number plate texture. Plain metal looks better.
    const isHub = o.material.name === "License" && !o.name.startsWith("License");
    o.material = isHub ? materials.rimAccent : (swap[o.material.name] ?? o.material);
    if (isGlass) o.renderOrder = 2;
  });

  steerFrontWheels(root);

  const wheels: WheelSlot[] = [];
  for (const name of ["WheelFrontL", "WheelFrontR", "WheelRearL", "WheelRearR"]) {
    const node = root.getObjectByName(name);
    const stock = root.getObjectByName(`${name}Rim`);
    const side = name.endsWith("L") ? 1 : -1;
    const disc = root.getObjectByName(`${name}BrakeDisc`);
    // One rear disc sits outside the wheel in the source file. Move it behind the spokes.
    if (disc && Math.sign(disc.position.x) === side) disc.position.x *= -1;
    if (!node || !stock) continue;
    wheels.push({ node, stock, side });

    for (const part of node.children) if (part.name.startsWith("Tyre")) part.visible = false;
    const tyre = tyreGeometry();
    const group = new THREE.Group();
    group.add(
      new THREE.Mesh(tyre.side, materials.tyreSide),
      new THREE.Mesh(tyre.tread, materials.tyreTread),
    );
    group.rotation.y = (side * Math.PI) / 2;
    node.add(group);
  }

  const hinges: Hinge[] = [];
  for (const [name, sign] of [
    ["BodyDoorLColor1", 1],
    ["BodyDoorRColor1", -1],
  ] as const) {
    const node = root.getObjectByName(name);
    if (node)
      hinges.push({ node, axis: axisInParent(node, UP), rest: node.quaternion.clone(), sign });
  }

  const roofs = ["BodyRoofPanel", "BodyHoodTopgrill"]
    .map((n) => root.getObjectByName(n))
    .filter((o): o is THREE.Mesh => o instanceof THREE.Mesh);

  return { root, materials, roofs, wheels, hinges };
}

export type CarModelProps = {
  build: Build;
  doorsOpen: boolean;
  lightsOn: boolean;
  /** The camera is in the cabin. */
  inside: boolean;
  /** Draws an upside-down copy below the floor, which reads as a polished studio floor. */
  reflection?: boolean;
  onSettled?: () => void;
};

export function CarModel({
  build,
  doorsOpen,
  lightsOn,
  inside,
  reflection,
  onSettled,
}: CarModelProps) {
  // Second argument off: no Draco. Third argument on: geometry is meshopt-compressed.
  const { scene } = useGLTF(MODEL_URL, false, true);
  const invalidate = useThree((s) => s.invalidate);
  const car = useMemo(() => prepareCar(scene), [scene]);
  const mirrorRef = useRef<THREE.Group>(null);
  const choice = useMemo(() => {
    // The 3D model is the PW One, which has a choice in every list.
    const r = resolveBuild(build);
    return {
      ...r,
      roof: r.roof!,
      glass: r.glass!,
      caliper: r.caliper!,
      seat: r.seat!,
      trim: r.trim!,
    };
  }, [build]);

  const targets = useMemo(
    () => ({
      paint: new THREE.Color(choice.paint.color),
      rim: new THREE.Color(choice.wheelFinish.color),
      caliper: new THREE.Color(choice.caliper.color),
      leather: new THREE.Color(choice.seat.color),
      weave: new THREE.Color(choice.trim.color),
      glass: new THREE.Color(choice.glass.id === "privacy" ? "#040506" : "#1d2526"),
    }),
    [choice],
  );
  const first = useRef(true);
  const door = useRef(0);
  const settled = useRef(false);

  useEffect(() => {
    applyFinish(car.materials.paint, choice.paint.finish);
    car.materials.rim.roughness = choice.wheelFinish.id === "bronze" ? 0.4 : 0.27;
    car.materials.rim.metalness = choice.wheelFinish.id === "black" ? 0.4 : 0.86;
    car.materials.rim.clearcoat = choice.wheelFinish.id === "black" ? 1 : 0.3;
    const surface = {
      body: car.materials.paint,
      black: car.materials.gloss,
      carbon: car.materials.carbon,
    }[choice.roof.surface];
    for (const mesh of car.roofs) mesh.material = surface;
    settled.current = false;
    invalidate();
  }, [car, choice, invalidate]);

  useEffect(() => {
    // From inside, tinted glass would only grey out the view.
    car.materials.glass.opacity = inside ? 0.05 : choice.glass.id === "privacy" ? 0.88 : 0.34;
    invalidate();
  }, [car, choice.glass.id, inside, invalidate]);

  useEffect(() => {
    const { headlight, brakelight } = car.materials;
    headlight.emissiveIntensity = lightsOn ? 14 : 0.35;
    brakelight.emissiveIntensity = lightsOn ? 2.6 : 0.5;
    invalidate();
  }, [car, lightsOn, invalidate]);

  // Swap wheel designs. "blade" is the wheel in the car file, the others are generated.
  useEffect(() => {
    const geometry = wheelGeometry(choice.wheel.design);
    const added: THREE.Object3D[] = [];
    for (const { node, stock, side } of car.wheels) {
      stock.visible = !geometry;
      if (!geometry) continue;
      const group = new THREE.Group();
      const face = new THREE.Mesh(geometry.face, car.materials.rim);
      const accent = new THREE.Mesh(geometry.accent, car.materials.rimAccent);
      group.add(face, accent);
      group.rotation.y = (side * Math.PI) / 2;
      node.add(group);
      added.push(group);
    }
    settled.current = false;
    invalidate();
    return () => added.forEach((g) => g.removeFromParent());
  }, [car, choice.wheel.design, invalidate]);

  useEffect(() => {
    settled.current = false;
    invalidate();
  }, [doorsOpen, targets, invalidate]);

  // The reflection shares geometry and materials, so it only has to copy the moving parts.
  useEffect(() => {
    const holder = mirrorRef.current;
    if (!holder) return;
    const copy = car.root.clone(true);
    holder.add(copy);
    invalidate();
    return () => void copy.removeFromParent();
  }, [car, choice.wheel.design, choice.roof.surface, reflection, invalidate]);

  useFrame((_, delta) => {
    if (settled.current) return;
    const { materials } = car;
    const k = first.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 9);
    let moving = false;
    const pairs: [THREE.Color, THREE.Color][] = [
      [materials.paint.color, targets.paint],
      [materials.rim.color, targets.rim],
      [materials.caliper.color, targets.caliper],
      [materials.leather.color, targets.leather],
      [materials.weave.color, targets.weave],
      [materials.glass.color, targets.glass],
    ];
    for (const [current, target] of pairs) {
      current.lerp(target, k);
      const gap =
        Math.abs(current.r - target.r) +
        Math.abs(current.g - target.g) +
        Math.abs(current.b - target.b);
      if (gap > 0.002) moving = true;
      else current.copy(target);
    }

    const goal = doorsOpen ? 1 : 0;
    door.current += (goal - door.current) * (first.current ? 1 : k * 0.55);
    if (Math.abs(goal - door.current) > 0.002) moving = true;
    else door.current = goal;
    const turn = new THREE.Quaternion();
    for (const { node, axis, rest, sign } of car.hinges) {
      turn.setFromAxisAngle(axis, -sign * DOOR_ANGLE * door.current);
      node.quaternion.copy(rest).premultiply(turn);
      const twin = mirrorRef.current?.getObjectByName(node.name);
      twin?.quaternion.copy(node.quaternion);
    }

    first.current = false;
    if (moving) invalidate();
    else {
      settled.current = true;
      onSettled?.();
    }
  });

  return (
    <>
      <primitive object={car.root} />
      {reflection && <group ref={mirrorRef} scale={[1, -1, 1]} position={[0, 0.012, 0]} />}
    </>
  );
}

useGLTF.preload(MODEL_URL, false, true);
