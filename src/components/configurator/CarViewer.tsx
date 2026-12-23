import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl, useProgress } from "@react-three/drei";
import type { Build } from "@/lib/configurator/build";
import { isInside, type ViewId } from "@/lib/configurator/views";
import { CarModel } from "./CarModel";
import { Studio, type StudioMode } from "./Studio";

const { ACTION } = CameraControlsImpl;

type Vec3 = [number, number, number];
type View = { position: Vec3; target: Vec3; fov: number };

const views: Record<ViewId, View> = {
  front: { position: [3.5, 1.45, 5.5], target: [0, 0.5, 0.1], fov: 30 },
  side: { position: [7.2, 1.05, 0.15], target: [0, 0.52, 0.15], fov: 30 },
  rear: { position: [-3.6, 1.7, -5.2], target: [0, 0.5, -0.1], fov: 30 },
  top: { position: [2.9, 6.3, 4.1], target: [0, 0.4, 0.2], fov: 30 },
  wheel: { position: [3.15, 0.72, -2.75], target: [0.92, 0.42, -1.22], fov: 28 },
  seats: { position: [0.3, 1.0, 0.98], target: [0.24, 0.93, 0.8], fov: 74 },
  driver: { position: [0, 0.92, 0.4], target: [0, 0.83, 0.62], fov: 72 },
};

export type CarViewerHandle = {
  /** Renders the car from the front three-quarter view and returns a small JPEG data URL. */
  snapshot: (width?: number, height?: number) => string | null;
};

function CameraRig({ view, nudge }: { view: ViewId; nudge: number }) {
  const controls = useRef<CameraControls>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const previous = useRef<ViewId | null>(null);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const { position, target, fov } = views[view];
    const inside = isInside(view);
    // Cutting through the bodywork looks wrong, so going in or out of the cabin is a cut.
    const cut =
      previous.current === null || isInside(previous.current) !== inside || prefersReducedMotion();
    previous.current = view;

    camera.fov = fov;
    camera.near = inside ? 0.02 : 0.1;
    camera.updateProjectionMatrix();

    // Step back on narrow screens so the whole car stays in the frame.
    const fit = inside || view === "wheel" ? 1 : Math.max(1, 1.5 / Math.max(aspect, 0.4));
    const p = position.map((v, i) => target[i] + (v - target[i]) * fit) as Vec3;

    c.minDistance = inside ? 0.05 : view === "wheel" ? 1.3 : 3.4;
    c.maxDistance = inside ? 0.6 : 9 * Math.max(1, fit);
    c.minPolarAngle = inside ? 0.7 : 0.25;
    c.maxPolarAngle = inside ? 2.1 : 1.53;
    c.azimuthRotateSpeed = inside ? -0.35 : 0.7;
    c.polarRotateSpeed = inside ? -0.35 : 0.7;
    c.smoothTime = 0.55;
    c.draggingSmoothTime = 0.12;
    void c.setLookAt(...p, ...target, !cut);
    invalidate();
    // `nudge` re-runs this when the same view is picked again after the buyer has moved around.
  }, [view, nudge, aspect, camera, invalidate]);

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

function Snapshotter({ handle }: { handle: Ref<CarViewerHandle> }) {
  const { gl, scene, camera, invalidate } = useThree();
  useImperativeHandle(
    handle,
    () => ({
      snapshot(width = 640, height = 400) {
        const shot = new THREE.PerspectiveCamera(30, width / height, 0.1, 60);
        shot.position.set(...views.front.position);
        shot.lookAt(...views.front.target);
        const target = new THREE.Vector2();
        gl.getSize(target);
        const ratio = gl.getPixelRatio();
        try {
          gl.setPixelRatio(1);
          gl.setSize(width * 2, height * 2, false);
          gl.render(scene, shot);
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          canvas.getContext("2d")!.drawImage(gl.domElement, 0, 0, width, height);
          return canvas.toDataURL("image/jpeg", 0.86);
        } catch {
          return null;
        } finally {
          gl.setPixelRatio(ratio);
          gl.setSize(target.x, target.y, false);
          gl.render(scene, camera);
          invalidate();
        }
      },
    }),
    [gl, scene, camera, invalidate],
  );
  return null;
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
  view: ViewId;
  nudge: number;
  doorsOpen: boolean;
  lightsOn: boolean;
  mode: StudioMode;
  poster: string;
  handle: Ref<CarViewerHandle>;
};

export default function CarViewer({
  build,
  view,
  nudge,
  doorsOpen,
  lightsOn,
  mode,
  poster,
  handle,
}: CarViewerProps) {
  const [ready, setReady] = useState(false);
  const [bake, setBake] = useState(0);
  const [compact] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  const onSettled = useCallback(() => {
    setReady(true);
    setBake((n) => n + 1);
  }, []);

  const still = (
    <div className="absolute inset-0 grid place-items-center">
      <img src={poster} alt="PW One" className="h-full w-full object-cover" />
      <p className="absolute bottom-6 rounded-sm bg-background px-4 py-2 text-sm">
        3D view is not available in this browser. You can still choose every option.
      </p>
    </div>
  );

  return (
    <ViewerBoundary fallback={still}>
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ position: views.front.position, fov: 30, near: 0.1, far: 60 }}
        onCreated={({ gl }) => {
          // Neutral keeps paint colours true. The film-style curves shift them.
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1;
        }}
        aria-label="3D view of your car. Drag to rotate, scroll or pinch to zoom."
        role="img"
      >
        <Suspense fallback={null}>
          <CarModel
            build={build}
            doorsOpen={doorsOpen}
            lightsOn={lightsOn}
            inside={isInside(view)}
            reflection={!compact}
            onSettled={onSettled}
          />
          {/* The studio lights barely reach the cabin, so it gets its own soft light. */}
          {isInside(view) && (
            <>
              <ambientLight intensity={mode === "day" ? 1.6 : 0.5} />
              <pointLight position={[0, 1.04, 0.55]} intensity={0.5} decay={1.6} />
            </>
          )}
          <Studio mode={mode} reflective={!compact} shadowKey={`${mode}-${bake}`} />
        </Suspense>
        <CameraRig view={view} nudge={nudge} />
        <Snapshotter handle={handle} />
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
