import { memo, useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { GroundShadow } from "./GroundShadow";

export type StudioMode = "day" | "night";

export const studioColors: Record<StudioMode, { back: string; floor: string }> = {
  day: { back: "#e6e8eb", floor: "#f3f4f6" },
  night: { back: "#15181c", floor: "#23272d" },
};

const floorShader = {
  vertexShader: /* glsl */ `
    varying vec2 vPos;
    void main() {
      vPos = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Bright in the middle, exactly the backdrop colour at the edge, so no horizon line shows.
  // Slightly see-through near the car to let the reflection below come up.
  fragmentShader: /* glsl */ `
    uniform vec3 back;
    uniform vec3 floorColor;
    uniform float gloss;
    varying vec2 vPos;
    void main() {
      float r = length(vPos * vec2(1.0, 0.8));
      float edge = smoothstep(1.2, 6.5, r);
      gl_FragColor = vec4(mix(floorColor, back, edge), 1.0 - gloss * (1.0 - smoothstep(1.5, 4.5, r)));
      #include <colorspace_fragment>
    }
  `,
};

function Floor({ mode, reflective }: { mode: StudioMode; reflective: boolean }) {
  const uniforms = useMemo(
    () => ({
      back: { value: new THREE.Color(studioColors[mode].back) },
      floorColor: { value: new THREE.Color(studioColors[mode].floor) },
      gloss: { value: reflective ? (mode === "day" ? 0.07 : 0.16) : 0 },
    }),
    [mode, reflective],
  );
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.004} renderOrder={-2}>
      <circleGeometry args={[14, 96]} />
      <shaderMaterial
        key={`${mode}-${reflective}`}
        args={[{ ...floorShader, uniforms }]}
        transparent
        toneMapped={false}
      />
    </mesh>
  );
}

let softEdge: THREE.Texture | null = null;

/** Softboxes fade out at the edges. Hard edges would show the car's polygons in reflections. */
function softEdgeTexture() {
  if (softEdge) return softEdge;
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const fade = (v: number) => THREE.MathUtils.smoothstep(Math.min(v, 1 - v), 0, 0.2);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const a = fade((x + 0.5) / size) * fade((y + 0.5) / size);
      data.set([255, 255, 255, Math.round(a * 255)], (y * size + x) * 4);
    }
  }
  softEdge = new THREE.DataTexture(data, size, size);
  softEdge.magFilter = softEdge.minFilter = THREE.LinearFilter;
  softEdge.needsUpdate = true;
  return softEdge;
}

function Softbox({ intensity, ...mesh }: { intensity: number } & ThreeElements["mesh"]) {
  return (
    <mesh {...mesh}>
      <planeGeometry />
      <meshBasicMaterial
        map={softEdgeTexture()}
        color={new THREE.Color(intensity, intensity, intensity)}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/**
 * The lighting rig is built like a car photo studio: a big softbox overhead, long strips down
 * each side for the highlight that runs along the body, and dark cards that give white paint
 * its edges. It is rendered once into an environment map, so nothing is downloaded.
 */
const Lights = memo(function Lights({ mode }: { mode: StudioMode }) {
  const day = mode === "day";
  return (
    <Environment key={mode} resolution={512} frames={1}>
      <color attach="background" args={[day ? "#4a4f56" : "#0c0f13"]} />
      {/* Overhead softbox */}
      <Softbox
        intensity={day ? 5 : 3.2}
        position={[0, 6, 0]}
        rotation-x={Math.PI / 2}
        scale={[6, 12, 1]}
      />
      {/* Side strips */}
      <Softbox
        intensity={day ? 4.6 : 4.2}
        position={[-7, 2.6, 0]}
        rotation-y={Math.PI / 2}
        scale={[15, 1.7, 1]}
      />
      <Softbox
        intensity={day ? 4.6 : 4.2}
        position={[7, 2.6, 0]}
        rotation-y={-Math.PI / 2}
        scale={[15, 1.7, 1]}
      />
      {/* Front and rear fill */}
      <Softbox
        intensity={day ? 2.2 : 1.8}
        position={[0, 2.4, 9]}
        rotation-y={Math.PI}
        scale={[11, 2.2, 1]}
      />
      <Softbox intensity={day ? 2.2 : 2} position={[0, 2.8, -9]} scale={[11, 2, 1]} />
      {/* Dark cards along the horizon */}
      {[
        { p: [-7.5, 0.7, 0] as const, r: Math.PI / 2, w: 16 },
        { p: [7.5, 0.7, 0] as const, r: -Math.PI / 2, w: 16 },
        { p: [0, 0.6, 9.5] as const, r: Math.PI, w: 14 },
        { p: [0, 0.6, -9.5] as const, r: 0, w: 14 },
      ].map(({ p, r, w }, i) => (
        <Lightformer
          key={i}
          color={day ? "#0e1013" : "#000000"}
          intensity={1}
          position={[...p]}
          rotation-y={r}
          scale={[w, 1.5, 1]}
        />
      ))}
      {/* Bright floor, reflected in the sills and bumpers */}
      <Lightformer
        form="circle"
        color={day ? "#d9dce0" : "#1a1e23"}
        intensity={day ? 0.55 : 0.5}
        position={[0, -2.5, 0]}
        rotation-x={-Math.PI / 2}
        scale={[14, 14, 1]}
      />
    </Environment>
  );
});

export function Studio({
  mode,
  reflective,
  shadowKey,
}: {
  mode: StudioMode;
  reflective: boolean;
  /** Changing this re-renders the baked shadow, for example after the doors have opened. */
  shadowKey: string;
}) {
  return (
    <>
      <color attach="background" args={[studioColors[mode].back]} />
      <Lights mode={mode} />
      <Floor mode={mode} reflective={reflective} />
      <GroundShadow bakeKey={shadowKey} strength={mode === "day" ? 0.92 : 1} />
    </>
  );
}
