import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

const WIDTH = 7;
const LENGTH = 9;
const SIZE = 1024;

const passThrough = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Looks up at the car from the floor and stores how close the bodywork is at every point.
 * Red keeps the broad shade under the body, green the dark contact patch under the tyres.
 */
const heightMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying float vHeight;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vHeight = world.y;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vHeight;
      void main() {
        float h = max(vHeight, 0.0);
        gl_FragColor = vec4(exp(-h * 1.7), exp(-h * 15.0), 0.0, 1.0);
      }
    `,
  });

const blurMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, direction: { value: new THREE.Vector2() } },
    depthTest: false,
    depthWrite: false,
    vertexShader: passThrough,
    // Red is blurred over a much wider radius than green.
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform vec2 direction;
      varying vec2 vUv;
      void main() {
        vec2 sum = vec2(0.0);
        float total = 0.0;
        for (int i = -12; i <= 12; i++) {
          float x = float(i) / 12.0;
          float w = exp(-x * x * 3.5);
          sum.r += texture2D(map, vUv + direction * x * 1.0).r * w;
          sum.g += texture2D(map, vUv + direction * x * 0.14).g * w;
          total += w;
        }
        gl_FragColor = vec4(sum / total, 0.0, 1.0);
      }
    `,
  });

export function GroundShadow({ bakeKey, strength }: { bakeKey: string; strength: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  const mesh = useRef<THREE.Mesh>(null);

  const kit = useMemo(() => {
    const options = { type: THREE.HalfFloatType, depthBuffer: true };
    const camera = new THREE.OrthographicCamera(
      -WIDTH / 2,
      WIDTH / 2,
      LENGTH / 2,
      -LENGTH / 2,
      0,
      2,
    );
    camera.position.y = 0.014;
    camera.rotation.x = Math.PI / 2;
    camera.updateMatrixWorld();
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMaterial());
    quad.frustumCulled = false;
    const quadScene = new THREE.Scene().add(quad);
    return {
      a: new THREE.WebGLRenderTarget(SIZE, SIZE, options),
      b: new THREE.WebGLRenderTarget(SIZE, SIZE, options),
      height: heightMaterial(),
      camera,
      quad,
      quadScene,
    };
  }, []);

  const uniforms = useMemo(
    () => ({ map: { value: kit.a.texture }, strength: { value: strength } }),
    [kit, strength],
  );

  useEffect(
    () => () => {
      kit.a.dispose();
      kit.b.dispose();
      kit.height.dispose();
      kit.quad.geometry.dispose();
      kit.quad.material.dispose();
    },
    [kit],
  );

  useEffect(() => {
    const { a, b, height, camera, quad, quadScene } = kit;
    const before = {
      background: scene.background,
      override: scene.overrideMaterial,
      target: gl.getRenderTarget(),
      color: gl.getClearColor(new THREE.Color()),
      alpha: gl.getClearAlpha(),
    };
    if (mesh.current) mesh.current.visible = false;
    scene.background = null;
    scene.overrideMaterial = height;
    gl.setClearColor(0x000000, 1);
    gl.setRenderTarget(a);
    gl.clear();
    gl.render(scene, camera);
    scene.overrideMaterial = before.override;
    scene.background = before.background;

    const { map, direction } = quad.material.uniforms;
    for (const radius of [0.055, 0.03]) {
      map.value = a.texture;
      direction.value.set(radius * (LENGTH / WIDTH), 0);
      gl.setRenderTarget(b);
      gl.render(quadScene, camera);
      map.value = b.texture;
      direction.value.set(0, radius);
      gl.setRenderTarget(a);
      gl.render(quadScene, camera);
    }

    gl.setRenderTarget(before.target);
    gl.setClearColor(before.color, before.alpha);
    if (mesh.current) mesh.current.visible = true;
    invalidate();
  }, [kit, gl, scene, bakeKey, invalidate]);

  return (
    <mesh ref={mesh} position-y={0.007} renderOrder={-1}>
      <primitive object={useGroundPlane()} attach="geometry" />
      <shaderMaterial
        key={strength}
        transparent
        depthWrite={false}
        toneMapped={false}
        args={[
          {
            uniforms,
            vertexShader: /* glsl */ `
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `,
            fragmentShader: /* glsl */ `
              uniform sampler2D map;
              uniform float strength;
              varying vec2 vUv;
              void main() {
                vec2 s = texture2D(map, vUv).rg;
                float shade = 1.0 - (1.0 - s.r * 0.78) * (1.0 - s.g * 0.75);
                gl_FragColor = vec4(vec3(0.012, 0.014, 0.018), shade * strength);
                #include <colorspace_fragment>
              }
            `,
          },
        ]}
      />
    </mesh>
  );
}

/** A floor quad whose UVs line up with the upward-looking camera (x to the right, z upwards). */
function useGroundPlane() {
  return useMemo(() => {
    const x = WIDTH / 2;
    const z = LENGTH / 2;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([-x, 0, -z, x, 0, -z, x, 0, z, -x, 0, z], 3),
    );
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    geometry.setIndex([0, 2, 1, 0, 3, 2]);
    return geometry;
  }, []);
}
