import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useLoader, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { GroundedSkybox } from "three/examples/jsm/objects/GroundedSkybox.js";
import places from "@/lib/configurator/places.json";
import { GroundShadow } from "./GroundShadow";

export type PlaceId = keyof typeof places;

type Place = {
  /** Height of the camera that took the photo. */
  eye: number;
  /** How far the photo is turned, and where its camera stood, seen from the car. */
  turn: number;
  centre: number[];
  exposure: number;
  /** The way to the sun and its light. Without it, the photo gives all the light. */
  sun: { from: number[]; light: number[] } | null;
};

/** Where the scenery begins, in metres from the camera that took the photo. */
const FAR = 20;

/**
 * The same curve the pictures are made with (`tone` in scripts/renders/env.py), so the car
 * looks as if it was in the photo behind it.
 */
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  `vec3 CustomToneMapping( vec3 color ) {
    vec3 x = pow( max( color * toneMappingExposure, vec3( 0.0 ) ), vec3( 1.3 ) );
    return x / ( x + 0.42 );
  }`,
);

/** A cabin is dark, so the camera lets in more light there. The photo outside stays as it is. */
const CABIN_LIGHT = 1.8;

/**
 * A real place that was photographed all around. The photo is laid out on the ground and stands up
 * behind the car, and its light falls on the car and shows in the paint.
 */
export function Place({
  id,
  inside,
  shadowKey,
}: {
  id: PlaceId;
  inside: boolean;
  shadowKey: string;
}) {
  const { eye, turn, centre, exposure, sun }: Place = places[id];
  const gl = useThree((s) => s.gl);
  // Phones get the smaller photo: the big one needs about 130 MB on the graphics card.
  const sharp = gl.capabilities.maxTextureSize >= 8192 && window.innerWidth >= 1024;
  const photo = useTexture(`/places/${id}${sharp ? "-8k" : ""}.jpg`);
  const light = useLoader(HDRLoader, `/places/${id}.hdr`);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);

  const sky = useMemo(() => {
    const map = photo.clone();
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const box = new GroundedSkybox(map, eye, FAR, 96);
    // The photo already has its final colours.
    box.material.toneMapped = false;
    box.renderOrder = -2;
    box.position.set(centre[0], eye, centre[1]);
    box.rotation.y = turn;
    return box;
  }, [photo, eye, turn, centre]);
  useEffect(
    () => () => {
      sky.geometry.dispose();
      sky.material.map?.dispose();
      sky.material.dispose();
    },
    [sky],
  );

  useEffect(() => {
    const before = [scene.environment, gl.toneMapping, gl.toneMappingExposure] as const;
    light.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = light;
    scene.environmentRotation.set(0, turn, 0);
    gl.toneMapping = THREE.CustomToneMapping;
    gl.toneMappingExposure = exposure * (inside ? CABIN_LIGHT : 1);
    invalidate();
    return () => {
      [scene.environment, gl.toneMapping, gl.toneMappingExposure] = before;
      scene.environmentRotation.set(0, 0, 0);
    };
  }, [scene, gl, light, turn, exposure, inside, invalidate]);

  return (
    <>
      <primitive object={sky} />
      {sun && <Sun from={sun.from} light={sun.light} />}
      <GroundShadow bakeKey={shadowKey} strength={sun ? 0.6 : 0.8} />
    </>
  );
}

function Sun({ from, light }: { from: number[]; light: number[] }) {
  const strength = Math.max(...light);
  const color = useMemo(
    () => new THREE.Color(...(light.map((c) => c / strength) as [number, number, number])),
    [light, strength],
  );
  const position = from.map((v) => v * 10) as [number, number, number];
  return (
    <>
      <directionalLight
        position={position}
        color={color}
        intensity={strength}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={3}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.6, 3.6, 3.6, -3.6, 2, 18]} />
      </directionalLight>
      <mesh rotation-x={-Math.PI / 2} position-y={0.003} receiveShadow renderOrder={-1}>
        <planeGeometry args={[16, 16]} />
        <shadowMaterial transparent opacity={0.8} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}
