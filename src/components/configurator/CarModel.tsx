import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { resolveBuild, type Build } from "@/lib/configurator/build";
import { fileFor } from "@/lib/configurator/models";
import { applyFinish } from "./materials";
import { wheelGeometry } from "./wheels";

const DOOR_ANGLE = 1.05;
const DISC = new THREE.CylinderGeometry(0.217, 0.217, 0.022, 96).rotateX(Math.PI / 2);

const WHITE = new THREE.Color("#dcdad0");
const BLACK = new THREE.Color("#060607");

type Colours = Record<"paint" | "rim" | "caliper" | "leather" | "trim" | "glass", THREE.Color>;

/**
 * Lets two colours change inside a textured material. The second picture in the car file says
 * where: red for leather, blue for wood, with the painted shading in green.
 */
function dye(material: THREE.MeshStandardMaterial, colours: Colours) {
  const mask = material.aoMap;
  material.aoMap = null;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.dyeMask = { value: mask };
    shader.uniforms.dyeLeather = { value: colours.leather };
    shader.uniforms.dyeTrim = { value: colours.trim };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform sampler2D dyeMask;
        uniform vec3 dyeLeather, dyeTrim;`,
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        vec3 dyed = texture2D(dyeMask, vMapUv).rgb;
        diffuseColor.rgb = mix(diffuseColor.rgb, dyeLeather * dyed.g * 2.0, dyed.r);
        diffuseColor.rgb = mix(diffuseColor.rgb, dyeTrim * dyed.g * 2.0, dyed.b);`,
      );
  };
  material.customProgramCacheKey = () => "dyed";
}

function prepare(source: THREE.Group) {
  const root = source.clone(true);
  const colours: Colours = {
    paint: new THREE.Color(),
    rim: new THREE.Color(),
    caliper: new THREE.Color(),
    leather: new THREE.Color(),
    trim: new THREE.Color(),
    glass: new THREE.Color(),
  };
  const physical = (settings: THREE.MeshPhysicalMaterialParameters) =>
    new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...settings });
  const clear = (settings: THREE.MeshPhysicalMaterialParameters) =>
    physical({ roughness: 0, transparent: true, depthWrite: false, ...settings });

  const paint = physical({});
  const roof = physical({});
  const rim = physical({});
  const caliper = physical({ roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 });
  const glass = clear({ envMapIntensity: 1.1 });
  const own: Record<string, THREE.MeshPhysicalMaterial> = {
    paint,
    rim,
    caliper,
    glass,
    lens: clear({ color: "#f4f7f8", opacity: 0.14 }),
    redlens: clear({ color: "#7a0408", opacity: 0.72 }),
    leather: physical({ roughness: 0.52 }),
    trim: physical({ roughness: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.2 }),
    carbon: physical({
      color: "#17181a",
      metalness: 0.3,
      roughness: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    }),
    lamp: physical({ color: "#dfe4e8", emissive: "#eef5ff", roughness: 0.2 }),
    tail: physical({ color: "#5a0306", emissive: "#ff0a08", roughness: 0.2, clearcoat: 1 }),
  };
  // The same colour objects everywhere, so one change reaches every part.
  paint.color = colours.paint;
  rim.color = colours.rim;
  caliper.color = colours.caliper;
  glass.color = colours.glass;
  own.leather.color = colours.leather;
  own.trim.color = colours.trim;

  const seen = new Map<string, THREE.Material>();
  const roofs = new Set(root.getObjectByName("roof")?.children ?? []);
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const stock = o.material as THREE.MeshStandardMaterial;
    const { name } = stock;
    if (own[name]) {
      o.material = name === "paint" && roofs.has(o) ? roof : own[name];
      if (own[name].transparent) o.renderOrder = name === "glass" ? 3 : 2;
      o.castShadow = o.receiveShadow = !own[name].transparent;
      return;
    }
    if (!seen.has(name)) {
      const copy = stock.clone();
      if (name.startsWith("dyed ")) dye(copy, colours);
      if (name.includes("screen ")) {
        copy.emissive.set("#ffffff");
        copy.emissiveMap = copy.map;
        copy.emissiveIntensity = 0.9;
        copy.roughness = 0.15;
      }
      seen.set(name, copy);
    }
    o.material = seen.get(name)!;
    o.castShadow = o.receiveShadow = true;
  });

  const doors = (["doorL", "doorR"] as const).flatMap((name) => {
    const node = root.getObjectByName(name);
    return node ? [{ node, sign: name === "doorL" ? -1 : 1 }] : [];
  });
  const accent = physical({ color: "#b9bcbf", metalness: 0.95, roughness: 0.3 });
  const disc = physical({ color: "#8f9294", metalness: 0.9, roughness: 0.4 });
  const wheels = {
    own: root.getObjectByName("wheels"),
    // The loader turns the spaces in names into underscores.
    hubs: root.children.filter((o) => o.name.startsWith("hub_")),
    accent,
    disc: seen.has("disc") ? null : disc,
  };
  return { root, colours, paint, roof, rim, glass, lamp: own.lamp, tail: own.tail, doors, wheels };
}

