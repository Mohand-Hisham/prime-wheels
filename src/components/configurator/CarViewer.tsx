import {
  Component,
  Suspense,
  useCallback,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl, useProgress } from "@react-three/drei";
import type { Build } from "@/lib/configurator/build";
import { catalogOf } from "@/lib/configurator/catalog";
import { modelOf, type Model } from "@/lib/configurator/models";
import type { SceneId } from "@/lib/configurator/views";
import { CarModel } from "./CarModel";
import { RealCarModel } from "./RealCarModel";
import { isPlace, Place } from "./Place";
import { Studio } from "./Studio";

const { ACTION } = CameraControlsImpl;

type Vec3 = [number, number, number];
type View = { position: Vec3; target: Vec3; fov: number };

/** Set up on the PW One. Longer cars push the camera back. */
const outsideView = ({ length }: Model): View => {
  const k = length / 4.6;
  return { position: [4.2 * k, 1.3 * k, 5.6 * k], target: [0, 0.5 * k, 0.1], fov: 27 };
};
const insideView = ({ eye: [x, y, z] }: Model): View => ({
  position: [x, y, z],
  target: [x, y - 0.09, z + 0.22],
  fov: 72,
});

function CameraRig({ inside, model }: { inside: boolean; model: Model }) {
  const controls = useRef<CameraControls>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const previous = useRef<boolean | null>(null);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const { position, target, fov } = (inside ? insideView : outsideView)(model);
    // Cutting through the bodywork looks wrong, so going in or out of the cabin is a cut.
    const cut = previous.current !== inside || prefersReducedMotion();
    previous.current = inside;

    camera.fov = fov;
    camera.near = inside ? 0.02 : 0.1;
    camera.updateProjectionMatrix();

    // Step back on narrow screens so the whole car stays in the frame.
    const fit = inside ? 1 : Math.max(1, 1.5 / Math.max(aspect, 0.4));
    const p = position.map((v, i) => target[i] + (v - target[i]) * fit) as Vec3;

    c.minDistance = inside ? 0.05 : model.length * 0.74;
    c.maxDistance = inside ? 0.6 : 9 * Math.max(1, fit);
    c.minPolarAngle = inside ? 0.7 : 0.25;
    c.maxPolarAngle = inside ? 2.1 : 1.53;
    c.azimuthRotateSpeed = inside ? -0.35 : 0.7;
    c.polarRotateSpeed = inside ? -0.35 : 0.7;
    c.smoothTime = 0.55;
    c.draggingSmoothTime = 0.12;
    void c.setLookAt(...p, ...target, !cut);
    invalidate();
  }, [inside, model, aspect, camera, invalidate]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      // Dragging looks around, pinching or scrolling zooms. Panning would lose the car.
      mouseButtons={{
        left: ACTION.ROTATE,
        middle: ACTION.NONE,
        right: ACTION.NONE,
        wheel: ACTION.DOLLY,
      }}
      touches={{
        one: ACTION.TOUCH_ROTATE,
        two: ACTION.TOUCH_DOLLY_ROTATE,
        three: ACTION.NONE,
      }}
    />
  );
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function LoadingBar() {
  const { progress } = useProgress();
  return (
    <div
      role="progressbar"
      aria-label="Loading the car"
      aria-valuenow={Math.round(progress)}
      className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground/10"
    >
      <div
        className="h-full origin-left bg-primary transition-transform duration-300"
        style={{ transform: `scaleX(${Math.max(progress, 4) / 100})` }}
      />
    </div>
  );
}

class ViewerBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export type CarViewerProps = {
  build: Build;
  /** Looks out from the driver's seat instead of at the car. */
  inside: boolean;
  doorsOpen: boolean;
  lightsOn: boolean;
  scene: SceneId;
  poster: string;
};

/** Keeps the old place until the photo of the next one is there. */
function Surroundings({
  scene,
  reflective,
  bake,
}: {
  scene: SceneId;
  reflective: boolean;
  bake: number;
}) {
  const shown = useDeferredValue(scene);
  if (isPlace(shown)) return <Place key={shown} id={shown} shadowKey={`${shown}-${bake}`} />;
  const mode = shown === "night" ? "night" : "day";
  return <Studio mode={mode} reflective={reflective} shadowKey={`${mode}-${bake}`} />;
}

export default function CarViewer({
  build,
  inside,
  doorsOpen,
  lightsOn,
  scene,
  poster,
}: CarViewerProps) {
  const [ready, setReady] = useState(false);
  const [bake, setBake] = useState(0);
  const [compact] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  const onSettled = useCallback(() => {
    setReady(true);
    setBake((n) => n + 1);
  }, []);

  const place = isPlace(scene) ? scene : null;
  const mode = scene === "night" ? "night" : "day";
  const { concept, name } = catalogOf(build.car);
  const model = modelOf(build.car);
  const Car = concept ? CarModel : RealCarModel;
  const view = outsideView(model);

  const still = (
    <div className="absolute inset-0 grid place-items-center">
      <img src={poster} alt={name} className="h-full w-full object-cover" />
      <p className="absolute bottom-6 rounded-sm bg-background px-4 py-2 text-sm">
        3D view is not available in this browser. You can still choose every option.
      </p>
    </div>
  );

  return (
    <ViewerBoundary fallback={still}>
      <Canvas
        frameloop="demand"
        dpr={[1.5, 2]}
        shadows
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ position: view.position, fov: view.fov, near: 0.1, far: 60 }}
        onCreated={({ gl }) => {
          // Neutral keeps paint colours true. The film-style curves shift them.
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1;
        }}
        aria-label="3D view of your car. Drag to rotate, scroll or pinch to zoom."
        role="img"
      >
        <Suspense fallback={null}>
          <Car
            build={build}
            doorsOpen={doorsOpen}
            lightsOn={lightsOn}
            inside={inside}
            reflection={!compact && !place}
            onSettled={onSettled}
          />
          {/* The studio lights barely reach the cabin, so it gets its own soft light. */}
          {inside && !place && (
            <>
              <ambientLight intensity={mode === "day" ? 1.6 : 0.5} />
              <pointLight
                position={[0, model.eye[1] + 0.12, model.eye[2] + 0.15]}
                intensity={0.5}
                decay={1.6}
              />
            </>
          )}
          <Surroundings scene={scene} reflective={!compact} bake={bake} />
        </Suspense>
        <CameraRig inside={inside} model={model} />
      </Canvas>
      <div
        aria-hidden={ready}
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
      >
        <img src={poster} alt="" className="h-full w-full object-cover" />
        {!ready && <LoadingBar />}
      </div>
    </ViewerBoundary>
  );
}