type CarModelProps = {
  build: Build;
  doorsOpen: boolean;
  lightsOn: boolean;
  /** The camera is in the cabin. */
  inside: boolean;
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
  const { scene } = useGLTF(fileFor(build.car, inside), false, true);
  const invalidate = useThree((s) => s.invalidate);
  const car = useMemo(() => prepare(scene), [scene]);
  const mirrorRef = useRef<THREE.Group>(null);
  const choice = useMemo(() => resolveBuild(build), [build]);
  const privacy = choice.glass?.id === "privacy";

  const targets = useMemo<Colours>(
    () => ({
      paint: new THREE.Color(choice.paint.color),
      rim: new THREE.Color(choice.wheelFinish.color),
      caliper: new THREE.Color(choice.caliper?.color ?? "#0d0d0e"),
      leather: new THREE.Color(choice.seat?.color ?? "#0f0f10"),
      trim: new THREE.Color(choice.trim?.color ?? "#0a0a0b"),
      glass: new THREE.Color(privacy ? "#040506" : "#1d2526"),
    }),
    [choice, privacy],
  );
  const first = useRef(true);
  const door = useRef(0);
  const settled = useRef(false);

  useEffect(() => {
    applyFinish(car.paint, choice.paint.finish);
    const surface = choice.roof?.surface ?? "body";
    applyFinish(car.roof, surface === "body" ? choice.paint.finish : "solid");
    car.roof.color = surface === "body" ? car.colours.paint : surface === "white" ? WHITE : BLACK;
    const { id } = choice.wheelFinish;
    car.rim.metalness = id === "black" ? 0.2 : 0.9;
    car.rim.roughness = id === "bronze" ? 0.4 : 0.27;
    car.rim.clearcoat = id === "black" ? 1 : 0.3;
    settled.current = false;
    invalidate();
  }, [car, choice, invalidate]);

  useEffect(() => {
    // From inside, tinted glass would only grey out the view.
    car.glass.opacity = inside ? 0.05 : privacy ? 0.9 : 0.42;
    car.lamp.emissiveIntensity = lightsOn ? 9 : 0.25;
    car.tail.emissiveIntensity = lightsOn ? 2.2 : 0.18;
    invalidate();
  }, [car, privacy, inside, lightsOn, invalidate]);

  useEffect(() => {
    settled.current = false;
    invalidate();
  }, [doorsOpen, targets, invalidate]);

  // Swap wheel designs. "std" is the car's own wheel, the others are drawn by the app.
  useEffect(() => {
    const { own, hubs, accent, disc } = car.wheels;
    const geometry = wheelGeometry(choice.wheel.design);
    if (own) own.visible = !geometry;
    if (geometry) {
      for (const hub of hubs) {
        hub.add(new THREE.Mesh(geometry.face, car.rim), new THREE.Mesh(geometry.accent, accent));
        // Some cars have nothing behind their own, closed wheels.
        if (disc) {
          const plate = new THREE.Mesh(DISC, disc);
          plate.position.z = -0.07;
          hub.add(plate);
        }
        for (const part of hub.children) part.castShadow = part.receiveShadow = true;
      }
    }
    settled.current = false;
    invalidate();
    return () => hubs.forEach((hub) => hub.clear());
  }, [car, choice.wheel.design, invalidate]);

  // The reflection shares geometry and materials, so only the moving parts have to follow.
  useEffect(() => {
    const holder = mirrorRef.current;
    if (!holder) return;
    const copy = car.root.clone(true);
    holder.add(copy);
    invalidate();
    return () => void copy.removeFromParent();
  }, [car, choice.wheel.design, reflection, invalidate]);

  useFrame((_, delta) => {
    if (settled.current) return;
    const k = first.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 9);
    let moving = false;
    for (const key of Object.keys(targets) as (keyof Colours)[]) {
      const [current, target] = [car.colours[key], targets[key]];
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
    for (const { node, sign } of car.doors) {
      node.rotation.y = sign * DOOR_ANGLE * door.current;
      const twin = mirrorRef.current?.getObjectByName(node.name);
      if (twin) twin.rotation.y = node.rotation.y;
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
      {reflection && <group ref={mirrorRef} scale={[1, -1, 1]} position={[0, 0.004, 0]} />}
    </>
  );
}
